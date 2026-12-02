<!-- translated-from: docs/zh-CN/dev/RUNTIME_INTERNALS.md sha256:719386ac9665 -->

# Runtime internals

**English** · [简体中文](../zh-CN/dev/RUNTIME_INTERNALS.md)

This document is for contributors who change Peach's runtime code. It covers several cross-module mechanisms and the constraints you must keep when you change them: first-run setup, checkpoints and resumption for long-running tasks, storage protection, automatic processing after an upgrade, junk file criteria, playback fallback and transcoding, and a few coding rules for the server and the frontend. Each section describes the mechanism first and then lists the constraints; the reasoning behind each decision is in the linked ADR. For how to use these features, see [Running and configuration](../deploy/OPERATIONS.md); for the list of endpoints, see the [API](API.md); for project terms, see the [Glossary](GLOSSARY.md).

## First-run setup

The tray reads the settings file once at startup. First-run setup is needed only when **there is no `config.toml` and no database**. In that case the tray doesn't build the normal service spec. Instead it starts a setup service on the loopback address with `peach serve --setup --host 127.0.0.1 --port <port> --no-mdns --no-ledger-sync` (the port comes from settings and defaults to 8900), then opens the browser at that address. After the web form is submitted, `onboarding.apply()` creates the directories, migrates the database, generates the CA and access token, and writes the settings file. The tray's health poll (every 10 seconds on Windows, 5 seconds on macOS) rereads the settings file on each round; when it finds that setup is no longer needed, it stops the setup service, builds the normal spec from the new data directory, and starts it. The tray process itself doesn't restart. The Windows tray and the macOS menu bar share this switch (`tray.SetupGate`). A fresh Docker data volume doesn't run `peach init`: the container entry point listens on the container port directly with `serve --setup`, and switches to the normal service once the settings file appears ([ADR-0149](../adr/0149-docker-first-access-setup.md)).

Constraints:

- Don't use `PeachConfig.configured` to decide whether setup is needed. The single-instance lock creates `state/` under the data directory as soon as it starts, so one failed startup could make the next one wrongly conclude that setup is done. Conversely, an older deployment without `config.toml` still has its database and must not be dragged into first-run setup.
- The setup service has no TLS and forces an empty access token; its security boundary is the loopback bind address. A fresh machine lacks TLS material, and building the normal service spec raises `FileNotFoundError`, so you can't use the normal spec when setup is needed.
- The two setup endpoints, `GET /api/setup/questions` and `POST /api/setup`, share a guard: they return 404 once configured, 403 for non-loopback sources, and 403 if the standalone package's address bar host isn't written as a loopback form. Submission additionally checks Origin (403) and whether the settings file already exists (409). Both endpoints are under `/api/`, so errors are always returned as JSON. Under Docker, the guard instead accepts sources from the local computer and private networks without proxy forwarding headers; the 403 body includes `docker: true`, and until setup completes, `/api/` and write requests are blocked by the same check.
- The questions, default values, and file-writing logic live only in `src/peach/onboarding.py`. The CLI `peach init`, web first-run setup, and the configuration page all call the same `apply()` and differ only in how they present output. When you add a question, add it there; don't write a separate set of defaults in routes or the frontend.
- The first scan doesn't run in the setup service, because that process is stopped during the switch. If the form has "Scan now" checked, it only writes a one-time marker `<data directory>/state/first-scan.request` (whose content is the source ID). After the switch completes, the tray reads and deletes it, then runs `peach scan <source>` in a subprocess with output in `logs/tray-scan.out.log`. Checking scan when saving the configuration page uses the same marker.
- The "Peach proxy" setting is written to disk before `config.toml` and the first-scan request, so that the tray uses the selected connection method after the switch. Proxy credentials are stored in the local secrets of the selected data directory, and the questions endpoint only returns the connection method and whether an address has been saved.
- Replication, primary computer mirroring, and SMB are never asked about in first-run setup; they stay off or empty. On Windows, `[media.locations] local` is the selected directory directly and `[media.mounts]` is empty. On macOS, the configured directories are written as `R:\media` (the second onward as `R:\media2`, and so on), and the local directories are written to `[media.mounts] local` in the same order.
- The web page doesn't show a database path input. The `root` of a `media_dir` row can be omitted, and the server fills it in from the media directory. If the media directory uniquely matches an existing configuration, the original prefix is reused; a new directory gets an automatically generated prefix and uses the directory name as the library name.
- "Join the collection and preference study" is off by default. Consent is written only when the submission includes `library_sharing: {consent: true, consent_schema}` and the version check passes. If it's omitted, the existing choice in that data directory is kept, and a new directory defaults to off.
- The interface language from the first step is written into the synced settings when a new database is created, and isn't changed when connecting to an existing database.
- When the configuration page saves, it first copies the old file to `config.previous.toml`, then writes the new file and leaves a reload marker for the tray to pick up.
- The standalone package serves HTTP on a high port according to settings: local-only mode binds `127.0.0.1` and doesn't publish mDNS; LAN mode binds dual-stack and publishes `<mdns_name>.local:<port>`. The tray always opens pages and runs health checks over loopback. Source deployments build the HTTP redirect and HTTPS entry points, and wait for the next round if TLS material isn't complete. The mDNS name is passed in through the service spec rather than read at import time.
- The fields of the two endpoints (the question list, `peach_proxy`, `media_dir` rows, the error structure, and the `url`, `redirect`, and `facts` returned on success) are defined by the [API](API.md).

