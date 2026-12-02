<!-- translated-from: docs/zh-CN/adr/0106-seed-correction-history-and-explicit-withdrawals.md sha256:2bd3317b9ec6 -->

# ADR-0106: The seed keeps a correction history and precisely withdraws its own incorrect assertions

**English** · [简体中文](../zh-CN/adr/0106-seed-correction-history-and-explicit-withdrawals.md)

- Status: Accepted
- Date: 2026-10-17
- Revises: [ADR-0075](0075-seed-pack-refreshes-its-own-rows-and-lands-after-scans.md) (set corrections and version criteria)
- Revised by: [ADR-0111](0111-private-context-and-seed-exports-stay-outside-git.md) (seed distribution location)
- Relations: The fact distribution boundary of ADR-0073 still holds; source ownership and whole-batch withdrawal from ADR-0052; the post-scan settlement follow-up from ADR-0040
- Distribution location: [ADR-0117](0117-public-entity-seed-distribution.md)

## Context

The user asked to solve locally the problem that the seed may carry errors; metadata uploads aren't being implemented for now. The repository seed stopped at `2026-09-26.1`, and later corrections on this computer didn't flow into that file automatically. The seed has no avatars, video covers, or framing results. Code rules ship with each version, while text metadata has to be exported explicitly.

Publishing only updated text metadata isn't enough to fix receivers: aliases, source IDs, and links are sets that only grow, so errors that were once imported persist. Metadata corrections under the same source timestamp also can't be judged by `fetched_at` alone. Task history can be cleaned up, so it can't serve as a long-term correction record.

## Decision

### Explicit withdrawal

Seed v2 carries a cumulative withdrawal list. Each item has a stable identifier, a correction reason, an entity identity anchor, a field, and the exact old value; withdrawal records come from reviewable correction evidence and can't be generated automatically from what's absent in the pack. Each version inherits existing withdrawals, so corrections still apply when intermediate versions are skipped.

Import only withdraws old assertions that are still owned by `auto:seed` and match exactly. Assertions owned by the user's manual review, local scraping, or other sources are kept. When an identity matches several entities, ownership doesn't match, or it conflicts with local facts, review details are recorded; canonical names aren't changed, identities aren't merged, and entities aren't deleted automatically. Exact withdrawal runs before positive additions, and the same import may replace an incorrect source ID with a reviewed ID.

### Validation and atomicity

Before import, the format, field types, identity anchors, conflicts between positive and negative assertions in the pack, and the content checksum are validated. An invalid pack is refused entirely; a runtime exception also has to roll back this run's fact and history writes. Passing validation means the pack is acceptable in structure and assertion relations; it doesn't prove that every source fact is correct. LLM output, guesses, and unresolved conflicts are still candidates.

### Import history

`seed_pack_history` separately records the version, a monotonically increasing revision number, the content SHA-256, the cumulative withdrawal list, and the import time, and isn't cleaned up with task history. Changing the content of the same version, going back in revision number, and dropping accepted withdrawal records are all refused. The same pack can run repeatedly to fill in metadata for newly added local entities. After upgrading to v2, replaying old packs is refused.

The follow-up's idempotency key is bound to the pack content, so a content change under the same version name isn't silently skipped because of a past successful task. Metadata owned by the seed can be corrected by accepted revisions, without depending on a change in fetch time.

### Distribution and permissions

Seed updates go through read-only export and difference review, and are kept outside the repository (ADR-0111). Source links, IDs, and text metadata can go into the pack; images and real media are out of scope. Export doesn't write the real ledger. The new migration only creates the seed import history table, and applying it in a real environment still follows the project's migration authorization, backup, and verification process.

Metadata about domestic individual adult content creators only goes into the seed when the public identity basis can be checked and the correspondence between stage name and account or platform profile is clear. When there's only a local Stash import, a file name, a repost name, or an unreviewed alias relation, it isn't distributed; source confidence scores can't replace the identity basis. Release review keeps checkable sources and correspondences, and entries without an obtained basis stay on the local computer. The v2 export filters out Stash-sourced aliases and IDs, and entities with no other distributable facts don't go into the pack. Stopping inclusion doesn't prove an old assertion was wrong, and isn't a reason to delete local metadata or generate withdrawals.

## Verification

A temporary ledger covers exact withdrawal, protection of manual metadata on the receiver, adding corrected IDs, metadata correction with the same fetch time, repeated and version-skipping imports, old pack replay, missing historical withdrawals, refusing damaged packs, and runtime rollback. The specific withdrawals of real metadata have their own review artifacts; these mechanism tests can't replace fact verification.
