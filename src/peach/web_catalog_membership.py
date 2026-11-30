"""从名册新建档案，为馆藏视频一次保存已确认的归属。"""
from __future__ import annotations

import hashlib
import json
from datetime import datetime, timezone
from uuid import uuid4

from . import entity_profile_corrections, tag_management
from .catalog_rules import current_tags
from .catalog_vocabulary import is_performer_marker
from .entities import USER_ALIAS_SOURCE, normalize_entity_name, prefer_entity_name
from .item_edit import ENTITY_FIELDS, apply_item_edit, resolve_or_create
from .migrations import sqlite_backup
from .profiles import DEFAULT_PROFILE_ID
from .user_messages import UserValueError
from .web_catalog import VISIBLE_CATALOG_ASSET, q_items, write_item_tag
from .web_folders import folder_filter

KINDS = {"performer", "studio", "series", "tag"}
PROFILE_KINDS = KINDS | {"agency"}


def q_catalog_assignment_videos(contract, args):
    """只在添加视频的搜索结果里展示文件在账本中的路径。"""
    query = str(args.get("q", "")).strip()
    if not query:
        return {"items": [], "has_more": False}
    filters = {"q": query, "limit": min(60, int(args.get("limit", 20))),
               "offset": args.get("offset", 0), "count": "0"}
    return q_items(contract, filters, assignment=True)


def _kind(body, kinds=KINDS):
    kind = body.get("kind")
    if not isinstance(kind, str) or kind not in kinds:
        raise UserValueError("errors.catalogMembership.selectionInvalid")
    return kind


def _ids(body, field):
    ids = body.get(field, [])
    if not isinstance(ids, list) or len(ids) > 2000 or any(type(value) is not int or value <= 0 for value in ids):
        raise UserValueError("errors.catalogMembership.selectionInvalid")
    return sorted(set(ids))


def _folder_scope(contract, body):
    folder = body.get("folder")
    if folder is None:
        return [], []
    if not isinstance(folder, str) or not folder or type(body.get("recursive", True)) is not bool:
        raise UserValueError("errors.catalogMembership.selectionInvalid")
    scope, params = folder_filter(contract, {"folder": folder, "folder_recursive": "1" if body.get("recursive", True) else "0"})
    if scope == ["0"]:
        raise UserValueError("errors.mediaFolders.folderMissing")
    return scope, params


def _create(connection, kind, body):
    name = body.get("name")
    if not isinstance(name, str) or any(ord(char) < 32 for char in name):
        raise UserValueError("errors.itemEdit.entityNameInvalid")
    name = name.strip()
    if kind == "tag":
        tags = current_tags([name])
        if not name or len(name) > 80 or is_performer_marker(name) or not tags or not tags[0]:
            raise UserValueError("errors.tagManagement.nameInvalid")
        name = tags[0]
    entity_id, canonical, created = resolve_or_create(
        connection, kind, None, name, now=datetime.now(timezone.utc).isoformat())
    if created:
        aliases, description = _profile_fields(body)
        _write_profile_fields(connection, entity_id, kind, canonical, aliases, description)
    return {"ok": True, "id": entity_id, "name": canonical, "created": created}


def _profile_fields(body, alias_limit=20):
    aliases = body.get("aliases", [])
    description = body.get("description", "")
    if (not isinstance(aliases, list) or len(aliases) > alias_limit or
            any(not isinstance(alias, str) or len(alias) > 200 or any(ord(char) < 32 for char in alias)
                for alias in aliases)):
        raise UserValueError("errors.catalogMembership.aliasesInvalid")
    if not isinstance(description, str) or len(description) > 2000:
        raise UserValueError("errors.catalogMembership.descriptionInvalid")
    return aliases, description.strip()