## Checkpoints and resumption for long-running tasks

Background tasks save the task identifier, processing scope, completed set, and counts on the local computer. When the service restarts, it picks up the same task record and only does the unfinished part. Tasks the user paused stay paused, and an explicit cancel revokes resumption. A checkpoint is committed only after results are saved successfully: on interruption, uncommitted file batches, source pages, individual videos, or write transactions can be redone, and committed results are reused. Pausing, resuming, or canceling a parent task covers all its [follow-up tasks](GLOSSARY.md) ([ADR-0040](../adr/0040-tasks-declare-followups-at-the-end.md)).

| Task | Unit saved and resumed |
| --- | --- |
| File scan | Source roots, directories still to traverse, and committed file batches within a directory; keeps file counts, byte counts, and subtitle pairing data |
| Reading companion metadata, fetching metadata and previews | Local evidence already read, [candidates](GLOSSARY.md) already written, and previews already registered; keeps completed videos and issue records |
| Pulling follow updates, history backfill | Fixed set of sources, successful sources, and committed page numbers; a backfill from the beginning reuses the page numbers saved in this run |
| New release subscriptions, Want metadata, discovery card metadata | Completed sources or codes, saved metadata and covers; discovery cards also keep the request and data budgets already consumed |
| Want resource search | Wants already accounted for and the counts for this round; resumption only searches those whose accounting isn't due yet |
| Follow-up tasks, post-download processing | The existing persistent queue and the same task record; batch metadata and sample images keep the original set of codes and successful items |
| Timeline thumbnails, media repair | Verified artifacts, check results bound to file identity, and cumulative counts |
| Link checks, follow source lookup, taste reading | Completed links, search rows, or browser data; keeps results and processing scope |
| File organizing and rollback | The fixed organize plan, the per-item log of the same batch, and records pending rollback |
| Resource checks, resource cleanup, link cleanup | Completed sources, processed records, and cleanup [receipts](GLOSSARY.md); current state is still rechecked before deletion |
| amane bridge environment preparation | The uv cache and installed dependencies; an interrupted install command rechecks the lock file |

Constraints:

