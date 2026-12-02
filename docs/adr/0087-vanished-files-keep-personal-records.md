<!-- translated-from: docs/zh-CN/adr/0087-vanished-files-keep-personal-records.md sha256:ff7d976c4d4d -->

# ADR-0087: Files that vanish from disk are marked "Gone"; personal records stay and attach to the new version

**English** · [简体中文](../zh-CN/adr/0087-vanished-files-keep-personal-records.md)

- Status: Accepted
- Date: 2026-10-01
- Revises: [ADR-0080](0080-resource-sync-owns-empty-folders-and-purges-vanished-rows.md) (decisions 2 and 5 are superseded; decisions 1, 3, and 4 remain in effect)
- Related: ADR-0052, ADR-0080

## Context

Six tables record the user's own behavior: `asset_preference` (0006, likes and ratings), `watch_queue` (0003, watch later),
`playlist_item` (0017), `asset_quality_goal` (0011, find a better version), `activity_event` (0024, watch
history and the `position_seconds` of climaxes), and `asset_tag_preference` (0024). All of them are
`ON DELETE CASCADE` on `asset`. ADR-0080 had resource sync run `purge_assets` directly on files that vanished from disk, and "Sync deletions" on the detail page
moved rows to the trash, which cascades the same way when emptied; these records were permanently deleted along with the rows, and the user couldn't see what was deleted.

A file vanishing from a cloud drive usually doesn't mean the video is unwanted: switching to an HD version, reorganizing folders, and 115 cleanups all make old paths vanish while the video stays in the collection.
"Find a better version" is the most typical case: when a better version actually replaced it, the old version's likes, rating, watch history, and the goal itself were all deleted together, and the new file
started from zero.

SakuraMedia's principle is "records matter more than files": moments are `SET NULL` on media with a snapshot of the code, so deleting media doesn't delete records. On
2026-10-01 the user decided to adopt this principle, superseding the 2026-09-27 "anything deleted by cloud drive sync should just be deleted".

## Decision

**1. Vanished rows with personal records aren't deleted; they're marked `asset.disposal='vanished'`.** When resource sync executes, library rows whose files are no longer on disk
are split into two tiers by whether they have personal records. A personal record means a row in any of the six tables above, or the `asset` row's own `rating` is not null,
`o_count` / `play_count` is greater than 0, or `last_played` is not null:

| | Resource sync execution | "Sync deletions" on the detail page |
| --- | --- | --- |
| With personal records | Mark `vanished` | Mark `vanished` |
| Without personal records | Delete permanently (ADR-0080) | Move to trash |

`vanished` rows count as not in the library for lists, search, stats, recommendations, and feed landing; the snapshot image on the row is kept so the orphaned records list can identify the video.
The 8-second undo on the detail page works for both tiers. The check report gives separate counts for the two tiers, and the confirmation dialog states which tier can't be undone.

**2. Records reattach when a new file is registered.** When a scan registers a new file, it checks in order (at the moment a row is marked `vanished`, it also looks for another version already in the library using conditions 2 and 3,
and reattaches on the spot if there's a unique hit, to handle a new version being imported before the old file vanishes):

1. The same `(location, path)` has a `vanished` row: the file is back, so `disposal` is cleared and no new row is created.
2. The code after `normalise_code_key` matches a `vanished` row: if there's only one new file with the same code, the records move; if there are several, the one with the closest duration is chosen,
   and if they can't be told apart, it's left for a person to choose in the orphaned records list.
3. Creator videos without a code are matched by "creator + file name stem + duration", with the same rules as above.

Moving repoints the rows in five tables to the new row; when the new row already has a record with the same key, the new row wins. `asset_quality_goal` moves to the new row and is closed as
"replaced" (`replaced_at`), rather than becoming a goal to find for the new row. The four columns on the `asset` row merge into the new row: `rating` takes the old value only if the new row's
is empty, `o_count` and `play_count` are added, and `last_played` takes the later one. After moving, the old row is deleted. Each move records a
batch per ADR-0052 (`record_rehome`, source `auto:vanished-reattach`, or `user:reattach` for manual reattachment), storing a snapshot of the old row,
the rows moved in each table, and the original values of the new row's four columns; withdrawing the whole batch (`scripts/revert_auto_landing.py`) rebuilds the old row from the snapshot and points everything back.

**3. The Library tools page gets an orphaned records list.** It lists all `vanished` rows with their records; each can be attached manually to a file, or deleted
completely; complete deletion goes through `purge_assets`, and the confirmation dialog states it can't be undone.

**4. The trash works as before.** Rows with `disposal='trash'` were discarded by the user on purpose, and emptying the trash deletes them permanently along with their records; for rows in the trash
whose files have vanished, resource sync deletes them permanently per ADR-0080.

## Rationale

- Personal records belong to the video, and a file is just one version of the video; the code is the only key that's stable across versions.
- Not deleting rows means the six tables don't need rebuilding: the primary keys of the first four include `asset_id`, and in the last two `asset_id` is `NOT NULL`, so changing them to
  `SET NULL` would require rebuilding the tables.
- Rows without personal records serve no purpose if kept, so they're deleted as before, and resource sync behaves the same for most rows.

## Rejected alternatives

- **Change the six tables to `ON DELETE SET NULL`.** This requires rebuilding six tables; once records are detached from `asset`, they lose the code and title and can't be reattached.
- **Keep ADR-0080: delete as soon as it vanishes.** The cost is losing records every time a version is switched.
- **Move vanished rows to the trash.** The trash means "the user doesn't want this", and emptying it loses them.
- **Reattach by file fingerprint.** A vanished file can't be read, so its fingerprint can't be computed.

## Consequences

- `idx_asset_disposal_id` is a partial index `WHERE disposal IS NOT NULL`, so `vanished` rows enter the index.
  19 modules in `src/peach` reference `disposal`, and every query that decides "in the library" with `disposal IS NULL OR disposal<>'trash'` must
  exclude `vanished`; each one is checked during implementation, with tests added to ensure "`vanished` rows don't appear in lists, search, or stats".
- Resource sync execution becomes undoable for rows with personal records, and remains irreversible for the rest.
- `vanished` rows can't be moved into or out of the trash, and the API returns 400; playlists still list them, marked "Gone" and not playable.
- When a reattachment batch is withdrawn, the new row's four columns are restored to their values before reattachment, so play counts added after reattachment are overwritten.
- Migration 0041 adds `asset_quality_goal.replaced_at` and `record_rehome`.
