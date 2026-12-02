"""JSON 契约的 HTTP 出口。

绝大多数端点不在这里逐个声明：`/api/{route:path}` 把路径交给 `web_router` 的两张
处理器表，加一个 API 只需要在那里注册。这里只留三类必须自己写的：
探测类（providers、sources）、本机副作用（reveal）和流式上传（taste/import）。

注册顺序有意义。`/api/{route:path}` 是 catch-all，`api.py` 必须最后 include 这个
router；同理本模块内部两条 catch-all 写在文件末尾，具名端点写在前面。
`/api/stream-plan` 与 `/api/stream-cancel` 在 `routes_media` 里，那个 router 也要
先 include。
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import logging
import os
import re
import secrets
import sqlite3
import subprocess
import uuid
from dataclasses import asdict
from pathlib import Path
from typing import Any
from urllib.parse import unquote

from browserexport.common import BrowserexportError
from fastapi import APIRouter, Body, Depends, HTTPException, Query, Request, Response
from fastapi.encoders import jsonable_encoder
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse

from . import web_ai_custom_tasks, web_ai_library, ai_openai_oauth, ai_prompts, web_ai_search, ai_usage, interface_text, push_discovery, web_contract, web_tasks
from . import chatgpt_transfer, distribution, web_ai_attachment, web_ai_help
from .field_owners import RevisionConflict
from .folder_rules import FolderRuleConflict
from .interaction import reveal_path
from .jobs import TaskRunConflict
from .update_tasks import UpdateBusy
from .platform import is_unmapped, translate_ledger_path
from .providers import ProviderUnavailable
from .routes_auth import authenticated_client, open_access, password_session, require_auth
from .system_language import interface_language
from .web_local_access import host_ai_client, local_client, loopback_client, private_ai_client
from .task_runs import task_label
from .task_control import Cancelled as TaskCancelled
from .taste_history import analyze_history, import_history_exports, write_manifest
from .user_messages import UserFacingError, UserValueError, error_fields, message_fields, response_status

router = APIRouter()

LOGGER = logging.getLogger(__name__)


@router.get("/api/providers")
def provider_health(request: Request, args: dict[str, str] = Depends(require_auth)):
    return request.app.state.providers.health()


def _ai_access(request: Request, *, subscription=False, discovery=False) -> bool:
    """Return True when access is limited to the shared ChatGPT subscription."""
    site = request.headers.get("sec-fetch-site", "").lower()
    if site and site != "same-origin":
        raise HTTPException(403, message_fields("api.auth.submitFromSettings"))
    if not private_ai_client(request):
        raise HTTPException(403, message_fields("api.aiLibrary.privateAccess"))
    if (site == "same-origin" and host_ai_client(request)) or authenticated_client(request):
        return False
    if subscription and open_access(request) and (
            (discovery and distribution.docker()) or _oauth_client(request)):
        return True
    raise HTTPException(403, message_fields("api.aiLibrary.lanSignIn"))


def _ai_admin(request: Request):
    _ai_access(request)
    if not local_client(request):
        raise HTTPException(403, message_fields("api.configuration.openOnHost"))


def _oauth_client(request: Request) -> bool:
    if not private_ai_client(request):
        return False
    docker = distribution.docker()
    if not docker and host_ai_client(request):
        return True
    if password_session(request):
        return not docker or ai_openai_oauth.migrated(request.app.state)
    if not open_access(request):
        return False
    status = ai_openai_oauth.status(request.app.state, transfer_only=docker)
    return status["configured"] and status.get("share_with_lan") is True


def _ai_payload(body):
    # Validation errors for key-carrying routes must never echo arbitrary request bodies.
    if not isinstance(body, dict):
        raise HTTPException(400, message_fields("api.aiLibrary.invalid"))
    return body


def _ai_key_payload(request: Request, body):
    payload = _ai_payload(body)
    if payload.get("api_key") and request.url.scheme != "https" and not loopback_client(request):
        raise HTTPException(403, message_fields("api.aiLibrary.credentialTransport"))
    return payload


def _ai_language(request: Request, preferred=None) -> str:
    return (interface_language(preferred) or interface_language(request.query_params.get("lang"))
            or interface_text.request_language(request.headers.get("accept-language")))


@router.get("/api/ai-library/connections")
def ai_connections(request: Request, response: Response, _args=Depends(require_auth)):
    shared_only = _ai_access(request, subscription=True, discovery=True)
    response.headers["Cache-Control"] = "no-store"
    docker = distribution.docker()
    pairable = docker and (request.url.scheme == "https" or loopback_client(request))
    admin = _nas_owner(request) if docker else host_ai_client(request)
    open_mode = open_access(request)
    result = {"providers": [], "task_profiles": {}} if shared_only else web_ai_library.connections(request.app.state)
    result["settings_editable"] = not shared_only and local_client(request)
    if admin or _oauth_client(request) or (docker and (open_mode or password_session(request))):
        oauth = ai_openai_oauth.status(request.app.state, transfer_only=docker)
        if not admin:
            visible = _oauth_client(request) and oauth["configured"]
            sharing_off = open_mode and oauth["configured"] and not visible
            oauth = {"configured": visible, "sharing_off": sharing_off, "status": "connected" if visible else "disconnected",
                     "model": oauth["model"] if visible else ai_openai_oauth.DEFAULT_MODEL}
        oauth.update(manage=admin, manage_nas=admin and not docker and chatgpt_transfer.desktop_available(), pairable=pairable,
                    open_mode=open_mode, transfer_only=docker)
        providers = result["providers"]
        first_custom = next((index for index, provider in enumerate(providers) if provider.get("custom")), len(providers))
        providers.insert(first_custom, {"id": "openai-oauth", "label": "ChatGPT", **oauth,
                                       **web_ai_library.connection_choices("openai-oauth", oauth["model"])})
    return result


@router.post("/api/ai-library/connections")
def ai_configure(request: Request, response: Response, body: Any = Body(...), _args=Depends(require_auth)):
    _ai_admin(request)
    response.headers["Cache-Control"] = "no-store"
    result = web_ai_library.configure(request.app.state, _ai_key_payload(request, body))
    return {**result, "settings_editable": True}


@router.get("/api/ai-library/prompts")
def ai_prompt_settings(request: Request, response: Response, _args=Depends(require_auth)):
    _ai_admin(request)
    response.headers["Cache-Control"] = "no-store"
    return ai_prompts.settings(request.app.state, _ai_language(request))


@router.post("/api/ai-library/prompts")
def ai_configure_prompt(request: Request, response: Response, body: Any = Body(...), _args=Depends(require_auth)):
    _ai_admin(request)
    response.headers["Cache-Control"] = "no-store"
    return ai_prompts.configure(request.app.state, _ai_payload(body), _ai_language(request))


@router.get("/api/ai-library/custom-tasks")
def ai_fixed_tasks(request: Request, response: Response, edit: bool = False, _args=Depends(require_auth)):
    if edit:
        _ai_admin(request)
    else:
        shared_only = _ai_access(request, subscription=True)
    response.headers["Cache-Control"] = "no-store"
    result = web_ai_custom_tasks.list_tasks(request.app.state, edit=edit, allow_oauth=_oauth_client(request))
    if not edit and shared_only:
        result["tasks"] = [task for task in result["tasks"] if task["provider"] in (None, "openai-oauth")]
    return result


@router.post("/api/ai-library/custom-tasks")
def ai_configure_fixed_task(request: Request, response: Response, body: Any = Body(...), _args=Depends(require_auth)):
    _ai_admin(request)
    response.headers["Cache-Control"] = "no-store"
    return web_ai_custom_tasks.configure(request.app.state, _ai_payload(body), allow_oauth=_oauth_client(request))


_AI_PRIVATE_HEADERS = {"Cache-Control": "no-store"}


async def _read_ai_attachment_payload(request: Request) -> dict:
    body = bytearray()
    async for part in request.stream():
        if len(body) + len(part) > web_ai_attachment.MAX_REQUEST_BYTES:
            raise UserValueError("api.aiLibrary.attachmentTooLarge", status_code=413)
        body.extend(part)
    try:
        payload = json.loads(body)
    except (ValueError, RecursionError):
        raise UserValueError("api.aiLibrary.invalid") from None
    if not isinstance(payload, dict):
        raise UserValueError("api.aiLibrary.invalid")
    return payload


async def _run_ai_attachment_task(request: Request, task, *, assistant_usage=False):
    shared_only = _ai_access(request, subscription=True)
    usage = None
    totals = {"requests": 0, "measured": 0, "input_tokens": 0, "output_tokens": 0}
    aggregate = False

    def receive_usage(tokens):
        nonlocal usage
        if aggregate:
            totals["requests"] += 1
            if tokens is not None:
                totals["measured"] += 1
                totals["input_tokens"] += tokens.input_tokens
                totals["output_tokens"] += tokens.output_tokens
            usage = totals
        else:
            usage = asdict(tokens) if tokens is not None else None

    try:
        payload = await _read_ai_attachment_payload(request)
        aggregate = assistant_usage and payload.get("assistant") is True
        result = await run_in_threadpool(
            task, request.app.state, payload, allow_oauth=_oauth_client(request), on_usage=receive_usage,
            **({"oauth_only": True} if shared_only else {}),
            prompt_language=_ai_language(request, payload.get("prompt_language")),
        )
        return JSONResponse({**result, "usage": usage}, headers=_AI_PRIVATE_HEADERS)
    except UserFacingError as exc:
        return JSONResponse({**error_fields(exc), "usage": usage}, status_code=response_status(exc),
                            headers=_AI_PRIVATE_HEADERS)


@router.post("/api/ai-library/custom-tasks/run")
async def ai_run_fixed_task(request: Request, _args=Depends(require_auth)):
    return await _run_ai_attachment_task(request, web_ai_custom_tasks.run)


@router.get("/api/ai-library/usage")
def ai_usage_summary(request: Request, days: int = Query(30, ge=1, le=90), _args=Depends(require_auth)):
    shared_only = _ai_access(request, subscription=True)
    try:
        return ai_usage.summary(request.app.state.web_contract.follow_state_root, include_oauth=_oauth_client(request), days=days, oauth_only=shared_only)
    except (OSError, sqlite3.Error):
        LOGGER.exception("Could not read library AI usage")
        raise HTTPException(503, message_fields("api.aiLibrary.usageUnavailable")) from None


@router.get("/api/ai-library/account-usage")
def ai_account_usage(request: Request, provider: str,
                     days: int = Query(30, ge=1, le=90), _args=Depends(require_auth)):
    _ai_access(request, subscription=provider == "openai-oauth")
    return ai_usage.account_usage(request.app.state, provider, days)


@router.post("/api/ai-library/search-plan")
async def ai_search_plan(request: Request, _args=Depends(require_auth)):
    return await _run_ai_attachment_task(request, web_ai_search.plan, assistant_usage=True)


@router.post("/api/ai-library/help-search")
async def ai_help_search(request: Request, _args=Depends(require_auth)):
    shared_only = _ai_access(request, subscription=True)
    usage = {"requests": 0, "measured": 0, "input_tokens": 0, "output_tokens": 0}

    def receive_usage(tokens):
        usage["requests"] += 1
        if tokens is not None:
            usage["measured"] += 1
            usage["input_tokens"] += tokens.input_tokens
            usage["output_tokens"] += tokens.output_tokens

    try:
        payload = await _read_ai_attachment_payload(request)
        result = await run_in_threadpool(
            web_ai_help.search,
            request.app.state, payload, allow_oauth=_oauth_client(request), on_usage=receive_usage,
            **({"oauth_only": True} if shared_only else {}),
            prompt_language=_ai_language(request, payload.get("prompt_language")),
            public_topic_only=payload.get("public_topic_only") is True,
        )
        return JSONResponse({**result, "usage": usage if usage["requests"] else None}, headers=_AI_PRIVATE_HEADERS)
    except UserFacingError as exc:
        return JSONResponse(error_fields(exc), status_code=response_status(exc), headers=_AI_PRIVATE_HEADERS)


@router.get("/api/ai-library/external-search")
def ai_external_search(request: Request, q: str, _args=Depends(require_auth)):
    _ai_access(request, subscription=True)
    try:
        return web_ai_search.external(request.app.state.web_contract, q)
    except UserFacingError as exc:
        return JSONResponse(error_fields(exc), status_code=response_status(exc))


@router.get("/api/ai-library/search-models")
def ai_search_models(request: Request, provider: str, _args=Depends(require_auth)):
    shared_only = _ai_access(request, subscription=provider == "openai-oauth")
    try:
        if provider != "openai-oauth":
            return web_ai_library.connection_models(request.app.state, {"provider": provider})
        if not _oauth_client(request):
            raise HTTPException(403, message_fields("api.configuration.openOnHost"))
        return web_ai_library.oauth_model_catalog(request.app.state, require_shared=shared_only)
    except UserFacingError as exc:
        return JSONResponse(error_fields(exc), status_code=response_status(exc))
    except web_ai_library.InferenceError as exc:
        return JSONResponse(message_fields("api.aiLibrary." + exc.code, key="error"), status_code=502)


@router.post("/api/ai-library/connections/verify")
def ai_verify_connection(request: Request, body: Any = Body(...), _args=Depends(require_auth)):
    _ai_admin(request)
    try:
        return web_ai_library.verify_connection(request.app.state, _ai_key_payload(request, body))
    except UserFacingError as exc:
        return JSONResponse(error_fields(exc), status_code=response_status(exc))


@router.post("/api/ai-library/task-profile")
def ai_task_profile(request: Request, body: dict = Body(...), _args=Depends(require_auth)):
    _ai_admin(request)
    try:
        return web_ai_library.configure_task(request.app.state, body, allow_oauth=_oauth_client(request))
    except UserFacingError as exc:
        return JSONResponse(error_fields(exc), status_code=response_status(exc))


@router.post("/api/ai-library/connections/models")
def ai_connection_models(request: Request, body: Any = Body(...), _args=Depends(require_auth)):
    _ai_admin(request)
    try:
        return web_ai_library.connection_models(request.app.state, _ai_key_payload(request, body))
    except UserFacingError as exc:
        return JSONResponse(error_fields(exc), status_code=response_status(exc))


def _nas_owner(request):
    return (distribution.docker() and (request.url.scheme == "https" or loopback_client(request))
            and chatgpt_transfer.browser_owner(request.app.state, request.cookies.get(chatgpt_transfer.OWNER_COOKIE)))


@router.post("/api/ai-library/openai/oauth/browser")
def ai_pair_browser(request: Request, response: Response, _args=Depends(require_auth)):
    _ai_access(request, subscription=True, discovery=True)
    if not distribution.docker() or (request.url.scheme != "https" and not loopback_client(request)):
        raise HTTPException(403, message_fields("api.aiLibrary.credentialTransport"))
    proof = secrets.token_urlsafe(32)
    response.set_cookie(chatgpt_transfer.OWNER_COOKIE, proof, max_age=chatgpt_transfer.OWNER_SECONDS,
                        path="/api/ai-library", httponly=True, secure=request.url.scheme == "https", samesite="strict")
    response.headers["Cache-Control"] = "no-store"
    return {"challenge": chatgpt_transfer.browser_challenge(request.app.state, proof)}


@router.post("/api/ai-library/openai/oauth")
def ai_openai_sign_in(request: Request, body: dict = Body(...), _args=Depends(require_auth)):
    docker = distribution.docker()
    _ai_access(request, subscription=docker, discovery=docker)
    if not (_nas_owner(request) if docker else host_ai_client(request)):
        raise HTTPException(403, message_fields("api.configuration.openOnHost"))
    try:
        if body.get("disconnect") is True:
            return ai_openai_oauth.disconnect(request.app.state, transfer_only=docker)
        if "set_sharing" in body:
            if (type(body["set_sharing"]) is not bool or not open_access(request)
                    or (docker and not ai_openai_oauth.migrated(request.app.state))):
                raise web_ai_library.InferenceError("provider")
            ai_openai_oauth.set_lan_sharing(ai_openai_oauth.store_for(request.app.state), body["set_sharing"])
            return ai_openai_oauth.status(request.app.state, transfer_only=docker)
        if docker:
            raise HTTPException(403, message_fields("api.configuration.openOnHost"))
        model = body.get("model", ai_openai_oauth.DEFAULT_MODEL)
        if not isinstance(model, str):
            raise web_ai_library.InferenceError("provider")
        if body.get("set_model") is True:
            return ai_openai_oauth.set_model(request.app.state, model)
        result_url = str(request.base_url.replace(path=ai_openai_oauth.RESULT_PATH))
        return ai_openai_oauth.start(request.app.state, model, result_url=result_url,
                                    share_with_lan=body.get("share_with_lan") is True and open_access(request))
    except web_ai_library.InferenceError as exc:
        code = "oauthAuth" if exc.code == "auth" else exc.code
        return JSONResponse(message_fields("api.aiLibrary." + code, key="error"), status_code=400)


@router.post("/api/ai-library/openai/oauth/nas")
def ai_manage_nas(request: Request, body: dict = Body(...), _args=Depends(require_auth)):
    _ai_access(request)
    same_page = (request.headers.get("sec-fetch-site") == "same-origin"
                 or request.headers.get("origin") == str(request.base_url).rstrip("/"))
    if not host_ai_client(request) or not same_page or not chatgpt_transfer.desktop_available():
        raise HTTPException(403, message_fields("api.configuration.openOnHost"))
    try:
        return chatgpt_transfer.desktop_action(request.app.state.http_transport.client, body)
    except web_ai_library.InferenceError as exc:
        code = exc.code if exc.code in {"destination", "nasBusy", "nasPairExpired", "expired", "permission_required",
                                        "oauthCallbackUnavailable"} else "nasConnectionFailed"
    except (OSError, ValueError, subprocess.SubprocessError):
        code = "nasConnectionFailed"
    return JSONResponse(message_fields("api.aiLibrary." + code, key="error"), status_code=400)


@router.post("/api/ai-library/openai/oauth/models")
def ai_openai_models(request: Request, _args=Depends(require_auth)):
    shared_only = _ai_access(request, subscription=True)
    if not _oauth_client(request):
        raise HTTPException(403, message_fields("api.configuration.openOnHost"))
    try:
        return web_ai_library.oauth_model_catalog(request.app.state, require_shared=shared_only)
    except web_ai_library.InferenceError as exc:
        return JSONResponse(message_fields("api.aiLibrary." + exc.code, key="error"), status_code=502)


@router.get("/api/ai-library/assets/{asset_id}")
def ai_asset_detail(request: Request, asset_id: int, _args=Depends(require_auth)):
    _ai_access(request, subscription=True)
    return web_ai_library.detail(request.app.state.web_contract, asset_id)


@router.post("/api/ai-library/assets/{asset_id}")
def ai_asset_suggest(request: Request, asset_id: int, body: dict = Body(...), _args=Depends(require_auth)):
    shared_only = _ai_access(request, subscription=True)
    allow_oauth = _oauth_client(request)
    if body.get("provider") == "openai-oauth" and not allow_oauth:
        raise HTTPException(403, message_fields("api.configuration.openOnHost"))
    try:
        return web_ai_library.suggest(request.app.state, asset_id, body, allow_oauth=allow_oauth, oauth_only=shared_only,
                                  prompt_language=_ai_language(request, body.get("prompt_language")))
    except UserFacingError as exc:
        return JSONResponse(error_fields(exc), status_code=response_status(exc))


@router.post("/api/ai-library/assets/{asset_id}/approve")
def ai_asset_approve(request: Request, asset_id: int, body: dict = Body(...), _args=Depends(require_auth)):
    _ai_access(request)
    return web_ai_library.approve(request.app.state.web_contract, asset_id, body)


@router.get("/api/sources")
def source_health(request: Request, args: dict[str, str] = Depends(require_auth)):
    """无副作用的来源可达性。前端据此把脱盘来源的筛选置灰。"""
    rows = request.app.state.mount_reachability.sources()
    rows.append({"location": "online", "declared": None, "resolved": None,
                 "mapped": True, "online": True, "state": "ok", "message": ""})
    return {
        "ok": True,
        "sources": rows,
        "offline": [row["location"] for row in rows if row["online"] is False],
        "offline_roots": [root["root_id"] for row in rows for root in row.get("roots", [])
                          if root.get("root_id") and root["online"] is False],
    }


@router.get("/api/libraries")
def media_library_list(request: Request, args: dict[str, str] = Depends(require_auth)):
    from . import media_libraries, settings_file
    from .media_sources import cost_for
    config = settings_file.active()
    return {"libraries": [{"id": row["id"], "name": row["name"], "icon": row["icon"], "folders": len(row["roots"]),
                           "color": row["color"], "policy": row["policy"], "stages": row["stages"],
                           "roots": [{"root_id": root["root_id"], "location": root["location"]} for root in row["roots"]],
                           "metered": any(cost_for(root['location'], root['root'], config) == 'metered'
                                          for root in row['roots'])}
                          for row in media_libraries.libraries(config)]}


def _own_data_path(raw: str) -> Path | None:
    """把前端递回来的路径收回到 Peach 自己的数据目录里，越界的一律返回 `None`。

    页面上看得见的本机路径只有这一类：凭据文件、问题日志、卸载会删的那几个目录，
    全都是服务端按 `DIRECTORY_KEYS` 自己算出来发下去的。所以这里不信任递回来的那
    一串，而是拿同一份设置重算一遍边界再比对——`resolve()` 之后 `..` 与符号链接都
    已经落到真实位置上，能过这一关的只可能是服务端本来就展示过的东西。
    """
    from . import settings_file

    if not raw.strip():
        return None
    config = settings_file.active()
    try:
        target = Path(raw).expanduser().resolve()
    except OSError:
        return None
    for root in [config.data_root, *(config.directory(key) for key in settings_file.DIRECTORY_KEYS)]:
        try:
            resolved = root.resolve()
        except OSError:
            continue
        if target == resolved or target.is_relative_to(resolved):
            return target
    return None


@router.post("/api/reveal")
def reveal(request: Request, body: dict[str, Any] = Body(default_factory=dict), args: dict[str, str] = Depends(require_auth)):
    """定位文件；无桌面时返回服务端路径。媒体按 `id`，应用数据按 `path`。

    媒体那条用于「跳过去自己整理网盘目录」：A:/B: 是 CloudDrive 挂上来的盘符，在
    资源管理器里和本地目录没有区别。它的路径一律由服务端按 asset id 查出来——
    `q_item` 刻意不把 `path` 发给前端，这里不能反过来让前端把路径传进来，所以
    `id` 在场时 `path` 连看都不看。

    `path` 那条留给页面上本来就印着全路径的几处（凭据文件、问题日志、数据目录）：
    人读到路径，下一步就是去那儿看一眼。边界仍在服务端（`_own_data_path`）。

    写不进 ledger，所以不受 reader 的只读闸门约束；但它会在**服务端所在的
    机器**上弹窗，从 Mac 浏览时弹在 Windows 那台，也正是文件所在的机器。
    """
    if body.get("id") is None and body.get("path") is not None:
        # 这一条的原因要一路显示到路径旁边，所以每种都自带一句中文：页面那层的统一错误
        # 映射按状态码说话，410／501 落在它的表外，只剩一句「操作未完成」。
        target = _own_data_path(str(body.get("path") or ""))
        if target is None:
            return JSONResponse({"error": "path not in the data root",
                                 **message_fields("api.routes.revealOutsideDataRoot")}, status_code=403)
        if not target.exists():
            return JSONResponse({"error": "file missing",
                                 **message_fields("api.routes.revealMissing")}, status_code=410)
        try:
            if not reveal_path(target):
                from .nas_directories import file_position
                return {"ok": True, **file_position(target)}
        except OSError as error:
            LOGGER.warning("reveal failed for %s: %s", target, error)
            return JSONResponse({"error": "reveal failed",
                                 **message_fields("api.routes.revealFailed")}, status_code=500)
        return {"ok": True, "path": str(target)}
    try:
        asset_id = int(body.get("id"))
    except (TypeError, ValueError):
        return JSONResponse({"error": "id must be an integer"}, status_code=400)
    asset = request.app.state.repository.media_asset(asset_id)
    if asset is None or not asset.path:
        return JSONResponse({"error": "not found"}, status_code=404)
    target = translate_ledger_path(asset.path)
    from .nas_directories import available as desktop_available, file_position
    if not desktop_available():
        # 网页目录负责呈现离线、丢失和最后位置，定位入口不先阻塞探测文件。
        return {"ok": True, **file_position(target, asset.path), "id": asset_id,
                "location": asset.location}
    if is_unmapped(target):
        return JSONResponse(
            {"error": "source not mapped", "location": asset.location},
            status_code=409)
    from . import media_io
    try:
        present = media_io.bounded(media_io.mount_key(target), target.exists)
    except OSError:
        # 网盘在期限内答不上：说明是盘没响应，不当成文件已删去提示对账。
        return JSONResponse({"error": "source unreachable", "location": asset.location,
                             **message_fields("api.routes.revealUnreachable")}, status_code=503)
    if not present:
        # 文件已经不在了——正是「删完回来同步」的入口，前端据此提示对账。
        return JSONResponse(
            {"error": "file missing", "location": asset.location},
            status_code=410)
    try:
        if not reveal_path(target):
            from .nas_directories import file_position
            return {"ok": True, **file_position(target, asset.path), "id": asset_id,
                    "location": asset.location}
    except OSError as error:
        LOGGER.warning("reveal failed for asset %s: %s", asset_id, error)
        return JSONResponse({"error": "reveal failed"}, status_code=500)
    return {"ok": True, "id": asset_id, "location": asset.location}


@router.get("/api/providers/opencode-go/models")
def opencode_go_models(request: Request, args: dict[str, str] = Depends(require_auth)):
    try:
        models = request.app.state.opencode_go.list_models()
    except ProviderUnavailable:
        return JSONResponse({"error": "provider unavailable"}, status_code=502)
    return {"ok": True, "provider": "opencode-go", "models": models}


@router.post("/api/item-cover")
async def item_cover_set(
    request: Request,
    _args: dict[str, str] = Depends(require_auth),
):
    """编辑资料里换封面（ADR-0165）。请求体就是图片字节，`id` 与 `origin` 走查询参数，
    不用 multipart：与 `/api/taste/import` 同一个理由，不为一张图引入表单解析依赖。"""
    from .item_cover import MAX_BYTES, set_user_cover
    contract = request.app.state.web_contract
    try:
        asset_id = int(request.query_params.get("id") or 0)
        declared = int(request.headers.get("content-length") or 0)
    except ValueError:
        return JSONResponse(message_fields("errors.itemEdit.malformed", key="error"), status_code=400)
    if declared > MAX_BYTES:
        return JSONResponse(message_fields("errors.itemCover.tooLarge", key="error"), status_code=413)
    body = bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body) > MAX_BYTES:
            return JSONResponse(message_fields("errors.itemCover.tooLarge", key="error"), status_code=413)
    try:
        receipt = await asyncio.to_thread(set_user_cover, contract, asset_id, bytes(body),
                                          origin=str(request.query_params.get("origin") or "upload"))
    except UserFacingError as exc:
        return JSONResponse(error_fields(exc), status_code=response_status(exc))
    contract.cache_bust()
    return {"ok": True, "receipt": receipt, "item": web_contract.q_item(contract, asset_id)}


@router.post("/api/item-cover/restore")
async def item_cover_restore(
    request: Request,
    body: dict = Body(...),
    _args: dict[str, str] = Depends(require_auth),
):
    """换回刮削封面：有备份放回备份，没有就撤掉用户那张，等下一次采集补上。"""
    from .item_cover import restore_user_cover
    contract = request.app.state.web_contract
    asset_id = int(body.get("id") or 0)
    try:
        receipt = await asyncio.to_thread(restore_user_cover, contract, asset_id)
    except UserFacingError as exc:
        return JSONResponse(error_fields(exc), status_code=response_status(exc))
    contract.cache_bust()
    return {"ok": True, "receipt": receipt, "item": web_contract.q_item(contract, asset_id)}


@router.post("/api/taste/import")
async def taste_import(
    request: Request,
    _args: dict[str, str] = Depends(require_auth),
):
    """Stream one private history export to local storage, then import it.

    This deliberately avoids multipart/form-data and its extra parser dependency.  The
    browser sends the file bytes as-is and provides only a display filename header.
    """
    contract = request.app.state.web_contract
    maximum = 1024 * 1024 * 1024
    try:
        declared = int(request.headers.get("content-length") or 0)
    except ValueError:
        declared = 0
    if declared > maximum:
        return JSONResponse(message_fields("api.routes.importTooLarge", key="error"), status_code=413)
    filename = unquote(request.headers.get("x-peach-filename") or "history-export")
    filename = re.sub(r"[^\w.()\-\u3400-\u9fff]+", "-", os.path.basename(filename)).strip(".-")
    filename = filename[-160:] or "history-export"
    root = contract.taste_history_import_root
    root.mkdir(parents=True, exist_ok=True)
    temporary = root / f".{uuid.uuid4().hex}.part"
    imported_target: Path | None = None
    digest = hashlib.sha256()
    size = 0
    try:
        with temporary.open("xb") as handle:
            async for chunk in request.stream():
                size += len(chunk)
                if size > maximum:
                    raise OverflowError
                digest.update(chunk)
                await asyncio.to_thread(handle.write, chunk)
        if not size:
            raise UserValueError("api.routes.importEmpty")
        target = root / f"{digest.hexdigest()[:12]}-{filename}"
        if target.exists():
            temporary.unlink()
        else:
            os.replace(temporary, target)
            imported_target = target
        results = await asyncio.to_thread(
            import_history_exports, [target], contract.taste_history_store,
        )
        analysis = await asyncio.to_thread(
            analyze_history, contract.taste_history_store, contract.taste_history_root,
        )
        write_manifest(contract.taste_history_manifest, results, analysis)
        contract.cache_bust()
        return {
            "refresh": results,
            "dashboard": web_contract.q_taste(contract, {"window": "all"}),
        }
    except OverflowError:
        temporary.unlink(missing_ok=True)
        return JSONResponse(message_fields("api.routes.importTooLarge", key="error"), status_code=413)
    except (BrowserexportError, OSError, ValueError, TypeError) as exc:
        temporary.unlink(missing_ok=True)
        if imported_target is not None:
            imported_target.unlink(missing_ok=True)
        LOGGER.warning("taste history import rejected: %s", exc)
        return JSONResponse(error_fields(exc), status_code=400)


def _not_found(exc: KeyError) -> JSONResponse:
    """任务那两条路由的 404：带 code 的（`jobs.TaskRunMissing`）给原句与 code，
    别的 `KeyError` 照旧给原句。`str(KeyError(...))` 会把消息连引号一起带出来，取 args 才是那句话本身。"""
    if isinstance(exc, UserFacingError):
        return JSONResponse(error_fields(exc), status_code=404)
    return JSONResponse({"error": str(exc.args[0])}, status_code=404)


@router.get("/api/tasks/{run_id}")
def task_run_detail(request: Request, run_id: int,
                    _args: dict[str, str] = Depends(require_auth)):
    """任务中心里的某一轮。带路径参数，所以进不了 `web_router` 那两张精确匹配的表。"""
    try:
        return web_tasks.q_task(request.app.state.web_contract, run_id)
    except KeyError as exc:
        return _not_found(exc)


@router.post('/api/tasks/{run_id}/control')
def task_run_control(request: Request, run_id: int, body: dict = Body(default_factory=dict),
                     _args: dict[str, str] = Depends(require_auth)):
    from . import task_control
    contract = request.app.state.web_contract
    try:
        run = contract.task_runs.get(run_id)
        if (run is not None and run.active and run.task_key == 'library-processing'
                and body.get('action') != 'set_speed'):
            from .web_library_processing import _active_run, _current, w_library_processing
            current = _current(contract)
            active = _active_run(contract, current)
            if active is None or active.id != run_id:
                raise UserValueError('api.routes.taskChanged')
            if not contract.task_runs.enabled or run.host != contract.task_runs.host:
                return JSONResponse(message_fields('api.routes.taskOnOtherHost', key='error'), status_code=403)
            w_library_processing(contract, {'action': body.get('action'), 'job_id': current.get('job_id'),
                                             'speed_mode': body.get('speed_mode')})
        else:
            task_control.request(contract.task_runs, run_id, body.get('action'), mode=body.get('speed_mode'))
        contract.followups.wake()
        return web_tasks.q_task(contract, run_id)
    except KeyError as exc:
        return _not_found(exc)
    except PermissionError as exc:
        return JSONResponse({'error': str(exc)}, status_code=403)
    except ValueError as exc:
        return JSONResponse(error_fields(exc), status_code=409)


@router.post(push_discovery.WEBHOOK_PATH, status_code=204)
def clouddrive_inbox(request: Request, body: dict[str, Any] = Body(default_factory=dict)):
    """CloudDrive2 的文件变更通知。

    这条路不走 `require_auth`：推送方是一台服务，不是带着会话 cookie 的浏览器。三道门
    换成各自更硬的判据——来源必须是回环或局域网，请求头里的共享密钥必须对上，云端路径
    必须落在已配置的前缀表内。前两道不成立时回 404 而不是 401：这个端点对外不必承认
    自己存在。

    收下就返回，映射与登记都交给去抖队列。上游会等这个响应，在这里做任何遍历都可能把
    它堵住（见 `docs/reference-snapshots/amane-watcher.md`）。
    """
    service = request.app.state.push_discovery
    if not (service.available and service.config.enabled and service.config.cloud):
        raise HTTPException(404, message_fields("http.notFound"))
    host = request.client.host if request.client else ""
    if not push_discovery.allowed_source(host):
        LOGGER.warning("Push discovery rejected a request from %s", host or "an unknown address")
        raise HTTPException(404, message_fields("http.notFound"))
    if not service.secret.matches(request.headers.get(push_discovery.SECRET_HEADER, "")):
        LOGGER.warning("Push discovery rejected a request with a mismatched key")
        raise HTTPException(404, message_fields("http.notFound"))
    for cloud_path in push_discovery.parse_notification(body):
        try:
            service.submit_cloud(cloud_path)
        except push_discovery.CloudPathError as exc:
            # 一条路径映射不出来，同一批里的其余条目照常登记。
            LOGGER.info("Push discovery skipped a cloud path: %s", exc)
    return Response(status_code=204)


@router.get("/api/background-issues")
def background_issues(request: Request, _args: dict[str, str] = Depends(require_auth)):
    """任务中心「需要处理」：各后台服务此刻存在的问题。只读，不出网，不启动任何服务。"""
    from . import settings_file
    state = request.app.state
    try:
        config = settings_file.load_config()
    except settings_file.SettingsFileError:
        # 设置文件本身坏了由配置页报；依赖它的几项这一次读不出来，其余照常。
        config = None
    if config is not None and not config.present:
        config = None
    return {"issues": state.background_issues.collect(state, state.web_contract, config)}


@router.get("/api/notification-context")
def notification_context(request: Request, _args: dict[str, str] = Depends(require_auth)):
    from . import access
    from .web_local_access import local_client
    from .startup_diagnostics import snapshot
    from .settings_file import active

    state = request.app.state
    local = local_client(request)
    settings = state.settings
    result = {
        "lan_without_password": local and settings.configured and settings.host in {"0.0.0.0", "::"}
        and access.load(settings.access_path)["mode"] == "open",
        "startup": None,
    }
    if local:
        run = snapshot(active().directory("state")).get("capture")
        if run and run["status"] != "capturing":
            stages = run.get("stages", ())
            stage = next((row["stage"] for row in reversed(stages) if row["status"] == "failed"), None)
            if stage is None:
                stage = next((row["stage"] for row in reversed(stages) if row["status"] == "unavailable"), None)
            result["startup"] = {"status": run["status"], "started_at": run.get("started_at"),
                                 "finished_at": run.get("finished_at"), "issue_stage": stage}
    return JSONResponse(result, headers={"Cache-Control": "no-store"})


def _conflict(error: TaskRunConflict) -> JSONResponse:
    """手动触发撞上在跑的那一轮：409，并带上挡路那一轮的 id。

    不用 500 也不用 200：这不是故障，用户的请求也没有生效。前端拿 `blocking_run_id`
    直接跳到活动页上的那一行，比一句「已有任务在进行」有用得多。

    `message` 是给人看的那句话（带 `message_code`），任务名在这里用 `task_label` 填进参数：
    异常自己住在 `jobs` 里，那一层在 `task_runs` 下面，拿不到任务名表。
    """
    return JSONResponse(
        {"error": "task already running", "task_key": error.task_key,
         "blocking_run_id": error.blocking_run_id,
         **message_fields("api.routes.taskAlreadyRunning", {"task": task_label(error.task_key)})},
        status_code=409)


#: 走通用契约入口、却是运行 Peach 那台电脑的配置：生成预览与编解码方式、时间轴缩略图档位。
#: 只有配置页读写它们，读写都按 `/api/configuration/*` 的本机判据放行，非本机一律 403。
#: 判据由组装点 `api.create_app` 挂在 `app.state.local_only`：路由模块之间只许依赖 `routes_auth`。
LOCAL_ONLY_ROUTES = frozenset({"/api/media-processing", "/api/thumbnail-jobs"})


def _json(payload) -> Response:
    """契约读接口的 JSON 响应，字节与 FastAPI 默认的那一份相同。

    FastAPI 默认先用 `jsonable_encoder` 把整份结果逐个值走一遍再交给 `json.dumps`；
    复核队列一份二十多 MB，光这一遍就要近五秒。契约结果本来就是 JSON 原生类型，只把
    认不出的值（路径、时间等）交给它。
    """
    if isinstance(payload, Response):
        return payload
    try:
        content = json.dumps(payload, ensure_ascii=False, allow_nan=False,
                             separators=(",", ":"), default=jsonable_encoder).encode("utf-8")
    except TypeError:
        # JSON 原生键之外的日期、路径等，沿用框架转换键和值的规则。
        return JSONResponse(jsonable_encoder(payload))
    return Response(content, media_type="application/json")


@router.get("/api/{route:path}")
def api_get(request: Request, route: str, args: dict[str, str] = Depends(require_auth)):
    from . import product_usage, settings_file

    features = product_usage.catalog_features(route, args)
    if features:
        return product_usage.observe_response(settings_file.active(), features, lambda: _api_get(request, route, args))
    return _api_get(request, route, args)


def _api_get(request: Request, route: str, args: dict[str, str]):
    if f"/api/{route}" in LOCAL_ONLY_ROUTES:
        request.app.state.local_only(request)
    state = request.app.state
    sync = state.sync
    try:
        payload = web_contract.dispatch_api_get(
            state.web_contract, f"/api/{route}", args)
        if route == "review" and sync is not None and sync.read_only:
            payload = state.review_mirror.resolve(payload)
    except TaskRunConflict as exc:
        return _conflict(exc)
    except TaskCancelled:
        return JSONResponse(message_fields('api.routes.taskCanceled', key='error'), status_code=409)
    except UpdateBusy as exc:
        return JSONResponse({'error': 'update in progress', **message_fields(exc.code, exc.params)}, status_code=409)
    except FolderRuleConflict as exc:
        return JSONResponse({'error': 'folder rule conflict', **message_fields(exc.code, exc.params)}, status_code=409)
    except KeyError:
        return JSONResponse({"error": "not found"}, status_code=404)
    except UserFacingError as exc:
        # 带 code 的拒收（含 `UserValueError`）给原句与 code，不加异常类名前缀；5xx 照旧记进日志。
        status = response_status(exc)
        if status >= 500:
            LOGGER.exception("unhandled GET contract error for /api/%s", route)
        return JSONResponse(error_fields(exc), status_code=status)
    except (TypeError, ValueError) as exc:
        return JSONResponse({"error": f"{type(exc).__name__}: {exc}"}, status_code=400)
    except Exception:
        LOGGER.exception("unhandled GET contract error for /api/%s", route)
        return JSONResponse({"error": "internal server error"}, status_code=500)
    # 序列化留在 try 外：结果编码失败与以前一样是一个 500，不被上面翻成 400。
    return _json(payload)


@router.post("/api/{route:path}")
def api_post(
    request: Request,
    route: str,
    body: dict[str, Any] = Body(default_factory=dict),
    _args: dict[str, str] = Depends(require_auth),
):
    from . import product_usage, settings_file

    features = product_usage.post_features(route, body)
    if features:
        return product_usage.observe_response(settings_file.active(), features, lambda: _api_post(request, route, body))
    return _api_post(request, route, body)


def _api_post(request: Request, route: str, body: dict[str, Any]):
    sync = request.app.state.sync
    route_path = f"/api/{route}"
    if route_path in LOCAL_ONLY_ROUTES:
        request.app.state.local_only(request)
    if (sync is not None and sync.read_only
            and route_path not in web_contract.READ_ONLY_POST_ROUTES):
        # 非写入端或冲突状态都只读；继续写只会产生无法自动合并的分叉。
        # 但只读的 POST 要放行：它们用 POST 只是因为要带请求体，并不碰账本。
        # `detail` 是诊断信息，`message` 是给用户的可读解释与恢复方式。
        return JSONResponse(
            {
                "error": "ledger read-only",
                "detail": sync.detail,
                "message": sync.read_only_message,
                "message_code": sync.read_only_phrase["code"],
                "message_params": sync.read_only_phrase.get("params", {}),
            },
            status_code=409,
        )
    try:
        return web_contract.dispatch_api_post(
            request.app.state.web_contract, route_path, body)
    except TaskCancelled:
        return JSONResponse(message_fields('api.routes.taskCanceled', key='error'), status_code=409)
    except TaskRunConflict as exc:
        return _conflict(exc)
    except UpdateBusy as exc:
        return JSONResponse({'error': 'update in progress', **message_fields(exc.code, exc.params)}, status_code=409)
    except KeyError:
        return JSONResponse({"error": "not found"}, status_code=404)
    except RevisionConflict as exc:
        # 客户端手上的取值已经不是账本现在这一个。回 409 并带上现值，页面据此刷新
        # 再让人重判；当成 400 的话，「你填错了」和「有人先改了」读起来一模一样。
        return JSONResponse(
            {
                "error": "field revision conflict",
                "message": str(exc),
                "expected_revision": exc.expected,
                "revisions": {str(key): value for key, value in exc.revisions.items()},
            },
            status_code=409,
        )
    except (UserFacingError, TypeError, ValueError) as exc:
        # 拒收原因只落本机错误日志，诊断包据此解释页面上的 4xx；4xx 不远程上报。
        # 带 code 的拒收（含 `UserValueError`）给原句与 code，不加异常类名前缀。
        from .error_reporting import event
        coded = isinstance(exc, UserFacingError)
        status = response_status(exc) if coded else 400
        event('http-request', exc, method='POST', route=route_path.lstrip('/'), status_code=status)
        return JSONResponse(error_fields(exc) if coded else {"error": f"{type(exc).__name__}: {exc}"},
                            status_code=status)
    except Exception:
        LOGGER.exception("unhandled POST contract error for /api/%s", route)
        return JSONResponse({"error": "internal server error"}, status_code=500)