- Failed, rate-limited, or "not obtained" results keep the existing retry and cooldown rules; they must not be skipped as if they were successful items.
- External requests can't resume from half a response. If a checkpoint is corrupted or a results file is not obtained, report the problem; progress that wasn't saved before can't be recovered after the fact.
- Commit steps such as file replacement finish committing completely before responding to pause or cancel. A cancel settles as "Canceled" only after the owning threads and subprocesses exit; completed results are kept.
- Media subprocesses can be paused, resumed, and canceled, and paused time doesn't count toward the processing timeout. Tasks that support checkpoint resumption keep the pause intent after a restart; instant tasks without a resume entry point settle when the service shuts down, so they don't leave queued tasks that can never continue.
- Tasks that run inside the service (started from the web page, on a schedule, or at startup) are interrupted when the service restarts and continue from where they stopped afterward. Tasks started from the command line or the tray run in separate processes and aren't affected by a service restart. When a library processing run started from the command line is canceled, it returns exit code 130.
- The scope of each fill-in pass is saved in the checkpoint; videos imported later are left for the next pass. A source going offline doesn't mean deletion.
- Paths that push discovery has received but that are still waiting for the file to finish writing are recorded in `push-discovery-pending.json` in the state directory, and registration continues after a restart. Files for which no notification arrived, or that were added while the service was stopped, aren't rescanned automatically; "Sync new files" fills them in ([ADR-0155](../adr/0155-push-discovery-backstop-is-manual-sync.md)). Page notifications for new videos live only in the service process's memory and aren't resent after a restart.
- File identity accumulates through local scans and registration, and is used to keep the video ID and personal activity across renames and moves within the same volume. A move without an identity record, a move made while the service was stopped, or a copy across volumes can't be treated as the original video based on the same name or size. Reclaiming by code applies only when exactly one video with that code is in the library under the same media directory and the old file no longer exists ([ADR-0131](../adr/0131-scan-relocates-missing-row-by-code.md)).
- If a command-line scan is interrupted, run it again with the same source and root directory to resume from the checkpoint. A complete scan clears the checkpoint when it finishes.

### Resource usage readings

The CPU, GPU, and network labels in **Tasks** are display hints only. The rule is: if a value can't be read, say so.

- CPU treats the available compute capacity of the executing host as 100%, and counts registered worker threads and their subprocesses; shared native threads that can't be attributed accurately aren't counted. On Linux and Docker, both CPU affinity and the cgroup quota visible in the current namespace are taken into account.
- GPU shows the utilization of the busiest engine used by the owning subprocesses: Windows uses the system engine counters, and Linux uses the DRM fdinfo engine time provided by the driver. macOS, drivers without engine time, unmapped devices, insufficient permissions, and shared activity that can't be attributed show "not obtained" with the reason.
- Network shows the observed download speed. Caching, read-ahead, and unmetered external requests for mounts and SMB show "not obtained" rather than zero.

### Media source status

The service reads the first entry of a mounted directory in the background to decide whether the source is online; an empty directory that can be read also counts as online. Healthy sources are checked every 600 seconds and unhealthy ones every 60 seconds. A first failure is rechecked after one second, and a fault is confirmed only after two consecutive failures. At most four probe threads run, and a new probe isn't started for a directory that still has a probe outstanding. `/api/sources` returns the periodic snapshot, with `online` set to `null` while a check is in progress. Actual playback and scans still check the directory immediately; a mount failure doesn't trigger a service restart.

## Storage protection

Storage protection uses two kinds of readings. Free disk space is read live at each checkpoint. Total data and cache size requires counting file by file, which only happens in a background thread; requests and task checkpoints read the most recent reading and don't walk directories. When free space or a total size limit is exceeded, rebuildable artifacts are cleaned up automatically first, and only if that isn't enough are the background tasks that grow data paused. Settings are stored locally in `state/storage-policy.json` and readings in `state/storage-budget-readings.json`; neither is written to the synced database.

Counting rules:

