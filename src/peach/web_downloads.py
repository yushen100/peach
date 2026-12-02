"""云下载的 Web 一侧：装配服务、任务列表与提交取消、设置页的保存与检查。

任务列表与提交挂在 `web_router` 的 `/api/downloads*` 下；设置页那几条（含凭据）在
`routes_configuration`，只放行本机连接。凭据值不出现在任何响应里，只报存没存过。
"""
from __future__ import annotations

from pathlib import Path, PureWindowsPath

from .downloads import (
    CLOUDDRIVE_CREDENTIAL, MAX_WAIT_HOURS, PIKPAK_CREDENTIAL, QBITTORRENT_CREDENTIAL,
    DownloadError, DownloadService, Landing, OfflineProvider, Problem, clean_address,
    normalise_local_target, normalise_target, problem_codes, submit_offline_download,
)
from .follow_secrets import CredentialError, CredentialStore
from .repository import LedgerDatabase
from .user_messages import UserFacingError, UserValueError, message_fields


def _values(credentials: CredentialStore, provider: str) -> dict:
    try:
        credential = credentials.load(provider)
    except CredentialError as error:
        raise DownloadError("config", "errors.webDownloads.credentialsUnreadable", {"error": str(error)}) from None
    return dict(credential.values) if credential else {}


def build_download_service(*, database: LedgerDatabase, state_root: Path,
                           credentials: CredentialStore, push_discovery,
                           available: bool, after_ingest=None) -> DownloadService:
    """按 provider 键现取客户端，地址与凭据在设置页改了立刻生效。

    PikPak 浏览器登录挂在 `service.pikpak_browser` 上：profile 放在凭据根下 `browser-pikpak/`，
    登录完成后叫醒对账线程。
    """
    from .downloads_clouddrive import CloudDriveProvider
    from .downloads_pikpak import PikPakProvider
    from .downloads_pikpak_browser import BrowserLogin, profile_dir
    from .downloads_qbittorrent import QbittorrentProvider

    holder: dict[str, DownloadService] = {}

    def providers(key: str) -> OfflineProvider:
        if key == "115" or key.startswith("clouddrive:"):
            token = _values(credentials, CLOUDDRIVE_CREDENTIAL).get("token", "")
            return CloudDriveProvider(holder["service"].config.clouddrive_address, token)
        if key == "pikpak":
            return PikPakProvider(lambda: _values(credentials, PIKPAK_CREDENTIAL),
                                  persist=lambda values: credentials.save(PIKPAK_CREDENTIAL, values))
        if key == "qbittorrent":
            config = holder["service"].config
            values = _values(credentials, QBITTORRENT_CREDENTIAL)
            return QbittorrentProvider(config.qbittorrent_address,
                                       str(values.get("username", "")),
                                       str(values.get("password", "")))
        raise DownloadError("config", "errors.webDownloads.unknownChannel", {"key": key})

    service = DownloadService(database=database, state_root=state_root, credentials=credentials,
                              providers=providers, landing=Landing(push_discovery),
                              available=available, after_ingest=after_ingest)
    holder["service"] = service
    from .downloads_channels import LibraryChannels
    from .settings_file import active
    service.channel_catalog = LibraryChannels(service, lambda: active().library_names)
    service.landing.channel_catalog = service.channel_snapshot
    service.pikpak_browser = BrowserLogin(
        profile_dir(Path(credentials.root).parent),
        persist=lambda values: credentials.save(PIKPAK_CREDENTIAL, values), on_done=service.wake)
    return service


def _service(contract) -> DownloadService:
    service = getattr(contract, "downloads", None)
    if service is None:
        raise UserValueError("api.downloads.disabled")
    return service


# ---------------------------------------------------------------- 任务列表与提交


def q_downloads(contract, args) -> dict:
    try:
        limit = int(args.get("limit") or 100)
    except (TypeError, ValueError):
        limit = 100
    before = args.get("before_id")
    try:
        before_id = int(before) if before is not None else None
    except (TypeError, ValueError):
        raise UserValueError("api.downloads.invalidCursor") from None
    if before_id is not None and before_id < 1:
        raise UserValueError("api.downloads.invalidCursor")
    page = int(args.get('page') or 1)
    if page < 1 or (before_id is not None and page != 1):
        raise UserValueError("api.downloads.invalidPage")
    snapshot = _service(contract).snapshot(limit, before_id=before_id, page=page, q=str(args.get("q") or ""),
                                           reconciliation=args.get("reconciliation") == "1")
    _attach_library_artwork(contract, snapshot["tasks"])
    return snapshot


