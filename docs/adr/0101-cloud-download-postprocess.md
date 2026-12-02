<!-- translated-from: docs/zh-CN/adr/0101-cloud-download-postprocess.md sha256:855d21af6bd5 -->

# ADR-0101: After a cloud download is imported, the scope that landed in this run is processed automatically

**English** · [简体中文](../zh-CN/adr/0101-cloud-download-postprocess.md)

- Status: Accepted
- Date: 2026-10-10
- Related: ADR-0039, ADR-0040, ADR-0089

## Context

A cloud download used to end as soon as `scan.ingest_path` registered the files. When a torrent had the full video, short promotional videos, and URL attachments, the task treated the first registered asset as the full video; the code the task carried wasn't written back to the asset, and neither metadata processing nor organizing started. As a result, the task showed "Imported", while the collection still had a cloud download directory with no code, no scraping, and no organizing.

The user explicitly asked for cloud downloads to form a closed loop, and accepted that files from this download automatically go into the existing organize template. This authorization only covers the scope a cloud download has just landed, and doesn't change the default boundary when scanning existing media.

## Decision

**1. Transfer completion and post-processing have separate states.** `download_task.state='ingested'` still means the remote files are registered; `postprocess_state` separately records pending, queued, in progress, done, and failed. Tasks already imported before the upgrade are filled in as pending and dispatched when the service starts.

**2. Identify the full video first.** Among the active videos in the directory that landed in this run, the main asset is chosen in order by matching code, non-promotional naming, duration, resolution, and size. The number of files isn't a reason to refuse; thumbnails, NFOs, subtitles, and a few promotional attachments can coexist.

**3. Reuse the existing write chain.** The code carried when the task was submitted is written with `scan:filename` ownership only when the main asset's field is empty; metadata collection calls `process_library(..., retry_ids=[主资产], stage='collect')`; promotional attachments reuse the junk review score, and only attached assets that reach the existing automatic line go into the ledger trash, without permanently deleting files.

**4. Organizing only applies to the main asset.** Post-processing reads the organize template already saved for that source and generates a plan that contains only the main asset. Before running, it backs up SQLite and keeps the organize batch log, name-collision refusal, same-volume moves, and the cloud drive verification gate. When there's no template or the source lacks a verification channel, organizing is skipped and explained in the task summary, without expanding to organizing the whole library.

**5. Post-processing is a durable follow-up.** Download reconciliation only declares `download-postprocess:<task_id>`, which runs in the serial ledger lane of ADR-0040. Unfinished follow-ups are requeued when the process restarts; each step can be run again, and the success state is the only completion criterion.

This is a narrow exception to "no automatic organizing" in ADR-0039: it only applies to cloud downloads the user actively submitted and only processes the main asset of this run. The default behavior of scanning existing media, whole-library metadata processing, and manual organizing doesn't change.

## Consequences

- The cloud download list can tell "Imported" apart from "post-processing complete", and failure reasons stay on the task.
- Automatic quarantine only changes `disposal='trash'` in the ledger; emptying the trash is still a separate, explicit permanent deletion.
- Magnet metadata can't prove whether the picture has an embedded watermark; non-manko.fun candidates keep a pending-check state, and "unknown" can't be written as "no watermark".
