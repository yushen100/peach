"""AI 接入的配置校验与本机凭据存储。"""
from __future__ import annotations

import secrets

from . import ai_credentials
from .ai_endpoints import normalize_base
from .ai_inference import PROVIDERS, valid_key, valid_model
from .user_messages import UserValueError

CUSTOM_PROTOCOLS = ("openai", "anthropic")


def save_connection(store, body):
    name = provider_name(body)
    before = None if name == "custom" else store.revision(name)
    saved = connection_record(store, name)
    if body.get("remove") is True:
        if name == "custom":
            raise UserValueError("api.aiLibrary.invalid")
        store.clear(name)
        return
    model, key = connection_input(body)
    protocol, base = connection_target(name, body, saved, key)
    if not key and not (saved and ai_credentials.is_configured(saved.values)):
        raise UserValueError("api.aiLibrary.unconfigured")
    try:
        fields = ai_credentials.protected_fields(model, key) if key else {**saved.values, "model": model}
    except OSError:
        raise UserValueError("api.aiLibrary.auth") from None
    if base:
        fields["base_url"] = base
    if name not in PROVIDERS:
        label = body.get("label", saved.values.get("label", "") if saved else "")
        if (not isinstance(label, str) or not 1 <= len(label.strip()) <= 80
                or not label.strip().isprintable()):
            raise UserValueError("api.aiLibrary.customLabel")
        manual = body.get("manual_model", saved and saved.values.get("manual_model") == "true") is True
        fields.update(label=label.strip(), protocol=protocol, manual_model="true" if manual else "false")
        if name == "custom":
            name = "custom-" + secrets.token_hex(16)
    if not store.save_if_unchanged(name, fields, before):
        raise UserValueError("api.aiLibrary.changed", status_code=409)


def provider_name(body):
    name = body.get("provider")
    if not isinstance(name, str) or (name not in PROVIDERS and name != "custom" and not ai_credentials.is_custom(name)):
        raise UserValueError("api.aiLibrary.invalid")
    return name


def connection_record(store, provider):
    record = None if provider == "custom" else store.load(provider)
    if ai_credentials.is_custom(provider) and not record:
        raise UserValueError("api.aiLibrary.unconfigured")
    return record


def key_input(body):
    key = body.get("api_key", "")
    if not isinstance(key, str) or (key.strip() and not valid_key(key.strip())):
        raise UserValueError("api.aiLibrary.invalid")
    return key.strip()


def connection_input(body):
    model = body.get("model")
    if not isinstance(model, str) or not valid_model(model):
        raise UserValueError("api.aiLibrary.invalid")
    return model, key_input(body)


def connection_target(provider, body, saved, key):
    values = saved.values if saved else {}
    previous = values.get("base_url", "")
    external = provider not in PROVIDERS
    prior_protocol = values.get("protocol")
    protocol = body.get("protocol", prior_protocol) if external else provider
    if external and protocol not in CUSTOM_PROTOCOLS:
        raise UserValueError("api.aiLibrary.invalid")
    raw = body.get("base_url", previous)
    port = body.get("port", "")
    if not isinstance(raw, str) or not isinstance(port, str):
        raise UserValueError("api.aiLibrary.endpoint")
    default = "" if external else PROVIDERS[provider].base_url
    try:
        base = normalize_base(raw.strip() or default, port.strip())
    except ValueError:
        raise UserValueError("api.aiLibrary.endpoint") from None
    base = "" if base == default else base
    if saved and (base != previous or (external and protocol != prior_protocol)) and not key:
        raise UserValueError("api.aiLibrary.endpointKey")
    return protocol, base