- Counting intervals depend on how fast things change: Peach caches and external caches are counted every 5 minutes, the whole data directory once a day, and data directory counting starts only 5 minutes after the process starts. A failed count retries after 1 minute. Only one process runs a given kind of count at a time, and readings are shared by tray tasks and the command line.
- Background task checkpoints check free space on the volumes holding the system drive, the data root, all separately configured directories, the temporary directory, and external cache directories. Playback and browsing only check the volumes they actually write to: the system drive, `generated`, and the temporary directory. Another volume filling up doesn't block playback.
- Usage is counted by actual allocation, and hard links are counted once by device and file identity. Individual files deleted or locked during counting are skipped without invalidating the whole round. Explicitly configured directory links are read at their target; internal directory links aren't followed.
- Directories are counted only for enabled total size limits; with no limit set, directories aren't walked. If free space hits the threshold during a count, the count is interrupted; it doesn't clean up or rescan during traversal.
- Changing only the limit value doesn't invalidate readings. After manual cleanup, automatic cleanup, or migration, count results that started before them are invalidated and not published. When directories, mount targets, or directory links change, old counts and pause records become invalid and need a recount. Until a reading exists, only free disk space guards writes; checks that estimate write volume (such as the pre-upgrade backup) use the reading plus the estimated write.
- If disk reserve is left empty, 5% of each disk's total size is reserved, with a minimum of 1 GiB and a maximum of 40 GiB.

Cleanup and pause rules:

- Automatic cleanup first recomputes the shortfall from the latest reading, then deletes in tiers: HLS segments → transcoded copies → cover and avatar WebP thumbnails that can be regenerated from local originals. Within a tier, files go from oldest to newest modification time; segments and transcoded copies get their modification time refreshed on a cache hit. Files used within the last 10 minutes, temporary files being written, and files that can't be deleted are skipped. If cleanup still isn't enough, cache directories aren't walked again for 5 minutes.
- A playback request schedules a background cleanup only once and doesn't walk cache directories inside the request. Preview images, downloaded covers and metadata, external caches, original media, the database, manual data, and backups are never cleaned up automatically.
- If usage still exceeds a total size limit after cleanup, only background tasks that grow data, such as scraping, repairs, and frame extraction, are paused. Writing to the playback cache stops only when free space on a volume that playback writes to drops below the reserve; read-only probes such as ffprobe aren't affected.
- If counting fails or an external cache directory becomes unreachable, background tasks pause rather than treating the unknown as zero, and the parent directory's free space isn't used as a substitute. "Paused" on the settings page comes only from background task checkpoints.
- In-flight steps and counting intervals can both let usage briefly exceed a limit; this setting isn't a file system quota. On a NAS, only the file system free space visible to the Peach process can be obtained.
- Peach doesn't delete the caches of programs such as CloudDrive and doesn't fix their internal space accounting.

Storage recommendations require research samples grouped by collection size. Until there is a population model, multiplying current usage by a fixed percentage isn't treated as a recommendation. For the observed scope, see [Diagnostics](../guide/DIAGNOSTICS.md).

### Display size backfill

Display size (SAR) is measured automatically for registered videos under a separate upgrade rule: it only takes pending items from free sources that already have a valid size, and reuses the pause, retry, and checkpoints of **Tasks**. It only runs probes and doesn't start frame extraction for the whole library. When the size changes, only the old previews of that video are marked for rebuilding. A successful checkpoint is bound to the asset's location, path, size, and modification generation; old probe results without generation evidence don't count directly as success under the new rule. A storage rejection doesn't block other local metadata services.

## Automatic processing after an upgrade

When Peach starts after an upgrade, the primary computer automatically completes database migrations, deterministic local metadata repairs, and background fill-ins, so the user doesn't need to start repairs manually; read-only devices don't perform these writes. The whole database is backed up before migration. During migration the web page still opens and shows progress, while content that needs the database is temporarily unavailable. For rule versions and their effective boundaries, see [ADR-0126](../adr/0126-upgrade-effective-repairs.md); for per-item state, see [ADR-0154](../adr/0154-upgrade-repair-item-state.md).

Constraints:

