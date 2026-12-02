<!-- translated-from: docs/zh-CN/adr/0005-canonical-entities-and-compatibility-projection.md sha256:2aa2fbeb202c -->

# ADR-0005: Canonical entities and compatibility projection

**English** · [简体中文](../zh-CN/adr/0005-canonical-entities-and-compatibility-projection.md)

- Status: Accepted
- Date: 2026-08-14
- Notes: The real migration has been applied

## Context

The existing ledger flattens performers into `演员:` tags, studio and creator are only text columns on the asset, and Stash scenes also lack stable entity-level external references. As a result, renames, aliases, delete sync, multi-source merging, and future profile isolation all depend on guessing from strings.

## Decision

- `entity` represents the canonical identity of a performer, studio, tag, creator, or series.
- `entity_alias` stores aliases with a clear source; `entity_external_ref` stores stable `(source, external_id)` references.
- `asset_entity` represents typed relationships between assets and entities, and keeps source/confidence/provenance.
- `0002` backfills relationships from the existing `演员:` tags, ordinary tags, and studio and creator text.
- The Stash importer writes both the canonical relation and the existing flat fields; the old web app keeps reading the compatibility projection until the query layer has been switched over.
- Migrations run only when executed explicitly with `peach migrate apply`; the real database is not changed automatically when the service starts.

## Rejected alternatives

- Keeping performers permanently encoded as prefixed tags.
- Deleting the asset text columns and `asset_tag` all at once, forcing the web app and all scripts to be rewritten at the same time.
- Using names as stable cross-source IDs.

## Impact

In the short term there is double writing and compatibility data; in the long term, query surfaces can be switched to canonical entities one at a time, and the old projection is deleted after verifying there are no regressions. Before `0002` is applied to the real ledger, a new backup must be created and accepted separately.
