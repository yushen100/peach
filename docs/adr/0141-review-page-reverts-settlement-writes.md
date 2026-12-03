<!-- translated-from: docs/zh-CN/adr/0141-review-page-reverts-settlement-writes.md sha256:27a4d693eac6 -->

# ADR-0141: The review page lists and reverts automatic writes from verification settlement item by item

**English** · [简体中文](../zh-CN/adr/0141-review-page-reverts-settlement-writes.md)

- Status: Accepted
- Date: 2026-11-04
- Relations: Supplements the revert entry point of [ADR-0139](0139-verification-differences-settle-by-rule.md); keeps "can be rolled back as a batch by source and batch" from [ADR-0052](0052-entity-results-land-when-evidence-is-sufficient.md) and the ledger backup from [ADR-0138](0138-user-triggered-ledger-backup-and-restore.md)

## Context

ADR-0139 lets verification differences land automatically by deterministic criteria, with `scripts/revert_auto_landing.py --source <rule name> [--batch …]` as the revert entry point. After the upgrade settled the existing items once, the real ledger on 2026-11-04 got 829 tag union rows and 100 official overwrite rows. To revert, the user had to open a terminal, understand the rule names and batch IDs, and remember to add `--apply --backup`; an ordinary user of a single-person self-hosted app shouldn't have to open a terminal for this.

What a person needs to judge is "which video was written as what". Rule names and batch IDs are the basis for a revert, not the thing being judged: the 100 overwrite rows from that day were spread over 20 batches, because the overwrite batch ID took the write time of each small transaction (`rule@<now>`), and one settlement spanned two minutes.

## Decision

**1. There is only one copy of the revert logic.** The planning and execution in the script move into `peach.auto_landing_revert`: `plan` is read-only, `apply` writes the ledger inside the caller's transaction, and `remove_files` deletes files on disk after commit. The script keeps only arguments, printing, and backup; the review page calls the same `plan` and `apply`, and assets that a person changed or that were deleted are still recorded in `changed` and left untouched.

**2. One row per write, with the video and the written content as the main columns.** Under the "Metadata fields" category, "Auto-written metadata" lists, item by item, the decisions from `adr-0139-official-replaces-verified` and `adr-0139-verified-tags-union` that still exist: the video (cover, code, title) and the write (field, the value written, and the original value or the added tags), with the rule and time stacked in the last column. You can revert one, several, or all selected items; sorting by time and selecting a consecutive run reverts one particular settlement.

**3. Only these two rules are allowed.** These two rules only change the ledger, delete no files, and their decisions store everything a revert needs. Other automatic landing sources (seeds, aliases, sample images, covers without a code…) either need files on disk deleted or identify batches by task row, so they're still reverted only in the script. The API only accepts decision keys that are in the list and refuses anything it can't find. For this, `plan` gains two parameters: `item_keys` narrows it to the verification settlement kind only, and `files=False` skips scanning the identifier and cover directories.

**4. Preview first, then write by the same plan.** `GET /api/review/auto-landings?items=…` returns, item by item, the values to restore, the tags to remove, the assets left untouched, and the plan digest `token`. `POST /api/review/auto-landings/revert` recomputes the plan under the write lock (`BEGIN IMMEDIATE`) and refuses if `token` doesn't match; if it matches, it first keeps a copy, `ledger.pre-auto-landing-revert-<time>.db`, with the SQLite Backup API (the same approach as tag management; integrity checks and cleanup are left to the ledger backup round instead of waiting longer under the write lock), and then reverts. The receipt states the backup file name and the skipped videos, which can be opened for checking.

Union decisions are reverted per decision: when a decision was filled in once more later, it carries two batches, and reverting it removes the tags from both fills, which the preview lists one by one.

**5. One batch ID per settlement.** The overwrite batch ID now uses the same run time as the union (`<rule name>@<local time>`). The 20 overwrite batches already written on 2026-11-04 stay as they are, and their time is shown from the UTC time in the batch ID.

## Rationale

- Reverting is the precondition for landing under ADR-0052. With the entry point only in a terminal, "can be reverted" holds only on paper for ordinary users.
- Deciding whether to revert depends on the video and the value; when listed by batch, one row stands for dozens of videos, and you can't tell which one was written wrong. Listing item by item also means a revert doesn't have to drag along the correct writes in the same batch.
- One implementation keeps the criteria of the web page and the script from diverging: protecting human-owned fields, leaving changed items alone, and deleting the decisions all happen in one place.
- Recomputing under the write lock plus `token` ensures that what you see in the confirmation dialog is what will be written; when another settlement round or a manual change happens in between, you're asked to preview again instead of silently reverting more or less.
- An allowlist rather than all sources: sources that the page can't show and the preview can't list shouldn't trigger file deletion through the web page.

## Rejected alternatives

- **Listing by batch, one row per batch.** The main column could only show the rule name and count, and a person would still have to open the preview to know what was written; the preview on 2026-11-04 was first built this way, and the user pointed out that the main columns should be the written information and the video.
- **Listing all automatic landing sources on the web page.** Each source's writes live in different tables and sidecars, and some reverts need files on disk deleted or old rows rebuilt; turning each into a previewable list goes far beyond what's needed now, and the script still covers them.
- **Merging the 20 existing overwrite batches into one.** That would rewrite the batch IDs in the decisions and change the basis for reverts; once items are listed one by one, batch IDs are no longer in the main view anyway.

## Consequences

- The "Metadata fields" section of the review page gets an extra table when there are automatic writes; a read-only computer browses the ledger synced to it, and reverts are refused by the primary-computer gate.
- The "Backups" list gets a new purpose, "Before undoing automatic changes", cleaned up under the same retention rules.
- After a revert, the decision is deleted, and the next round of metadata processing still judges by the same criteria and may write again; changing the criteria still has to come before reverting, and the dialog says so.
- The arguments and output of `scripts/revert_auto_landing.py` are unchanged.