def _attach_library_artwork(contract, tasks: list[dict]) -> None:
    """已入库任务复用本机馆藏封面与人物资料；不发起远端取图。"""
    from .catalog_rules import same_release_code
    from .web_catalog import attach_artwork_fields, attach_card_performers

    ids = sorted({task["asset_id"] for task in tasks if task["state"] == "ingested" and task["asset_id"]})
    assets = {}
    if ids:
        with contract.read_connection() as connection:
            rows = connection.execute(
                f"SELECT id,code FROM asset WHERE id IN ({','.join('?' for _ in ids)})", ids).fetchall()
        assets = {row["id"]: dict(row) for row in rows}
        attach_card_performers(contract, list(assets.values()))
        for asset in assets.values():
            attach_artwork_fields(contract, asset)
    for task in tasks:
        asset = assets.get(task["asset_id"]) if task["state"] == "ingested" else None
        if asset and task["display_code"] and asset["code"] and not same_release_code(task["display_code"], asset["code"]):
            asset = None
        task["artwork"] = asset


def w_download_submit(contract, body) -> dict:
    if not isinstance(body, dict):
        raise UserValueError("api.downloads.bodyNotObject")
    return submit_offline_download(
        _service(contract), magnet=str(body.get("magnet") or ""),
        provider=str(body.get("provider") or ""), target=body.get("target") or None,
        code=body.get("code"), title=body.get("title"), origin=body.get("origin") or "paste")


def w_download_cancel(contract, body) -> dict:
    if not isinstance(body, dict) or not str(body.get("id") or "").isdigit():
        raise UserValueError("api.downloads.missingTaskId")
    task = _service(contract).cancel(int(body["id"]))
    return {"ok": True, "task": task.payload()}


def w_download_postprocess(contract, body) -> dict:
    if not isinstance(body, dict) or not str(body.get("id") or "").isdigit():
        raise UserValueError("api.downloads.missingTaskId")
    task = _service(contract).retry_postprocess(int(body["id"]))
    return {"ok": True, "task": task.payload()}


# ---------------------------------------------------------------- 设置页


def _local_roots(declared_roots) -> list[dict]:
    from .settings_file import SettingsFileError, active
    try:
        names = {str(key).casefold(): value for key, value in active().library_names.items()}
    except SettingsFileError:
        names = {}
    return [{"root": root,
             "label": names.get(str(root).casefold()) or PureWindowsPath(root).name or root}
            for root in declared_roots.get("local", ())]


def settings_payload(service: DownloadService, declared_roots) -> dict:
    """设置页那一块的形状。读接口和每条写接口都回这一份，页面整块替换本地状态。"""
    from .downloads_pikpak import account
    credentials = service.credentials
    problems = list(getattr(service.config, "problems", ()))
    try:
        pikpak = account(_values(credentials, PIKPAK_CREDENTIAL))
    except DownloadError:
        pikpak = account(None)
        problems.append(Problem("labels.downloadsChannels.pikpakSignInUnreadable"))
    try:
        token_set = "token" in credentials.describe(CLOUDDRIVE_CREDENTIAL)["fields"]
    except CredentialError:
        token_set = False
        problems.append(Problem("labels.downloadsChannels.clouddriveTokenUnreadable"))
    try:
        qbittorrent_values = _values(credentials, QBITTORRENT_CREDENTIAL)
    except DownloadError:
        qbittorrent_values = {}
        problems.append(Problem("labels.downloadsChannels.qbittorrentCredentialsUnreadable"))
    login = _browser_login(service)
    channels = service.channel_snapshot()
    config = service.config
    problems = list(dict.fromkeys((*problems, *channels.get("problems", ()))))
    return {
        "available": service.available,
        "media_sources": [key for key, roots in declared_roots.items() if roots],
        "config": config.payload(),
        "token_set": token_set,
        "pikpak": pikpak,
        "pikpak_browser": {"available": login is not None and login.available(),
                           **(login.status() if login is not None else {"state": "idle", "message": ""})},
        "pikpak_roots": list(declared_roots.get("pikpak", ())),
        "local_roots": _local_roots(declared_roots),
        "qbittorrent": {
            "address": config.qbittorrent_address,
            "save_path": config.qbittorrent_save_path,
            "media_root": config.qbittorrent_media_root,
            "username": str(qbittorrent_values.get("username", "")),
            "password_set": bool(qbittorrent_values.get("password")),
        },
        "providers": channels["providers"],
        "problems": problems,
        "problem_codes": problem_codes(problems),
        "max_wait_hours": MAX_WAIT_HOURS,
    }


