<!-- translated-from: docs/zh-CN/adr/0174-local-download-qbittorrent.md sha256:653369c82166 -->

# ADR-0174: Local downloads integrate the qBittorrent Web API

**English** · [简体中文](../zh-CN/adr/0174-local-download-qbittorrent.md)

- Status: Accepted
- Date: 2026-10-29
- Notes: Community reports have verified qB 4.6.4 and fnOS; qB 5.1.0 has passed acceptance for download, import, and playback in isolated Docker
- Relations: Supplements ADR-0089 and ADR-0123; interface text goes through locale resources per ADR-0156 and ADR-0159

## Context

ADR-0089 defined cloud download as "handing the magnet link to 115 or PikPak for offline download", and stated that the `download_task` state machine serves local downloads too; at the time, only cloud providers were implemented. NAS users often keep the downloader on another machine and want magnet links that Peach finds to go directly to qBittorrent on this machine or on the LAN, instead of having to go through cloud drive offline download.

The fnOS (飞牛) app center provides qBittorrent, whose standard Web API v2 can submit, query, and cancel magnet tasks. The "下载" (Download) app built into fnOS has no public, stable REST API; the official CLI from 2026-09 goes through OAuth/CLI, which suits agents calling it but not a general Peach provider. So the first version only integrates the qBittorrent Web API.

## Decision

1. Add `peach.downloads_qbittorrent`, implementing the existing `OfflineProvider` protocol. It keeps `DownloadService`'s idempotent submission, state machine, backoff, cancellation, and post-processing, and doesn't build a separate download queue.
2. qBittorrent is a local downloader: `download_task.provider` records `qbittorrent`, and `DownloadTask.location` projects to `local`; the ledger still answers whether a video exists only through `asset`.
3. Submission parameters explicitly set `savepath`, `autoTMM=false`, `contentLayout=Original`, and `tags=peach`, so that qB's automatic torrent management or category rules don't change the landing folder. Before adding, tasks are looked up by infohash, and an existing one is taken over; a failed task is deleted first and then submitted again, without deducting quota twice.
4. Cross-machine paths use two explicit mappings: the downloader's save folder `local_root` and Peach's media library root `root`. On landing, the part of the actual content path relative to the save folder is appended to the ledger root; Peach reads the same folder through a local mount or SMB. The first version requires the save folder itself to correspond to a declared media root, and doesn't guess subfolders.
5. qB may clean up torrents automatically after completion. After Peach confirms completion, files can still land; if the task disappears before confirmation, it's reported as not accepted or deleted according to a grace period. The existence of files doesn't prove the download is complete, and completion isn't guessed from leftover pieces. Peach keeps waiting during moving, checking, and resume checks.
6. The address, save folder, and media folder are stored in `state/downloads.json`; the username and password are stored as `download-qbittorrent` in the local CredentialStore, with no sync fields declared. Responses only report `username` and `password_set`, never the password.
7. The settings page only offers local or private network entry points, and the qB address reuses the protocol/host/port validation of `clean_address`. A check only signs in and reads the version and default save folder, without submitting tasks.
8. Interface text isn't hard-coded in source: errors and notices are codes in `resources/locales/<language>/server.json` (`errors.downloadsQbittorrent.*`, `labels.downloadsQbittorrent.*`), and settings card copy is in the `settings` namespace; state names for local tasks use `download.state.local.*`, without the word "cloud drive".

## Trade-offs

- Don't integrate fnOS's built-in "下载" (Download) app directly: it has no public, stable REST API, and reverse engineering internal interfaces would tie upstream PRs to an unpublished protocol. qBittorrent from the app center has a standard Web API that other NAS devices and Docker can reuse too.
- Don't bring in a third-party SDK such as `qbittorrent-api`: the existing `httpx` is enough, and the dependency policy requires exactly pinned versions; Peach keeps control of the HTTP API's fields and error classification itself.
- Cross-machine use requires explicit mappings; Peach's mount points can't be guessed from qB paths. Whether Peach and qB are on the same machine, in Docker, or on different machines, the user declares the three path relationships once.
- After import, qB files skip automatic renaming and moving so the seeding path is kept; canceling only deletes the qB task, not the files; incomplete piece files need to be cleaned up by the user, consistent with 115 canceling without deleting cloud files.
- The first version only handles magnet links. Torrent uploads, HTTP/FTP direct links, and native fnOS downloads are left for later; rows with an empty `download_task.info_hash` are already provided for by the existing schema.

## Consequences

- Resource search, JAV browser add, the wanted list, and **Search torrents** on video details automatically reuse the qBittorrent channel, with no new entry point needed.
- Cross-machine deployments must first declare the download folder as a local or SMB media root for Peach and give qB write permission to that folder; otherwise tasks can be submitted, but landing reports "Downloaded file not found in the target directory".
- qB's automatic deletion of completed torrents, automatic torrent management, and category save paths can affect reconciliation. Submissions fix the save folder and folder structure, the actual content path is read, and the mapping is checked again when the save folder changes. Torrents are kept at least until Peach confirms the download is complete.
- Differences between real qB versions (the `paused`/`stopped` parameters in 4.6 and 5.x) are handled by sending both fields; acceptance on the target NAS is still needed.
