<!-- translated-from: docs/zh-CN/adr/0090-want-list.md sha256:e606d1c2a1e1 -->

# ADR-0090: The "Wanted" list is its own table and is reconciled by code on import

**English** · [简体中文](../zh-CN/adr/0090-want-list.md)

- Status: Accepted
- Date: 2026-10-01
- Related: ADR-0040, ADR-0052, ADR-0083, ADR-0089

## Context

"Following an actress" only expresses wanting to keep track of her videos; "I want this one" is a different intent (SakuraMedia keeps the two apart). Wanted items
come in three shapes: feed code shells, follow entries, and out-of-library codes the user types in, none of which are in the library yet. The primary key of `asset_quality_goal` for "Find a better version"
includes `asset_id`, so it can only attach to videos already imported and can't hold these three.

## Decision

**1. `want_item` is its own table** (migration 0042). `code` stores the spelling at registration, and `code_key` stores
the result of `normalise_code_key`; the code key and follow entries each have a partial unique index; rows snapshot the title, cover, release date, label, and
actresses. Codes already in the library are refused. Want and block are mutually exclusive: ignoring removes the want, and clicking Want lifts the ignore.

**2. There are only three states, Searching, On hold, and Imported, and Unreleased is computed from the release date.** New releases within 90 days of release always count as Searching, and failed lookups
aren't counted either; for older videos, after 3 lookups with no result they're marked "On hold" and can be searched again manually; a missing release date counts as an older video. Lookup results are recorded by the download module through
`wants.record_search`.

**3. Import reconciles by code automatically and lands directly under ADR-0052.** When the code of a new file registered by a full scan or by `scan.ingest_path` matches,
it's marked Imported, and follow entries are also reconciled when saved to the ledger; the source is `auto:want-acquired` and the batch `auto:want-acquired@<time>`,
and `revert_auto_landing.py` can withdraw a whole batch back to Searching. `acquired_asset_id` has no foreign key: scan connections don't enable foreign key constraints.

**4. The list is the "Wanted" tab on the Subscriptions page** (`/follow-manage?tab=wants`). Both sources of wants, feeds and follows, are managed on
this page; the legacy shell route table is frozen, so no separate page is added. On adding, a metadata task saves a local copy of the cover.

## Rationale

- The three sources share one table keyed by code, so downloading, reconciliation, and reminders all go only by code.
- Unreleased is derived from time; storing it as a state would mean someone has to change it on schedule.

## Consequences

- Files whose code can't be parsed from the file name, or whose code is only written to `asset.code` after metadata is filled in, don't match on import, and the entry has to be removed manually.
- Wants are recorded globally, not per profile.
- Undoing "Ignore" only restores the ignored state, not the want that was removed.
- Bookmark reminders and importing external lists aren't done; see ADR-0092 for why.
