"""在显示层应用用户资料修订，采集行和站点身份继续保留原值。"""
from __future__ import annotations

import json
import re
from datetime import date
from urllib.parse import urlsplit
from uuid import uuid4

from . import company_profiles
from .minnano_av import PROFILE_COLUMNS
from .user_messages import UserValueError

KEY = "user_profile_corrections"
PERSON_FIELDS = frozenset((*PROFILE_COLUMNS, "tags"))
DATE_FIELDS = {"birth_date", "debut_date"}
MEASURES = {"height_cm", "bust_cm", "waist_cm", "hip_cm"}
YEARS = {"debut_year", "active_until"}
URL_FIELDS = {"blog_url", "site_url"}
LINK_KEY = re.compile(r"(?:link:\d+|entry:[\w-]+:\d+|user:[a-f0-9-]{36})")


def current(metadata):
    value = metadata.get(KEY) if isinstance(metadata, dict) else None
    return value if isinstance(value, dict) else {}


def field_values(kind, metadata, acquired):
    saved = current(metadata).get("fields", {})
    if kind in {"performer", "creator"}:
        base = {key: acquired[key] for key in PERSON_FIELDS if acquired and acquired.get(key)}
    elif kind in {"studio", "agency"}:
        base = {key: fact["value"] for key, fact in company_profiles.public_profile(metadata).items()}
    else:
        base = {}
    base.update(saved)
    return base


def apply_links(data, corrections):
    """调整公开链接的显示地址和名称，保留原本不可公开的来源记录。"""
    saved = corrections.get("links", {})
    editable = {}
    for field, keys in (
        ("links", lambda link: f'link:{link["link_id"]}'),
        ("entry_links", lambda link: f'entry:{link["site"]}:{link.get("ordinal") or 1}'),
    ):
        visible = []
        for link in data[field]:
            if not link.get("url"):
                visible.append(link)
                continue
            key = keys(link)
            value = saved.get(key) or {"label": link.get("label", ""), "url": link["url"]}
            editable[key] = value
            if value["url"]:
                visible.append({**link, **value, "hostname": urlsplit(value["url"]).hostname or ""})
        data[field] = visible
    for key, value in saved.items():
        if key.startswith("user:") and value["url"]:
            editable[key] = value
            data["links"].append({**value, "clickable": True, "link_kind": "external",
                                  "hostname": urlsplit(value["url"]).hostname or ""})
    return editable


def _bad(field):
    return UserValueError("errors.catalogMembership.profileDetailsInvalid", {"field": field})


def _url(value, field):
    if not value:
        return ""
    try:
        parsed = urlsplit(value)
        if (parsed.scheme in {"http", "https"} and parsed.hostname and not parsed.username
                and not parsed.password and not any(char.isspace() for char in value)
                and "\\" not in value):
            return value
    except ValueError:
        pass
    raise _bad(field)


def _field_value(field, value):
    if not isinstance(value, str) or len(value) > (2048 if field in URL_FIELDS else 500):
        raise _bad(field)
    value = value.strip()
    if field in URL_FIELDS:
        return _url(value, field)
    if field == "tags":
        return list(dict.fromkeys(tag.strip() for tag in re.split(r"[,，\n]", value) if tag.strip()))
    if not value:
        return None
    if field in DATE_FIELDS:
        try:
            if date.fromisoformat(value).isoformat() == value:
                return value
        except ValueError:
            pass
        raise _bad(field)
    if field in MEASURES | YEARS:
        bounds = (1, 300) if field in MEASURES else (1800, 2200)
        if not re.fullmatch(r"[0-9]{1,4}", value) or not bounds[0] <= int(value) <= bounds[1]:
            raise _bad(field)
        return int(value)
    return value


def update(connection, entity_id, kind, metadata, details):
    if details is None:
        return
    saved = current(metadata)
    if not isinstance(details, dict) or details.get("revision") != saved.get("revision", ""):
        raise UserValueError("errors.catalogMembership.profileChanged", status_code=409)
    fields, links = details.get("fields"), details.get("links")
    kinds = PERSON_FIELDS if kind in {"performer", "creator"} else (
        frozenset(company_profiles.FIELDS) if kind in {"studio", "agency"} else frozenset())
    if not isinstance(fields, dict) or fields.keys() - kinds or not isinstance(links, dict) or len(links) > 60:
        raise _bad("profile")
    new_fields = {**saved.get("fields", {}), **{key: _field_value(key, value) for key, value in fields.items()}}
    new_links = dict(saved.get("links", {}))
    for key, value in links.items():
        if not LINK_KEY.fullmatch(key) or not isinstance(value, dict):
            raise _bad("links")
        label, url = value.get("label"), value.get("url")
        if not isinstance(label, str) or len(label) > 100 or not isinstance(url, str) or len(url) > 2048:
            raise _bad("links")
        url = _url(url.strip(), "links")
        if key.startswith("user:") and not url:
            new_links.pop(key, None)
        else:
            new_links[key] = {"label": label.strip(), "url": url}
    updated = {"revision": uuid4().hex, "fields": new_fields, "links": new_links}
    connection.execute("UPDATE entity SET metadata_json=json_set(metadata_json, ?, json(?)) WHERE id=?",
                       (f"$.{KEY}", json.dumps(updated, ensure_ascii=False), entity_id))
