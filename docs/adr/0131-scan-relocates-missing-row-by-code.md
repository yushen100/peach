<!-- translated-from: docs/zh-CN/adr/0131-scan-relocates-missing-row-by-code.md sha256:bebd9b176014 -->

# ADR-0131: Scans repoint in-library rows whose files are gone to the new file by code

**English** · [简体中文](../zh-CN/adr/0131-scan-relocates-missing-row-by-code.md)

- Status: Accepted
- Date: 2026-11-03
- Relations: Supplements the trigger timing of decision 2 of [ADR-0087](0087-vanished-files-keep-personal-records.md); the criterion keeps its code key

## Context

The reporter of [#312](https://github.com/peach-mitao/peach/issues/312) renamed a movie directory and changed the encoding at the same time. They then ran **Check files** in **Storage sync** first, followed by an incremental scan. As a result, the old row still pointed to the old path that no longer existed, the scan registered a new row with no code, and tags, covers, and watch history all stayed on the old row.

Neither of the two existing reattachment paths took effect:

- File identity (`file_identity`) recognizes the same file by volume serial, inode, size, and modification time, which only covers renames or moves within the same volume. Once the file was re-encoded, the fingerprint no longer matched.
- Decision 2 of ADR-0087 reattaches by code, but only looks among rows with `disposal='vanished'`. An old row is only marked vanished after the storage sync "cleanup"; "check" only reports counts and changes nothing. So with the order "check → scan", there was no old row to reattach to yet when the scan registered the new file.

Even if cleanup ran later, reattachment only moved personal records; scraped tags, covers, and metadata stayed in the old row's snapshot, and the new row had to be scraped from scratch. Old rows without personal records were deleted outright.

## Decision

Before scans and push discovery register a video that has no ledger row yet, they first try to reattach by file identity; if that fails, `record_rehome.CodeRelocator` decides by code. When all of the following conditions hold, the old row's `path` and `name` are changed to the new file, and no new row is created:

1. A code is parsed from the new file name (`normalise_code_key`), and the new file is the only video with this code in its directory.
2. Under the same scan root, there's exactly one in-library video (`disposal IS NULL`) with this code.
3. A `stat` on this old row's path explicitly returns "file not found". Read failures, timeouts, and permission errors don't count.

The old row's id, tags, cover, metadata, and personal records are kept as they are. Probe columns (duration, resolution, codec, and so on) are cleared until probing fills them in. Incremental scans add these rows to the probe scope but not to the new movie scope, so they don't trigger `reattach`, Wanted list reconciliation, directory rules, or the "Added" marker.

Rows already marked `vanished` still reattach per decision 2 of ADR-0087. Multiple candidates with the same code, multiple videos with the same code in one directory, or an old row under a different media root aren't handled here and are still left to storage sync and `reattach`.

## Rationale

- The code is a key that's stable across versions (ADR-0087). When an old file is gone and a new file with the same code appears, in a single-user collection that almost always means a version swap or directory reorganization. The reporter's manual fix was exactly to point the old row to the new path and then delete the duplicate row.
- Only search within the same scan root: another media root may just not be mounted, and a `stat` there would also return "not found", which can't be taken to mean the file was deleted.
- This step doesn't record an ADR-0052 batch, consistent with file identity reattachment. Repointing only changes path location and writes no new source-of-truth fields; the old path no longer exists, so withdrawing it would point to a file that can't be opened. Neither metadata nor personal records move, so no snapshot is needed.

## Rejected alternatives

- **Include old rows not marked `vanished` in `reattach` during scans.** `reattach` moves personal records away and deletes the old row, so scraped tags and covers are still lost, which doesn't solve the main loss in the report.
- **Have "Check files" also mark `vanished`.** Check only reads the disk and changes nothing ("Storage sync" in [Operations](../deploy/OPERATIONS.md)), and there shouldn't be writes before the user confirms cleanup.
- **Decide by code plus duration.** At registration time, the new file hasn't been probed yet, so there's no duration. The two conditions, only one video with the same code in a directory and only one candidate with the same code under a root, already rule out multi-part files and coexisting versions.

## Consequences

- `ScanResult.relocated_ids` and `IngestResult.relocated` record the repointed rows, and the library processing's incremental scan uses them to fill in probes.
- The source signatures of derived outputs such as preview frames and contact sheets include the path and file generation, so they're naturally invalidated after repointing and regenerated.
- `asset_subtitle` rows for old subtitles in the same directory don't move with it, and subtitles in the new directory are paired again during the scan. This is the same as file identity reattachment.
- If a cloud drive directory occasionally answers "not found" for a single file just as a new file with the same code appears, the old row will be repointed to the new file; when the old file is scanned again later, it will be registered as a new row.
