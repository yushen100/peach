<!-- translated-from: docs/zh-CN/adr/0122-seed-performer-names-and-gallery-preparation.md sha256:9af128798339 -->

# ADR-0122: Seed Chinese names and avatar gallery preparation

**English** · [简体中文](../zh-CN/adr/0122-seed-performer-names-and-gallery-preparation.md)

- Status: Accepted
- Date: 2026-10-24
- Revises: [ADR-0075](0075-seed-pack-refreshes-its-own-rows-and-lands-after-scans.md) (the scope of seed consumption)
- Revises: [ADR-0052](0052-entity-results-land-when-evidence-is-sufficient.md) (preconditions for automatically changing canonical names)

## Context

The installer includes maintained Chinese person names and the ability to read Gfriends. Ordinary scans need to consume these capabilities fully, without depending on the maintainer running local scripts or opening the change-avatar window. Both person names and avatars must protect the user's choices and be able to tell missing external data apart from a failure to gather evidence in this run.

## Decision

Seed import takes the union of hits on person identity anchors, canonical names, aliases, and site IDs, and imports only when there's a unique hit. The seed canonical name is adopted when it's in Chinese characters, the current canonical name is a registered alias in the seed with confidence of at least 0.9, and the target name isn't taken by another person. Unregistered custom names, manual choices, source conflicts, and duplicate entities stay as they are; entities aren't merged, and transliterations of kana names aren't guessed.

Automatic name updates use the existing unified name and video byline sync implementation, saving the original name, the original name preference, the source, and the time, and keeping the original name as an alias. The seed follow-up first computes the rename plan on an in-memory copy; only when there are renames does it save the whole ledger through the existing SQLite backup entry point, and then run the write transaction. If the backup fails, the task fails. `revert_auto_landing.py` restores, by seed source and batch, the name snapshots and video bylines still owned by that batch; later manual choices aren't withdrawn. When the original name is taken by another entity, the withdrawal transaction fails. Revisions to the name rules go into the seed follow-up key, so installs that already imported the same version's data can also consume the name rules.

The automatic avatar task and the change-avatar API share an index refresher within the app instance, reusing the unified collection egress, atomic caching, and failure backoff. The automatic task waits for the index to be ready before looking for images; the window reads the refresh state and updates candidates in the current popover, and stops polling when the refresh finishes or fails. With no index and a failed download, evidence gathering isn't recorded as complete; an existing index can be used as an offline fallback. The gallery content digest goes into the person avatar task fingerprint, so changes in index content can dispatch unresolved people again. When the index expires, at least one person who still needs an image is dispatched to prepare the index; freshness refreshes with identical content don't redispatch the whole batch.

Official person avatars after metadata import use a bounded transfer budget in a separate stage, reusing proxy settings, source cooldown, and the shared request interval. When the budget runs out or a source pauses, the stage stops, keeping installed images and retryable issues.

## Verification

Temporary ledgers, fixed source responses, and an image cache cover seed matching, canonical name and byline sync, manual protection, conflicts, backups, idempotency, and withdrawal. Index tests cover first-time preparation, failure backoff, redispatch on content change, and no settlement on failure without an index; window tests cover updating the current popover and stopping polling. No new dependencies or database structure changes are needed.