def save_settings(service: DownloadService, body: dict, declared_roots) -> dict:
    """保存地址、目录与等待上限。令牌留空表示不改，`clear_token` 才撤掉。

    存好之后有令牌就按已保存的配置检查一遍，报告放在 `report` 里随响应回去。115 目标目录
    留空时检查按推送发现推一个目录，CloudDrive2 里已经有它就填进设置再存一次；没有它就只
    在报告里给出建议值，其他字段照常保存。没有令牌时 `report` 为 None。
    """
    if not isinstance(body, dict):
        raise UserValueError("api.downloads.settingsNotObject")
    token = str(body.get("token") or "").strip()
    config = service.save_settings(body, declared_roots)
    if token:
        service.credentials.save(CLOUDDRIVE_CREDENTIAL, {"token": token})
    elif body.get("clear_token"):
        service.credentials.clear(CLOUDDRIVE_CREDENTIAL)
    try:
        qb_existing = _values(service.credentials, QBITTORRENT_CREDENTIAL)
    except DownloadError:
        qb_existing = {}
    qb_username = str(body.get("qbittorrent_username") or "").strip()
    qb_password = str(body.get("qbittorrent_password") or "")
    if qb_username or qb_password:
        service.credentials.save(QBITTORRENT_CREDENTIAL, {
            "username": qb_username or qb_existing.get("username", ""),
            "password": qb_password or qb_existing.get("password", ""),
        })
    elif body.get("clear_qbittorrent_password") is True:
        service.credentials.clear(QBITTORRENT_CREDENTIAL)
    report = None
    if "token" in service.credentials.describe(CLOUDDRIVE_CREDENTIAL)["fields"]:
        from .downloads_clouddrive import empty_report
        try:
            report = check_clouddrive(service, {
                "clouddrive_address": config.clouddrive_address,
                "target": config.targets.get("115", ""), "pikpak_root": config.pikpak_root,
                "pikpak_account": body.get("pikpak_account") is True})
        except DownloadError as error:
            report = empty_report(config.clouddrive_address, [Problem.of(error)])
        suggested = report.get("suggested_target")
        if not config.targets.get("115") and suggested and suggested.get("exists"):
            filled = config.payload()
            filled["targets"] = {**config.targets, "115": suggested["path"]}
            service.save_settings(filled, declared_roots)
    qbittorrent_report = None
    try:
        qb_values = _values(service.credentials, QBITTORRENT_CREDENTIAL)
    except DownloadError:
        qb_values = {}
    if (config.qbittorrent_address and config.qbittorrent_save_path
            and config.qbittorrent_media_root and qb_values.get("username")
            and qb_values.get("password")):
        qbittorrent_report = check_qbittorrent(service, {}, declared_roots)
    return {**settings_payload(service, declared_roots), "report": report,
            "qbittorrent_report": qbittorrent_report}


def check_qbittorrent(service: DownloadService, body: dict, declared_roots) -> dict:
    """检查 qBittorrent 地址、账号与路径映射；只登录读版本，不提交任务。"""
    from .downloads_clouddrive import add_problem
    from .downloads_qbittorrent import check
    body = body if isinstance(body, dict) else {}
    config = service.config
    report = {
        "ok": False,
        "address": str(body.get("qbittorrent_address", config.qbittorrent_address) or "").strip(),
        "version": "", "webapi_version": "", "save_path": "", "media_root": "",
        "problems": [], "problem_codes": [],
    }
    try:
        report["address"] = clean_address(report["address"], "qBittorrent")
        save_path = str(body.get("qbittorrent_save_path", config.qbittorrent_save_path) or "").strip()
        report["save_path"] = normalise_local_target(save_path) if save_path else ""
        media_root = str(body.get("qbittorrent_media_root", config.qbittorrent_media_root) or "").strip()
        known = {str(item).casefold(): str(item) for item in declared_roots.get("local", ())}
        if media_root and media_root.casefold() not in known:
            raise UserValueError("errors.downloads.notLocalRoot",
                                 {"root": media_root, "known": list(known.values())})
        report["media_root"] = known.get(media_root.casefold(), media_root)
    except UserFacingError as error:
        add_problem(report, Problem.of(error))
    if not report["address"]:
        add_problem(report, Problem("labels.downloadsQbittorrent.addressMissing"))
    if not report["media_root"]:
        add_problem(report, Problem("labels.downloadsQbittorrent.mediaRootMissing"))
    if report["problems"]:
        return report
    try:
        values = _values(service.credentials, QBITTORRENT_CREDENTIAL)
        username = str(body.get("qbittorrent_username") or values.get("username", "")).strip()
        password = str(body.get("qbittorrent_password") or values.get("password", ""))
        checked = check(report["address"], username, password)
        report.update({key: checked.get(key, report.get(key, "")) for key in
                       ("ok", "version", "webapi_version")})
        report["save_path"] = report["save_path"] or checked.get("save_path", "")
        for problem in checked.get("problems", ()):
            add_problem(report, problem)
        if report["ok"] and not report["save_path"]:
            report["ok"] = False
            add_problem(report, Problem("labels.downloadsQbittorrent.savePathMissing"))
    except DownloadError as error:
        add_problem(report, Problem.of(error))
    return report


