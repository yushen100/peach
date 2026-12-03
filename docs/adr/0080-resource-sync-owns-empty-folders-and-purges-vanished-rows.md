<!-- translated-from: docs/zh-CN/adr/0080-resource-sync-owns-empty-folders-and-purges-vanished-rows.md sha256:47940ae90be2 -->

# ADR-0080: Resource sync checks once and executes once; invalid records are deleted permanently

**English** · [简体中文](../zh-CN/adr/0080-resource-sync-owns-empty-folders-and-purges-vanished-rows.md)

- Status: Accepted
- Date: 2026-09-27
- Supersedes: [ADR-0036](0036-empty-folder-cleanup-also-purges-vanished-rows.md) (empty folder cleanup is folded into resource sync; three points carry over: convicting each row with `stat`, checking first whether the source is online, and counting rows in the trash too)
- Revised by: [ADR-0087](0087-vanished-files-keep-personal-records.md) (decisions 2 and 5 are superseded; decisions 1, 3, and 4 remain in effect)
- Related: ADR-0052

## Context

Aligning the disk with the ledger was originally split across two cards on the Library tools page:

| | Resource sync | Empty folders and dead entries (ADR-0036) |
| --- | --- | --- |
| Library records whose files are no longer on disk | Move to trash | Delete permanently |
| Trash records whose files are no longer on disk | Not handled | Delete permanently |
| Empty folders | Not handled | Delete |
| Caches no longer referenced | Delete | Not handled |

Both cards handled the first row, with opposite results; empty folders and orphaned caches each belonged to one side. The two checks scanned the same set of directories,
the user had to press two sets of buttons to align once, and had to remember which card would put records in the trash and which would delete them outright.

## Decision

**1. Resource sync is the only entry point.** The check (`/api/resource-sync/scan`, a background job that reports progress per source and is read-only)
reports four things for each online source: the number of records whose files are no longer on disk, the number of empty folders, and the number of unreadable directories, plus orphaned caches globally.
Execution (`/api/resource-sync/apply`) deletes invalid records, deletes empty folders bottom-up, and clears orphaned caches, in that order, leaving
a `resource-apply` record in Tasks. `/api/data-cleanup/empty-folders` and that card are removed.

**2. Records whose files are no longer on disk are deleted permanently, the same for the library and the trash.** In the user's words: "anything deleted by cloud drive sync should
just be deleted". Deletion goes through `purge_assets(missing_only=True)`: at the moment of deletion it asks once more whether the file exists, and those that exist or can't be
answered go into `blocked`, without touching media files.

**3. Execution only accepts the set of candidates the user saw.** apply must carry the `scan_id` of the most recent completed check; if it's missing, expired,
or the service has restarted, it's refused and a new check is required. Candidate ids and empty directory paths stay in the job state and aren't sent to the frontend; before execution, each one
is rechecked with `stat`, and sources that dropped offline midway are discarded entirely.

**4. On CloudDrive, directories for which `scandir` reports not found and `listdir` is empty count as empty folders**
(`web_resource_sync._hollow_directory`). The mount layer can't list `.` and `..` for empty directories; on 2026-09-27, all 71
"couldn't be read" entries on this computer were rechecked one by one and were all such empty directories.

**5. "Sync deletions" on the detail page (`w_purge_missing`) still moves to the trash.** It only checks one directory, executes in one click, and relies on
an 8-second undo as a safety net; making it permanent would mean adding a recheck and a confirmation dialog and removing the undo, which is a different interaction.

## Rationale

- Empty folders, invalid records, and orphaned caches are three leftovers from the same user action (deleting things in the cloud drive client), and one
  check can show all of them.
- For invalid records, the trash is just an extra step: the file is already gone, and a restored row points to nothing.
- Binding `scan_id` makes "what the user confirmed" and "what was actually deleted" the same list; a full scan on the spot at execution would bypass it.

## Rejected alternatives

- **Keep a separate empty folder card.** The two checks scan the same set of directories, and splitting the buttons into two places just means half of them never get pressed.
- **Move invalid records to the trash first, then empty it.** The user explicitly wants direct deletion.
- **Do a full scan on the spot when apply doesn't carry `scan_id`.** The deletion list would then not be the one the user saw.
- **Also make `w_purge_missing` permanent.** See decision 5.

## Consequences

- The execution step of resource sync can't be undone, and the confirmation dialog says so.
- The record keys in Tasks are `resource-scan` / `resource-apply`; earlier `empty-folders` rows in the database have no label
  and are displayed by their original key.
- The scan-search busy animation retires along with its only trigger.
