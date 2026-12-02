"""为自托管实例在桌面新授权，通过 SSH 的标准输入将该次会话交给容器。"""
from __future__ import annotations

import hashlib
import hmac
import json
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import uuid
import webbrowser
from io import BytesIO
from pathlib import Path

from . import ai_openai_oauth as oauth
from . import access, distribution, interface_text, settings_file
from .ai_inference import InferenceError, valid_model
from .docker_entrypoint import drop_root_for_cli
from .follow_secrets import CredentialError, CredentialStore
from .http import HttpxTransport

_MAX_LINE = 192 * 1024
_UI_LOCK = threading.Lock()
_UI_ACTIONS = {"status", "connect", "share", "unshare", "disconnect", "approve"}
_OWNER = "nas-subscription-browser"
OWNER_COOKIE = "peach_nas_subscription"
OWNER_SECONDS = 24 * 60 * 60
_SSH_DESTINATION = re.compile(r"(?:[A-Za-z0-9_][\w.-]*@)?[A-Za-z0-9][\w.-]*", re.ASCII)
_CONTAINER = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]*")


def desktop_available() -> bool:
    return distribution.desktop_host() and shutil.which("ssh") is not None


def _owner_digest(value):
    return hashlib.sha256(value.encode("ascii")).hexdigest()[:32]


def _signature(store, payload):
    with oauth._credentials_lock(store):
        saved = store.load("nas-pairing-key")
        if saved:
            key = saved.require("key")[0]
        else:
            key = secrets.token_hex(32)
            store.save("nas-pairing-key", {"key": key})
    return hmac.new(key.encode("ascii"), payload.encode("ascii"), hashlib.sha256).hexdigest()[:24]


def browser_challenge(state, proof):
    payload = f"{_owner_digest(proof)}{int(time.time() + 600):08x}"
    return payload + _signature(oauth.store_for(state), payload)


def approve_browser(store, challenge):
    if not isinstance(challenge, str) or not re.fullmatch("[0-9a-f]{64}", challenge):
        raise InferenceError("destination")
    if int(challenge[32:40], 16) < time.time() or not hmac.compare_digest(challenge[40:], _signature(store, challenge[:40])):
        raise InferenceError("nasPairExpired")
    store.save(_OWNER, {"digest": challenge[:32], "expires": str(int(time.time()) + OWNER_SECONDS)})


def browser_owner(state, cookie):
    if not cookie or not re.fullmatch(r"[A-Za-z0-9_-]{43}", cookie):
        return False
    try:
        owner = oauth.store_for(state).load(_OWNER)
        return bool(owner and int(owner.values["expires"]) > time.time()
                    and hmac.compare_digest(owner.values["digest"], _owner_digest(cookie)))
    except (CredentialError, KeyError, OSError, ValueError, TypeError):
        return False


def _read(stream):
    line = stream.readline(_MAX_LINE + 1)
    if not line.endswith(b"\n") or len(line) > _MAX_LINE:
        raise InferenceError("auth")
    try:
        data = json.loads(line)
    except (UnicodeError, ValueError):
        raise InferenceError("auth") from None
    if not isinstance(data, dict):
        raise InferenceError("auth")
    return data


def _write(stream, data):
    stream.write(json.dumps(data, ensure_ascii=True, allow_nan=False, separators=(",", ":")).encode("ascii") + b"\n")
    stream.flush()


def _accept(client, store, nonce, session, *, share_with_lan=False):
    """校验这一轮授权的身份、有效期和权限，只导入 Peach 连接使用的字段。"""
    client_id = session.get("client_id")
    token = session.get("id_token")
    if (not isinstance(client_id, str) or not oauth._CLIENT_ID.fullmatch(client_id)
            or client_id == oauth._DYNAMIC_CLIENT or not isinstance(token, str)
            or not oauth._TOKEN_VALUE.fullmatch(token) or not isinstance(session.get("model"), str)
            or not valid_model(session["model"])
            or not isinstance(session.get("scopes"), list)
            or not all(isinstance(s, str) for s in session["scopes"])
            or oauth._USAGE not in session["scopes"]):
        raise InferenceError("auth")
    refresh_token = session.get("refresh_token")
    if not isinstance(refresh_token, str) or not oauth._TOKEN_VALUE.fullmatch(refresh_token):
        raise InferenceError("auth")
    claims = oauth._verify_id_token(client, token, client_id, nonce)
    if claims["sub"] != session.get("subject"):
        raise InferenceError("auth")
    # NAS 接管刷新；先向固定签发方验证迁入的 refresh token，再原子保存轮换后的值。
    with oauth._credentials_lock(store):
        if oauth._session(store):
            raise InferenceError("alreadyConfigured")
        response = oauth._request(client, "POST", oauth._TOKEN, data={
            "grant_type": "refresh_token", "client_id": client_id,
            "refresh_token": session["refresh_token"], "resource": oauth._RESOURCE,
        })
        fields = oauth._token_fields(oauth._read_json(response), session)
        if oauth._USAGE not in fields["scopes"]:
            raise InferenceError("permission_required")
        fields.update(subject=claims["sub"], id_token=token, client_id=client_id,
                      model=session["model"], transferred=True, share_with_lan=share_with_lan)
        if claims.get("email_verified") is True and isinstance(claims.get("email"), str):
            fields["email"] = claims["email"]
        oauth._protected_store(store, fields)


