<!-- translated-from: docs/zh-CN/adr/0088-entity-merge-leaves-a-redirect.md sha256:c642a45c43eb -->

# ADR-0088: Entity merges leave a tombstone, and old ids redirect through it to the current entry

**English** · [简体中文](../zh-CN/adr/0088-entity-merge-leaves-a-redirect.md)

- Status: Accepted
- Date: 2026-10-01
- Related: ADR-0005, ADR-0052, ADR-0064, ADR-0067

## Context

`entities.merge_entity` moves the source's videos, aliases, and references to the target, then deletes the source. Outside the ledger there are also things recorded by entity
id: avatar files `<kind>-<id>.img`, the `entity_id` column in review CSVs, and `/entity-image?id=` in pages and bookmarks.
Once the source is deleted, these old ids resolve to nothing, and orphaned avatars are the symptom. Inside the ledger, three places were also missed during the move:
`follow_source.entity_id`, `feed_source.entity_id`, and `feed_discovery_entity`.

SakuraMedia leaves a `merged_into` pointer on the absorbed entity, so the old id can still find the new entity.

## Decision

**1. Tombstones go in a side table `entity_redirect(old_id, target_id, source, merged_at)` (migration 0040).** `entity`
holds only live entities: absorbed rows don't stay in `entity`, so that `UNIQUE(kind, normalized_name)` and `upsert_asset_entity`, which matches by canonical name,
don't attach the next scraped video with the same name back to a dead entity, and dozens of `FROM entity` queries don't need an extra
condition.

**2. `merge_entity` still deletes the row, and tombstones are flattened on write.** Before deleting the source, tombstones pointing to the source are repointed to the target,
then `source → target` is written, so resolution only looks up one hop. A merge also moves entity references from follows, subscriptions, and feed discovery; merging into itself or into
a target that doesn't exist is refused outright.

**3. Resolution checks live entities first, then tombstones** (`entities.resolve_entity_id`). `entity.id` has no AUTOINCREMENT,
so the largest deleted id can be issued to a new entity; when a new entity takes a tombstone's id, a trigger deletes that tombstone; when a target entity is deleted, a trigger deletes
the tombstones pointing to it. Connections from the service and scripts don't enable foreign keys, so both of these can only be left to triggers. Migrations that rebuild the `entity` table must add
these two triggers back exactly as they are.

**4. Entry points that come in with an old id redirect to the current entry.** `/entity-image` returns 307 to the same address with only the id changed; changing avatars,
avatar candidates, feed follow and discovery filters, and canonical names for review candidates all resolve to the target through tombstones. Entity pages are routed by name, and the old name is already an alias
of the target, so no redirect is needed.

**5. The trail in point 4 of ADR-0064 gains a tombstone row.** Automatic merges still write aliases with `merge:auto:performer-alias@<task row id>`,
and also write a tombstone whose `source` records the same source.

## Rationale

- A tombstone isn't a restoration: the statement in ADR-0052's "open questions" that merges are irreversible still holds, but external references to old ids no longer break.
- The side table keeps the invariant "`entity` holds only live entities" true, so code outside merging doesn't need to know tombstones exist.

## Rejected alternatives

- **Add a `merged_into` column to `entity` and keep the absorbed rows.** The unique name constraint and name matching would attach videos back to dead entities,
  and every query that lists entities would have to filter out tombstones.
- **Follow the chain hop by hop at resolution time.** Flattening on write is simpler and can't produce cycles.

## Consequences

- For merges completed before the migration, whether to backfill tombstones has to be judged from sources and review artifacts; real writes are carried out with separate authorization under `peach-ledger-write`.
- Relinking orphaned avatars looks up tombstones in reverse.
- The `code_creators` category of `review_decision.item_key` and the `entity_id` column of most review CSVs aren't mapped through tombstones yet.