def _check_inputs(service: DownloadService, body) -> tuple[dict, str, str]:
    body = body if isinstance(body, dict) else {}
    address = clean_address(body["clouddrive_address"] if "clouddrive_address" in body
                            else service.config.clouddrive_address)
    token = str(body.get("token") or "").strip() or _values(
        service.credentials, CLOUDDRIVE_CREDENTIAL).get("token", "")
    return body, address, token


def _hints(service: DownloadService, body: dict):
    """使用推送发现的前缀表生成目录建议，与下载完成后的路径转换使用相同配置。

    PikPak 算在用：本机存着 PikPak 登录令牌，或页面说用户已在账号框里填了账号。
    """
    from .downloads_clouddrive import Hints
    landing = service.landing
    push = getattr(landing, "push_discovery", None)
    prefixes = tuple(getattr(getattr(push, "config", None), "prefixes", ()) or ())
    pikpak_root = str(body["pikpak_root"] if "pikpak_root" in body else service.config.pikpak_root)
    try:
        logged_in = "refresh_token" in service.credentials.describe(PIKPAK_CREDENTIAL)["fields"]
    except CredentialError:
        logged_in = False
    return Hints(prefixes=prefixes, declared_roots=dict(landing.declared_roots or {}),
                 pikpak_root=pikpak_root.strip(),
                 target_enabled=bool(landing.declared_roots.get("115")),
                 pikpak_account=bool(landing.declared_roots.get("pikpak")) and (
                     body.get("pikpak_account") is True or logged_in))


def check_clouddrive(service: DownloadService, body: dict) -> dict:
    """「检查」按页面上此刻填的值查，没带的字段取已保存的；空对象就是按已保存的配置查。
    只读，不提交、不取消、不建目录。

    地址是空串时探测本机端口；目标目录或 PikPak 根是空串时按推送发现推建议值。
    报告里的 `address` 与 `suggested_*` 由页面填回表单，不在这里保存。
    """
    from .downloads_clouddrive import check, empty_report
    body, address, token = _check_inputs(service, body)
    raw_target = str(body.get("target") if "target" in body
                     else service.config.targets.get("115", "")).strip()
    target = normalise_target(raw_target) if raw_target else ""
    try:
        return check(address, token, target, hints=_hints(service, body))
    except DownloadError as error:
        return empty_report(address, [Problem.of(error)])


def create_clouddrive_folder(service: DownloadService, body: dict) -> dict:
    """「新建这个目录」：用户点了才在 CloudDrive2 里建，建好后回对这个目录的检查报告。"""
    from .downloads_clouddrive import create_folder
    body, address, token = _check_inputs(service, body)
    path = normalise_target(str(body.get("path") or ""))
    try:
        return create_folder(address, token, path, hints=_hints(service, body))
    except DownloadError as error:
        raise UserValueError(error.code, error.params) from None


def pikpak_login(service: DownloadService, body: dict, declared_roots, *, transport=None) -> dict:
    """登录成功回设置块；要人机验证时回验证页地址，`ok` 为假。"""
    from .downloads_pikpak import CaptchaRequired, login
    body = body if isinstance(body, dict) else {}
    credentials = service.credentials
    try:
        login(lambda: _values(credentials, PIKPAK_CREDENTIAL), str(body.get("username") or ""),
              str(body.get("password") or ""), remember=bool(body.get("remember")),
              persist=lambda values: credentials.save(PIKPAK_CREDENTIAL, values),
              transport=transport)
    except CaptchaRequired as error:
        return {"ok": False, "captcha_url": error.url, **message_fields(error.code, error.params),
                "settings": settings_payload(service, declared_roots)}
    except DownloadError as error:
        raise UserValueError(error.code, error.params) from None
    service.wake()
    return {"ok": True, "settings": settings_payload(service, declared_roots)}


def pikpak_logout(service: DownloadService, declared_roots) -> dict:
    service.credentials.clear(PIKPAK_CREDENTIAL)
    return settings_payload(service, declared_roots)


def _browser_login(service: DownloadService):
    return getattr(service, "pikpak_browser", None)


def pikpak_browser_start(service: DownloadService, declared_roots) -> dict:
    """拉起登录窗口，立刻回设置块；页面看 `pikpak_browser.state` 轮询，不在这里等。"""
    if not service.available:
        raise UserValueError("api.downloads.writableDeviceOnly")
    login = _browser_login(service)
    if login is None:
        raise UserValueError("api.downloads.browserLoginDisabled")
    login.start()
    return settings_payload(service, declared_roots)


def pikpak_browser_cancel(service: DownloadService, declared_roots) -> dict:
    login = _browser_login(service)
    if login is not None:
        login.cancel()
    return settings_payload(service, declared_roots)