def _receive(client):
    if not distribution.docker() or sys.stdin.isatty():
        raise InferenceError("auth")
    drop_root_for_cli()
    store = CredentialStore(settings_file.active().directory("secrets") / "ai")
    if oauth._session(store):
        raise InferenceError("alreadyConfigured")
    nonce = secrets.token_urlsafe(32)
    _write(sys.stdout.buffer, {"host_id": oauth._load_host(store), "nonce": nonce})
    _accept(client, store, nonce, _read(sys.stdin.buffer), share_with_lan=sys.argv[1:] == ["--share-with-lan"])


def _authorize(client, challenge):
    host_id, nonce = challenge.get("host_id"), challenge.get("nonce")
    if (not isinstance(host_id, str) or not host_id.startswith("urn:uuid:")
            or uuid.UUID(host_id).urn != host_id or not isinstance(nonce, str)
            or not re.fullmatch(r"[A-Za-z0-9_-]{43}", nonce)):
        raise InferenceError("auth")
    with tempfile.TemporaryDirectory(prefix="peach-chatgpt-") as directory:
        # 独立临时注册不读取桌面已有账户；访问与刷新凭据只送给本次选定的 SSH 目标。
        store = CredentialStore(Path(directory))
        store.save(oauth._HOST_ENTRY, {"host_id": host_id})
        pending = oauth._start(store, client, oauth.DEFAULT_MODEL, "", transfer_nonce=nonce)
        attempt = oauth._PENDING[store.root]
        try:
            if not webbrowser.open(pending["authorization_url"]):
                raise InferenceError("oauthCallbackUnavailable")
            if not attempt.stop.wait(oauth._AUTH_LIFETIME + 1):
                raise InferenceError("expired")
            with oauth._LOCK:
                result = oauth._session(store)
                if not result.get("refresh_token") or oauth._USAGE not in result.get("scopes", []):
                    raise InferenceError(oauth._ERRORS.get(store.root, "permission_required"))
                return {key: result[key] for key in ("client_id", "subject", "id_token", "refresh_token", "scopes", "model")}
        finally:
            with oauth._LOCK:
                attempt.stop.set()
                oauth._PENDING.pop(store.root, None)
                oauth._ERRORS.pop(store.root, None)


def _ssh(ssh_host, container, *, unattended=False):
    """图形界面仅使用已有的 SSH 信任关系，不接受交互式密码或新的主机指纹。"""
    if not isinstance(ssh_host, str) or not isinstance(container, str) or len(ssh_host) > 255 or len(container) > 255:
        raise InferenceError("destination")
    if not _SSH_DESTINATION.fullmatch(ssh_host) or not _CONTAINER.fullmatch(container):
        raise InferenceError("destination")
    options = ["-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=yes", "-o", "ClearAllForwardings=yes",
               "-o", "ForwardAgent=no", "-o", "PermitLocalCommand=no", "-o", "ConnectTimeout=8"] if unattended else []
    return ["ssh", "-T", *options, "--", ssh_host, "docker", "exec", "-i", container,
            "python", "-m", "peach.chatgpt_transfer"]


def send(client, ssh_host, container, *, share_with_lan=False, unattended=False):
    command = _ssh(ssh_host, container, unattended=unattended)
    if share_with_lan:
        command.append("--share-with-lan")
    with subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                          stderr=subprocess.DEVNULL if unattended else None,
                          creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0) if unattended else 0) as remote:
        deadline = threading.Timer(oauth._AUTH_LIFETIME + 45, remote.kill)
        deadline.start()
        try:
            challenge = _read(remote.stdout)
            _write(remote.stdin, _authorize(client, challenge))
            remote.stdin.close()
            if remote.wait() != 0:
                raise InferenceError("transferFailed")
        finally:
            deadline.cancel()
            remote.kill()