def _write_profile_fields(connection, entity_id, kind, canonical, aliases, description):
    used = {normalize_entity_name(canonical), ""}
    for alias in aliases:
        alias = alias.strip()
        key = normalize_entity_name(alias)
        if key in used:
            continue
        if connection.execute("SELECT 1 FROM entity WHERE kind=? AND normalized_name=?", (kind, key)).fetchone():
            raise UserValueError("errors.catalogMembership.aliasTaken", {"alias": alias})
        if not connection.execute(
                "SELECT 1 FROM entity_alias WHERE entity_id=? AND normalized_alias=?", (entity_id, key)).fetchone():
            connection.execute(
                "INSERT INTO entity_alias(entity_id,alias,normalized_alias,source,confidence) VALUES(?,?,?,?,1.0)",
                (entity_id, alias, key, USER_ALIAS_SOURCE))
        else:
            connection.execute(
                "UPDATE entity_alias SET alias=? WHERE entity_id=? AND normalized_alias=? AND source=? AND alias<>?",
                (alias, entity_id, key, USER_ALIAS_SOURCE, alias))
        used.add(key)
    if description:
        connection.execute(
            "UPDATE entity SET metadata_json=json_set(metadata_json,'$.user_profile_description',?) WHERE id=?",
            (description, entity_id))


def _edit_profile(contract, connection, kind, body):
    entity_id = body.get("id")
    chosen = body.get("name")
    if type(entity_id) is not int or not isinstance(chosen, str) or not chosen.strip() or len(chosen) > 200:
        raise UserValueError("errors.itemEdit.entityNameInvalid")
    chosen = chosen.strip()
    row = connection.execute(
        "SELECT canonical_name,metadata_json FROM entity WHERE id=? AND kind=?", (entity_id, kind)).fetchone()
    if row is None:
        raise UserValueError("errors.itemEdit.entityMissing")
    name = row[0]
    metadata = json.loads(row[1] or "{}")
    old_description = metadata.get("user_profile_description", "") if isinstance(metadata, dict) else ""
    own_aliases = {key: alias for key, alias in connection.execute(
        "SELECT normalized_alias,alias FROM entity_alias WHERE entity_id=? AND source=?", (entity_id, USER_ALIAS_SOURCE))}
    expected = body.get("expected")
    if not isinstance(expected, dict):
        raise UserValueError("errors.catalogMembership.profileChanged", status_code=409)
    if (expected.get("name") != name or expected.get("aliases") != sorted(own_aliases.values()) or
            expected.get("description") != old_description):
        raise UserValueError("errors.catalogMembership.profileChanged", status_code=409)

    aliases, description = _profile_fields(body, alias_limit=max(20, len(own_aliases)))
    name_changed = chosen != name
    if name_changed:
        stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
        backup = contract.db_path.with_name(f"ledger.pre-profile-name-{stamp}-{uuid4().hex[:8]}.db")
        sqlite_backup(contract.db_path, backup)
    if name_changed and kind == "tag":
        request = {"operation": "rename", "ids": [entity_id], "name": chosen}
        plan = tag_management.preview(connection, request)
        tag_management.apply_plan(connection, {**request, "token": plan["token"]})
        name = plan["name"]

    _write_profile_fields(connection, entity_id, kind, name, aliases, description)
    if name_changed and kind != "tag":
        try:
            name = prefer_entity_name(connection, entity_id, chosen)["canonical_name"]
        except ValueError as error:
            raise UserValueError("errors.catalogMembership.profileNameUnavailable") from error
    remaining = {normalize_entity_name(alias) for alias in aliases}
    for key in own_aliases.keys() - remaining:
        connection.execute(
            "DELETE FROM entity_alias WHERE entity_id=? AND normalized_alias=? AND source=?",
            (entity_id, key, USER_ALIAS_SOURCE))
    if not description and old_description:
        connection.execute(
            "UPDATE entity SET metadata_json=json_remove(metadata_json,'$.user_profile_description') WHERE id=?",
            (entity_id,))
    entity_profile_corrections.update(connection, entity_id, kind, metadata, body.get("details"))
    return {"ok": True, "id": entity_id, "name": name}


