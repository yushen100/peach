<!-- translated-from: docs/zh-CN/adr/0036-empty-folder-cleanup-also-purges-vanished-rows.md sha256:db5ba335c7ea -->

# ADR-0036: Empty folder cleanup also deletes ledger rows whose files have vanished

**English** · [简体中文](../zh-CN/adr/0036-empty-folder-cleanup-also-purges-vanished-rows.md)

- Status: Superseded by ADR-0080
- Date: 2026-09-16
- Notes: confirming each item with `stat`, checking that the source is online first, and counting Trash rows too remain in effect
- Superseded by: [ADR-0080](0080-resource-sync-owns-empty-folders-and-purges-vanished-rows.md) (empty folder cleanup is folded into resource sync; three points carry over: confirming each item with `stat`, checking that the source is online first, and counting Trash rows too)

## Context

When the user deletes a directory in the cloud drive client, this computer sees two things: an empty shell directory left on the mounted drive, and a batch of rows in the ledger
pointing at files that no longer exist. Until now these two things were handled by two unrelated paths, and each missed part of the job:

- Empty directories only had a pair of manual buttons on the **Library tools** page (`/api/data-cleanup/empty-folders`); they weren't in
  `task_runs.TASK_LABELS`, so **Tasks** couldn't show whether they had run.

These 469 rows weren't static. Of the 73 `broken_source` items reported by that round of frame sampling on 115, 72 were these rows, and every rerun
failed on them again. The direct cause of that round was fixed by `jobs.ACTIVE_ASSET_SQL` (long-running batch jobs no longer pick up Trash
rows), but the rows themselves stayed in the database, and the user had no entry point to clear them out.

## Decision

**1. Empty directory cleanup also deletes ledger rows on the same source whose files have vanished.** The criterion reuses the directory
enumeration from resource reconciliation (`web_resource_sync.vanished_asset_rows`, which internally is `_missing_resource_ids`), with only one difference from reconciliation:
Trash rows count too. Deletion goes through `purge_assets`, the only physical deletion implementation.

**2. The source must first be judged online.** When a drive isn't mounted, its directories can't be read, and every row would be judged as having lost its file. Sources whose `online` is false
are skipped entirely, sharing the same check as the empty directory step.

**3. The check (`dry_run`) only reports counts and deletes nothing.** The interface first shows "N empty folders, N records whose files are no longer on the drive";
deletion still goes through the shared confirmation dialog, whose text states that this step can't be undone.

**4. From now on this endpoint counts as a ledger write.** It leaves `web_router.READ_ONLY_POST_ROUTES`, and the actual deletion step
leaves an `empty-folders` run record in **Tasks**.

**5. The list from directory enumeration is rechecked item by item with `stat`, keeping only items reported missing both times.** Enumeration narrows tens of thousands of rows in the whole library
down to a few hundred, and the recheck makes the conviction (`web_resource_sync._confirm_vanished`).

## Rationale

- The empty directories and these rows are two halves of the same thing, produced by the same user action. Splitting them into two entry points meant one half
  was never cleaned up.
- Enumeration works as a sieve but not as a criterion: on a cloud drive mount, each `stat` is a network round trip, and asking about every row in the library isn't practical,
  so the first pass reuses reconciliation's `scandir`. But it silently under-reports: on 2026-09-16, three consecutive runs against PikPak on this computer
  returned 677, 0, and 452 items, and the intersection of the three was empty; for the 383 items one run reported, a `stat` on each showed that the first 200
  all still existed. That pass returned successfully without raising an error, it just gave fewer names, and it didn't even count toward `unreadable`.
  Three runs against 115 in the same period all returned 506 items, and 475 remained after the recheck, so the ones actually deleted really were gone.
- The recheck only applies to a list of a few hundred items, and its cost is far smaller than the loss it prevents: deleting by the enumeration result alone could delete several hundred rows
  of assets whose files actually still exist in one go, and this step can't be undone.
- Trash rows can't be handled as a side effect of **Empty trash**: that's the user's judgment about whether to keep something, while this question
  is a different one: the thing is already gone.

## Rejected alternatives

- **Have the resource reconciliation scan include Trash too.** It asks "is this library item still there?"; mixing in rows waiting for the user to decide whether to keep them
  would distort the to-do count, and the user would see a batch of things they had already put in the Trash on the review screen.
- **Add a separate "clean up invalid records" button.** The user's own words were "delete everything the cloud drive sync deleted (tie it to scanning for empty
  folders)". One more button is one more thing to remember to press.
- **Only delete the part in the Trash.** Rows whose files aren't on the drive don't point to anything in the library either; treating them two ways by disposal
  would only make the next long-running batch job run into the other half.

## Consequences

- That screen on the **Library tools** page deletes ledger rows for the first time, so the read-only side's copied ledger no longer allows this endpoint.
- **Tasks** gains a new kind of `empty-folders` record, including how many rows were deleted and how many directories were cleared.
- Rows whose files actually still exist can't be deleted: `purge_assets` deletes the file first and deletes the row only if that succeeds; rows whose files can't be deleted are skipped entirely and go into
  `blocked`. That's exactly the protection these rows should have: if the file can still be deleted, the row never belonged to this batch.