def _container_action(action, digest=None):
    if not distribution.docker() or action not in _UI_ACTIONS - {"connect"}:
        raise InferenceError("destination")
    drop_root_for_cli()
    store = CredentialStore(settings_file.active().directory("secrets") / "ai")
    open_mode = access.load(settings_file.active().directory("secrets") / "access.json")["mode"] == "open"
    revoked = None
    if action == "approve":
        approve_browser(store, digest)
    elif action == "disconnect":
        transport = HttpxTransport()
        try:
            revoked = oauth.disconnect_store(store, transport.client, transfer_only=True)["revoked"]
        finally:
            transport.close()
    elif action in {"share", "unshare"}:
        if not open_mode or not oauth._status(store, transfer_only=True)["configured"]:
            raise InferenceError("auth")
        oauth.set_lan_sharing(store, action == "share")
    status = oauth._status(store, transfer_only=True)
    _write(sys.stdout.buffer, {"configured": status["configured"], "status": status["status"],
                               "shared": status.get("share_with_lan", False), "open_mode": open_mode, "revoked": revoked})


def desktop_action(client, body):
    action, host, container = body.get("action"), body.get("host"), body.get("container")
    if not isinstance(action, str) or action not in _UI_ACTIONS or type(body.get("share", False)) is not bool:
        raise InferenceError("destination")
    command = _ssh(host, container, unattended=True)
    if not _UI_LOCK.acquire(blocking=False):
        raise InferenceError("nasBusy")
    try:
        if action == "connect":
            send(client, host, container, share_with_lan=body.get("share", False), unattended=True)
            return {"configured": True, "status": "connected", "shared": body.get("share", False)}
        command.extend(["--ui-action", action])
        if action == "approve":
            digest = body.get("challenge")
            if not isinstance(digest, str) or not re.fullmatch("[0-9a-f]{64}", digest):
                raise InferenceError("destination")
            command.append(digest)
        result = subprocess.run(command, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                                stderr=subprocess.DEVNULL, timeout=40,
                                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        if result.returncode:
            if result.returncode == 1 and result.stdout.strip() == b'{"error":"nasPairExpired"}':
                raise InferenceError("nasPairExpired")
            raise InferenceError("transferFailed")
        info = _read(BytesIO(result.stdout))
        if (type(info.get("configured")) is not bool or type(info.get("shared")) is not bool
                or info.get("status") not in ("connected", "disconnected", "error", "permission_required")):
            raise InferenceError("transferFailed")
        return {"configured": info["configured"], "status": info["status"],
                "shared": info["shared"], "open_mode": info.get("open_mode") is True, "revoked": info.get("revoked") is True}
    finally:
        _UI_LOCK.release()


def manage(args):
    drop_root_for_cli()
    store = CredentialStore(settings_file.active().directory("secrets") / "ai")
    try:
        if args.action == "disconnect":
            transport = HttpxTransport()
            try:
                result = oauth.disconnect_store(store, transport.client, transfer_only=distribution.docker())
            finally:
                transport.close()
            print(interface_text.cli("chatgptTransfer.disconnected" if result["revoked"] else "chatgptTransfer.localDisconnect"))
            return 0
        oauth.set_lan_sharing(store, args.action == "share")
    except (CredentialError, InferenceError, OSError, TimeoutError):
        print(interface_text.cli("chatgptTransfer.shareFailed"), file=sys.stderr)
        return 1
    print(interface_text.cli("chatgptTransfer.shareOn" if args.action == "share" else "chatgptTransfer.shareOff"))
    return 0


def run(args=None):
    transport = HttpxTransport()
    try:
        if args is None:
            if len(sys.argv) in {3, 4} and sys.argv[1] == "--ui-action":
                _container_action(*sys.argv[2:])
            else:
                _receive(transport.client)
        else:
            send(transport.client, args.ssh_host, args.container, share_with_lan=args.share_with_lan)
            print(interface_text.cli("chatgptTransfer.saved"))
        return 0
    except (CredentialError, InferenceError, ValueError, OSError, TimeoutError) as exc:
        cause = getattr(exc, "code", "")
        if args is None and sys.argv[1:2] == ["--ui-action"] and cause == "nasPairExpired":
            _write(sys.stdout.buffer, {"error": cause})
            return 1
        key = cause if cause in {"destination", "alreadyConfigured", "expired", "permission_required"} else "failed"
        print(interface_text.cli("chatgptTransfer." + key), file=sys.stderr)
        return 1
    finally:
        transport.close()


if __name__ == "__main__":
    raise SystemExit(run())