def _plan(connection, kind, body, scope, params):
    entity_ids = _ids(body, "entity_ids")
    asset_ids = _ids(body, "asset_ids")
    if not entity_ids or (kind in ENTITY_FIELDS and len(entity_ids) != 1) or not (asset_ids or scope):
        raise UserValueError("errors.catalogMembership.selectionInvalid")
    entities = dict(connection.execute(
        "SELECT id,canonical_name FROM entity WHERE kind=? AND id IN (SELECT value FROM json_each(?)) ORDER BY id",
        (kind, json.dumps(entity_ids))))
    if len(entities) != len(entity_ids):
        raise UserValueError("errors.itemEdit.entityMissing")
    asset_match = "a.id IN (SELECT value FROM json_each(?))"
    if scope:
        asset_match += " OR " + scope[0]
    rows = list(connection.execute(
        "SELECT a.id,a.mutation_revision,a.studio,a.series FROM asset a "
        f"WHERE {VISIBLE_CATALOG_ASSET} AND a.location<>'online' AND ({asset_match}) ORDER BY a.id",
        (json.dumps(asset_ids), *params)))
    revisions = {row[0]: row[1] for row in rows}
    if not set(asset_ids).issubset(revisions):
        raise UserValueError("errors.catalogMembership.videoMissing")

    linked = set()
    if rows:
        hidden_tag = (
            f"AND NOT EXISTS (SELECT 1 FROM asset_tag_preference p WHERE p.profile_id='{DEFAULT_PROFILE_ID}' "
            "AND p.asset_id=ae.asset_id AND p.normalized_tag=e.normalized_name AND p.hidden=1)"
            if kind == "tag" else "")
        linked = {tuple(row) for row in connection.execute(
            "SELECT ae.asset_id,ae.entity_id FROM asset_entity ae JOIN entity e ON e.id=ae.entity_id "
            "WHERE ae.role=? AND ae.asset_id IN (SELECT value FROM json_each(?)) "
            f"AND (? OR ae.entity_id IN (SELECT value FROM json_each(?))) {hidden_tag}",
            (kind, json.dumps(list(revisions)), kind in ENTITY_FIELDS, json.dumps(entity_ids)))}
    changes = {}
    conflicts = 0
    if kind in ENTITY_FIELDS:
        entity_id, name = next(iter(entities.items()))
        names = {normalize_entity_name(name)}
        names.update(row[0] for row in connection.execute("SELECT normalized_alias FROM entity_alias WHERE entity_id=?", (entity_id,)))
        competing = {asset_id for asset_id, linked_id in linked if linked_id != entity_id}
        for asset_id, _, studio, series in rows:
            current = studio if kind == "studio" else series
            if asset_id in competing or (current and normalize_entity_name(current) not in names):
                conflicts += 1
            elif (asset_id, entity_id) not in linked or not current:
                changes[asset_id] = [entity_id]
    else:
        for asset_id in revisions:
            missing = [entity_id for entity_id in entity_ids if (asset_id, entity_id) not in linked]
            if missing:
                changes[asset_id] = missing
    fingerprint = json.dumps((kind, entities, revisions, changes, conflicts)).encode()
    return {
        "token": hashlib.sha256(fingerprint).hexdigest(),
        "total": len(rows), "changed": len(changes), "conflicts": conflicts,
        "unchanged": len(rows) - len(changes) - conflicts,
    }, changes, entities


def w_catalog_membership_preview(contract, body):
    kind = _kind(body)
    scope, params = _folder_scope(contract, body)
    with contract.read_connection() as connection:
        plan, _, _ = _plan(connection, kind, body, scope, params)
    return plan


def w_catalog_membership(contract, body):
    operation = body.get("operation")
    if operation == "create":
        kind = _kind(body, PROFILE_KINDS)
        with contract.write_transaction() as connection:
            connection.execute("BEGIN IMMEDIATE")
            return _create(connection, kind, body)
    if operation == "edit-profile":
        kind = _kind(body, PROFILE_KINDS | {"creator"})
        with contract.write_transaction() as connection:
            connection.execute("BEGIN IMMEDIATE")
            result = _edit_profile(contract, connection, kind, body)
        contract.cache_bust()
        return result
    if operation != "add":
        raise UserValueError("errors.catalogMembership.selectionInvalid")
    kind = _kind(body)
    scope, params = _folder_scope(contract, body)
    with contract.write_transaction() as connection:
        connection.execute("BEGIN IMMEDIATE")
        plan, changes, entities = _plan(connection, kind, body, scope, params)
        if body.get("token") != plan["token"]:
            raise UserValueError("errors.catalogMembership.planChanged", status_code=409)
        for asset_id, entity_ids in changes.items():
            if kind in ENTITY_FIELDS:
                edit = {"fields": {kind: {"id": entity_ids[0]}}}
            elif kind == "performer":
                edit = {"performers": {"add": [{"id": entity_id} for entity_id in entity_ids]}}
            else:
                edit = {"tags": {"add": [entities[entity_id] for entity_id in entity_ids]}}
            apply_item_edit(connection, asset_id, edit, write_tag=write_item_tag)
    contract.cache_bust()
    return {"ok": True, **plan}