- A database backup is kept before structural and metadata processing. Manual entries, review results, and manual canonical names are protected; items with identity conflicts only get a review record and aren't changed automatically.
- Metadata and image caches are invalidated by rule version and source changes. Items that need to reread media follow the library's processing method, preview settings, and read cost: free sources can be processed automatically, and items that use extra data are deferred.
- If a video directory can't be read or a metadata source is cooling down, the item is deferred and redispatched automatically when the time comes. Failures are redispatched automatically with backoff and stop after 5 consecutive failures until the user retries in "Maintenance → Auto-repair". Failures left by an older version are redispatched only after you click retry. If storage hits its limit, the whole batch pauses and also needs a retry click; items the user canceled stay canceled.
- The speed choice for auto-repair is saved in the data directory and applies to batches already queued and dispatched later on the same primary computer; it doesn't change the default speed of other tasks.
- Read-only devices only install programs with a compatible schema; when the schema needs migration, they prompt you to upgrade the primary computer first and sync the database. Neither installation nor failure recovery writes back to the database.
- The standalone package resumes background tasks only after the new program passes its startup checks; if installation fails, it restores the program, database, configuration, and task checkpoints.
- Results written by automatic corrections must be revertible as a batch. For example, quality tier corrections are recorded with the source `upgrade:quality-resolution` and can be reverted with `scripts/revert_auto_landing.py` (see [Local runtime instance](../maintain/LOCAL_RUNTIME.md#maintenance-scripts)).
- `GET /api/client-updates` only reads the local snapshot and doesn't trigger an external version check.

## Junk file criteria

The junk check covers all file types in configured physical media sources; online URLs aren't included. All entry points reuse the same scoring: it first checks the original file name, directory, duration, size, and neighboring full videos, then combines them with visual evidence from the contact sheet to decide whether a file only goes to manual review or can be quarantined automatically. Files judged as junk are only moved to the trash, never deleted directly. "Not junk" is a revocable review decision recorded per asset.

Visual evidence: full processing, filling in metadata, and filling in previews check existing or newly generated contact sheets in the background, recognizing promotional text, QR codes, and domain names in each frame separately.

| Situation | Conclusion |
| --- | --- |
| Fewer than nine frames, or no valid size or duration | Recorded as incomplete sampling or missing measurement respectively, and kept for retry |
| Backed by a domain, QR code, or brand, with promotional wording only in the first three cells | An intro promo; lowered below the review line |
| Shorter than 4 minutes and smaller than 120 MiB | At least 6 cells with promotional clues and at least 2 cells with promotional wording |
| Other videos | At least 8 cells with promotional clues and at least 6 cells with promotional wording |

The last two rows also require: backing from a domain, QR code, or brand; at least two kinds of promotional wording; a clue in the last cell; and promotional wording in the second half with clues in at least three cells. A single watermark, domain, or QR code isn't enough to form a visual candidate. Visual candidates only go to manual review.

Constraints:

- Each check only reads cached images, and list requests only read saved results. Evidence is stored in the derived cache `.junk-visual.sqlite3` next to the database, bound to the media identity, contact sheet generation, and verdict version. After the media or images change, the next background processing run recognizes them again.
- OCR runs locally: Windows uses the installed Chinese system OCR, macOS uses Vision, and Linux uses RapidOCR in a separate Python environment (preinstalled in Docker; source or wheel deployments prepare the environment from a separate manifest and lock on first use and download pinned models, which are verified by SHA-256).
- Probes keep the source's billing and proxy protections and don't read media just for the junk check. After a probe, personal activity whose ownership can be determined is reattached first, then junk is judged again. Videos without a valid duration only go to review.
- Frame extraction skips online sources, STRM, ISO, and directories with data saver enabled; free cloud drive directories are treated the same as local ones. Full processing skips frame extraction when video previews are turned off.
- Automatic quarantine requires reaching the automatic line, and protects personal activity such as manual keeps, likes, views, or playlists, paired subtitles, files whose own name carries the video code, and the downloaded full video bound in this run. The current asset is rechecked before writing; items that have left the collection don't go on to later fetching or organizing.
- Structural evidence (a long full video in the same directory, counts, measurements across directories) and "domain plus sequence number" naming can only send a file to review; they can't trigger automatic quarantine on their own. If a video code can be parsed from an image file name, the cover and contact sheet are kept. Recognized FC2 bonus files such as `_sp` and `_gift` coexist with the full video and don't trigger the "a complete version with the same code exists" rule.
- In a cloud download's landing directory, files other than the full video whose names don't carry this video's code are scored as bundled files of the download package. Covers, screenshots, parts, and video images such as `poster` and `fanart` that carry this video's code don't count as attachments. Small files with the same name and size that appear in three or more release package directories carrying codes also count as junk evidence.
- Evidence from promotional names, directories, and creator locations is shared across file types; videos also consider duration, size, and longer versions with the same code. Plot words don't count as advertising evidence.
- Failed tasks keep their checkpoints and issue records, and a retry reuses registered assets, measurements, and organize logs. If metadata or organizing fails, follow-up tasks for that download aren't dispatched. If every metadata fetch issue is source rate limiting or access denial, the rest of the metadata is still written and files are still organized; the task is recorded as completed with a note on which items need to be fetched again after the source recovers.

Check order for each flow:

| Flow | Check and processing order |
| --- | --- |
| Adding a library, full scan | Registration and companion file recognition → check by this run's directories → media probes allowed to read automatically → re-judge |
| Push discovery, single-file registration | Registration and companion file recognition → check that asset → media probes allowed to read automatically → re-judge |
| Cloud download | Write and bind the full video → check the download scope → probe and re-judge → fetch metadata and previews → re-judge → organize by template → dispatch follow-up tasks |
| Fill in metadata, fill in previews | Check the current scope → probe and re-judge → read local metadata and generate previews → refresh active assets → fetch applicable metadata online |
| Fetch metadata only | Check existing evidence → read companion metadata → re-judge → fetch online; doesn't read videos or extract frames |
| Manual organizing, maintenance scripts | Check before organizing and generating contact sheets; standalone probe scripts check before and after probing; organize previews and read-only inventories stay read-only |

## Playback fallback and transcoding

What the browser can play directly is played directly; when it can't, playback falls back step by step to heavier paths, and the original file is never changed. The browser probes its own decoding capability once in the page (HEVC Main profile, Main10, the `hev1` tag) and passes the result to the playback plan, and the server chooses direct play, remuxing, or transcoding accordingly ([ADR-0163](../adr/0163-browser-reports-decoding-capability.md)). Remote MP4 uses standard Range by default, and HLS is opt-in ([ADR-0016](../adr/0016-remote-mp4-default-range-hls-opt-in.md)).

Fallback order and criteria:

- For MP4, M4V, and MKV, first check whether the browser can play them directly: if the video is decodable (8-bit H.264, or HEVC that the browser reported support for), the audio track is AAC, MP3, Opus, FLAC, Vorbis, or absent, and timestamps aren't broken, the playback plan includes the original file URL with `original=1`. Browsers play AC-3 and DTS audio silently, and undecodable video often plays only sound or a black screen, without reporting an error, so the original file URL isn't offered in these cases.
- The player falls back through original file → HLS that keeps the video stream → HLS with the video re-encoded. It moves to the next option when the original file reports a decode or format error, or when time advances but not a single frame has been decoded; a fatal network error on a segment URL also drops one level. When a video played directly based on reported capabilities reaches the end of the chain, the player records that this browser can't decode it and switches to a plan that doesn't report capabilities. Each URL is tried only once.
- For `.ts`, `.m2ts`, and `.mts`, the encoding is probed before playback starts. If the browser can decode the video, the whole file is remuxed to MP4 (video copied, audio converted to AAC if it isn't AAC), and the output file name includes `-copy`; encodings the browser can't decode go through HLS transcoding. Remuxing waits for the entire file to be copied before playback starts.
- HLS for 8-bit H.264 video is cut at keyframes with the stream copied as is (MKV reads Cues, MP4 reads `stss`); AAC and MP3 audio tracks are copied too, and other audio tracks are converted to AAC separately. HEVC, other encodings, or files whose keyframes can't be read are re-encoded in 6-second segments. If the database has no duration, the duration from ffprobe is used for cutting; if the probe can't get it either, the original file is tried first, and otherwise playback falls back to whole-file conversion over Range.
- MP4 files with B-frames but no `ctts` have broken timestamps and aren't re-encoded. Instead, a rebuilt `moov` is stored as a `.mp4hdr` sidecar in the transcode directory, and `/stream` sends "the sidecar's header + the original file's media data" over Range. The display order must come from the frame `pts` of `ffprobe -ignore_editlist 1`, not from `pkt_dts`. Until the sidecar is computed, playback uses HLS transcoding, and each video is computed only once in the background. If a non-zero edit start exceeds the range the rebuild can compensate for, pre-roll can't be distinguished from trimming, so transcoding is kept.

Transcoding constraints:

- At most 2 whole-file transcodes and probes run at the same time. A single run lasts at most 1 hour, and the probe before first playback lasts at most 20 seconds. Closing the playback page cancels the corresponding tasks by session. Only one FFmpeg is started per segment.
- Keep streams whenever possible: H.264 (`yuv420p`, `yuvj420p`) video isn't re-encoded, and AAC audio is copied directly.
- The hardware backend handles device selection, a one-time synthetic frame probe, the order of command attempts, and failure fallback; probe results are shared by the whole-file and HLS services. Automatic mode tries hardware decode plus hardware encode, then software decode plus hardware encode, then all software. On Windows it probes NVENC, AMF, and QSV encoding in turn, and if none is available it uses D3D11VA decoding feeding libx264. Linux uses the first available VAAPI render node. macOS uses VideoToolbox and forbids system software encoding from posing as hardware. Actual capabilities depend on the device and the system and aren't inferred from the graphics card or chip model.
- AMF only accepts D3D11 devices on AMD graphics cards and is probed card by card by index: on hybrid graphics machines, the default index is often the other card. The full QSV hardware chain can't be built in Session 0, where Windows services and SSH run, so it is probed separately once; on failure it switches to D3D11VA decoding feeding QSV encoding. D3D11VA decoding is enabled only for H.264, HEVC, VP9, and AV1.
- AV1 hardware decoding explicitly uses FFmpeg's native `av1` decoder, and falls back to dav1d software decoding when the device doesn't support it.
- "Quality limit" only applies to re-encoded whole files and HLS segments: measured on the short side, video is scaled down only when it exceeds the limit, and peak bitrate is capped at the same time. Videos played directly or only remuxed keep their original quality. After a tier change, newly cached file names include the tier.
- Acceleration preferences for frame extraction and playback are saved separately in the local `media-processing.json` and don't affect each other. Saving applies to new tasks; valid caches already generated keep being used, and running FFmpeg processes aren't forcibly interrupted. A failed frame extraction falls back to software decoding within the same timeout budget; encoding format probes are cached by file size and modification time.
- `/api/media-processing`, `/api/thumbnail-jobs`, and `/api/configuration/*` only accept requests from the computer running Peach; other devices get 403 even when signed in. `PEACH_TRANSCODE_BACKEND` is for administrator diagnostics, and an explicit `software` keeps hardware disabled.
- The `/stream` used by card hover previews carries no playback session, so it can't be canceled and can't see the browser disconnect. If the source needs whole-file transcoding and there is no ready cache, it returns 415 directly without starting FFmpeg. The detail view and immersive mode play with a session.
- Range responses must listen for `http.disconnect` themselves (`streaming.BufferedFileResponse`): after uvicorn disconnects, `send()` returns silently, and Starlette's `FileResponse` doesn't listen for disconnects either. Without listening, every seek leaves behind a reader that reads the whole video. When an HLS segment request disconnects, the generation task for that request is canceled, the subprocess is terminated and awaited, and then the temporary segment is deleted; other requests in the same session aren't affected.
- On Windows, database paths only go through `abspath`, not `resolve()`: `resolve()` turns the drive letter of a cloud drive mount into UNC form, after which every playback request becomes several orders of magnitude slower.
- FFmpeg doesn't fall back to Stash's private directories; transcoding uses the same Range endpoint as ordinary playback.
- Player gestures use the browser's native Pointer Events, pointer capture, and `AbortSignal` to manage event lifecycles, without a gesture library; menus, native sliders, and buttons keep their own behavior.

## Coding constraints for the server and the frontend

- HTTP probes of the local service must set `trust_env=False`. Proxy clients set a system-wide HTTP proxy that httpx reads by default, so a probe of `127.0.0.1` gets sent into the proxy, the proxy returns 503, and a running service is judged as not running. `test_health_check_never_goes_through_a_proxy` guards the tray's health check, and any new health check must do the same.
- `peach serve` publishes a fixed mDNS host name per platform. The source code doesn't hard-code any home IP, and keeps `Zeroconf()` listening on all eligible network interfaces.
- FastAPI is the only web server. Don't bring back a parallel `http.server` or dynamically loaded legacy entry points.
- A long-running task may only stop Python and FFmpeg process trees that it owns and whose command lines match; ending every FFmpeg on the machine is forbidden. Before switching services, check ports 80, 443, and 8900 and the actual process ownership.
- Resource sync uses a background job and reports progress per source. Each directory is enumerated only once, directory metadata concurrency is fixed at 8, and the whole library isn't rerun.
- Per-Monitor V2 DPI must be enabled before any Win32 window is created. Normal operations don't pop up modal MessageBoxes; update checks run on a background thread and report through pystray's native non-modal notifications.
- Always pass the UTC time zone explicitly when creating an APScheduler scheduler: without it, APScheduler reads the machine's IANA time zone, and the scheduler can't be created when that can't be read.
- Metadata from the database must not be interpolated into inline JavaScript event attributes: an apostrophe in a label name causes a syntax error right away.
- The frontend API wrapper must check the HTTP status before returning JSON. On a read-only conflict, write endpoints return 409 with an error JSON; treating it as an ordinary success clears the selection and reloads. Bulk actions and detail feedback must keep the current selection and show the failure reason.
- Report verification results separately: static, unit, and API; desktop browser; 390×844 phone; and whether the production service has been restarted.

## Copy editing tool in source environments

When running from source, add `?edit` to the page URL to turn on text editing. Hovering shows the editable range; click text to edit it in place, press Enter or click elsewhere to save, and press Esc to cancel. Buttons and links use an input box placed over the text; Alt-click toggles a control so its text can be edited, and "Pause editing" lets you keep using the page.

- Saving writes directly back to the source: static copy is written back to `web/index.html`, `frontend/src`, or the selected source in the library processing modules. When the same text appears in several places, you need to pick the source. Clearing static text deletes that piece of copy.
- Dynamic sentences from library processing show placeholders such as `{problems}`. You can only change the surrounding text and must keep every placeholder; this can't be used to change collection data.
- Before saving, the tool validates the source file digest, and backups go to `build/copy-editor/backups/`. React copy is built automatically in a temporary directory, and page assets are replaced only when the build output is complete; the log is in `build/copy-editor/build.log`. Python copy is applied by the source tray reloading the service. Before reloading, it checks whether tasks can be resumed, and while a task that can't be resumed is running, the reload is refused. If applying fails, the source change is kept and "Retry applying" is offered.
- "Export changes" only provides an extra record of the changes; it doesn't do the saving.
- The tool scripts are in `scripts/dev/` and aren't shipped as web assets; frozen release packages don't provide copy editing endpoints. On the demo site, `?edit` only saves a copy draft in the current browser, which you can export; ordinary visits don't apply drafts.
