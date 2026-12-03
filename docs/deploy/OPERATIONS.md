<!-- translated-from: docs/zh-CN/deploy/OPERATIONS.md sha256:22de32fa6a9f -->

# Daily use and maintenance

**English** · [简体中文](../zh-CN/deploy/OPERATIONS.md)

This document is for people who have already installed Peach and for deployers. It follows the order in which you use Peach: first-time setup, scanning and libraries, the settings page, long-running tasks, playback and transcoding, file organizing, storage sync and deletion, disk usage, backup and restore, upgrades, and uninstalling.

For installation, see [Windows installation](INSTALL_WINDOWS.md), [macOS installation](INSTALL_MACOS.md), [Docker deployment](DOCKER.md), and [Running from source](INSTALL_SOURCE.md). For the settings file, environment variables, the command line, and path mapping, see [Configuration reference](CONFIGURATION.md). For opening Peach from other devices, HTTPS certificates, and remote access, see [Network access](NETWORK_ACCESS.md). If Peach doesn't open, the settings file is corrupted, or you need to export a diagnostic report, see [Troubleshooting](../guide/TROUBLESHOOTING.md). For internals, see [Runtime internals](../dev/RUNTIME_INTERNALS.md). For releases and builds, see [Releasing](../maintain/RELEASING.md) and [Building](../maintain/BUILDING.md).

This document says "database" for Peach's local database, as the English interface does, for example **Automatic database backups**. The Chinese interface calls it the ledger (账本).

## First-time setup page

You can open Peach for the first time in two ways. Both give the same result:

- **Tray (recommended)**: Run the tray app. Your browser opens the first-time setup page.
- **Terminal**: Run `peach init` and answer the prompts. See [peach init](CONFIGURATION.md#peach-init).

Both ways create the data directory, prepare the database, generate a local certificate and an access token, and write the settings file. For first-time setup in Docker, see [Docker deployment](DOCKER.md#first-time-setup).

First-time setup has four steps: welcome, media directories, access, and review. Going back to a previous step keeps what you entered. If validation fails on submit, the page returns to the step that needs fixing. The page asks for the following:

1. **Media directories**: Grouped by library. For each library, you can set a name, an icon, a color, and a processing mode, and add multiple folders. **Choose directory** opens the system folder picker. You can also choose **Add libraries later**.
2. **Data directory**: The database, covers, previews, and caches are stored here. A large collection can take up tens of GB. On Windows, the default is `%LOCALAPPDATA%\Peach\peach-data` on the system drive. If the system drive is short on space, choose a folder on another drive. After installation, you can also [move it](#move-the-data-directory) from the settings page.
3. **Access**: **This device only** or **Devices on the same LAN**.
4. **Peach proxy**: Follow system, direct, or a custom HTTP/SOCKS proxy. It's used for fetching metadata, covers, and tool downloads. **Advanced** also has the port and the LAN name. In Docker, if you enter a loopback proxy address, the page tells you to use a host address that the container can reach instead.
5. **Access password** (optional): If you leave it empty, any device that can reach Peach can enter without signing in. For the rules, see the [Security policy](../../SECURITY.md).
6. **Whether to scan now** and diagnostic feedback. If you chose to add libraries later, no scan starts. On the review step, **Join the collection and preference study** is off by default. For details, see [Collection and preference study](../guide/DIAGNOSTICS.md#collection-and-preference-study).

If the first-time setup page appears even though you already have a collection, choose **Use existing data** on the welcome step to reconnect to your original data directory. See [Where the settings file is](CONFIGURATION.md#where-the-settings-file-is).

The first-time setup page is served by a temporary service that listens only on the local loopback address (default port 8900), so you can open it only on the computer that runs Peach. After a successful submit, the tray switches to the regular service automatically. You don't need to restart the tray.

After you submit, Peach opens and a hint next to the compass button in the top toolbar says "Open the guided tour here". The **Get started** tab of the tour window lists steps such as connecting media folders, checking the first scan, and opening your library. You can follow them or end the tour right away. Tour progress is saved in Peach and shared by all devices. See [Guided tour](../guide/INTERFACE.md#guided-tour). If you chose to import browser history, the Taste page opens first.

## Scanning and libraries

### Scan a directory

For everyday scanning, use **Manage → Library tools → Scan & fetch**. In a terminal, `peach scan <source ID> [root directory]` registers the files in a directory into the database. A scan only adds records and refreshes sizes and modification times. It doesn't change manually confirmed information or delete records.

- Without a root directory, the scan covers every directory declared for this source in the settings.
- With a root directory, it must be inside one of the declared directories (inside the actual directory on macOS and Linux). Otherwise the scan is rejected, because the registered paths couldn't be converted back to local paths. See [Path mapping](CONFIGURATION.md#path-mapping).
- If a command-line scan is interrupted, run it again with the same source and root directory to continue. After a full scan finishes, the next scan checks the whole directory again.
- If a directory has a purpose set and **Apply to new files** is on, newly registered files are classified by the nearest rule. Existing conflicts are kept. See [Directory browsing](../guide/DIRECTORY_BROWSING.md).

Scans skip the recycle bins, snapshots, and metadata directories that NAS systems and operating systems create. Matching uses the full directory name, for example Synology's `@eaDir`, `#recycle`, and `#snapshot`; QNAP's `@Recycle` and `.@__thumb`; TrueNAS's `.zfs`; NetApp's `.snapshot`; fnOS's `.@#local`; macOS's `.Spotlight-V100` and `.Trashes`; Windows's `System Volume Information` and `$Recycle.Bin`; and Linux's `.Trash-<UID>`. System files such as `._xxx`, `.DS_Store`, `Thumbs.db`, and `desktop.ini` aren't registered either. Peach doesn't treat every directory that starts with `@` or a dot as a system directory: `@creator/movie.mp4` and `.hidden.mp4` are registered as usual.

### Sync options

The main button on the scan and fetch card is **Sync new files**. It lists the directories, registers files that aren't in the database yet, and fills in metadata and previews only for new and pending videos. It doesn't read file attributes again for paths that are already registered, and it doesn't fetch existing videos again. It still has to list the directories, and it doesn't replace the check for deleted files (see [Storage sync](#storage-sync)).

**More sync options**, next to the main button, has two groups:

- **Routine sync**: For example **Sync new files**, **Fill in pending videos**, and **Scan this directory only**. **Fill in pending videos** handles only videos that are registered but not fully processed; images, companion files, and duplicate registrations don't count. The scope of each run is fixed when it starts; videos added later wait for the next run. **Scan this directory only** starts from the root directory of the current library, goes into the folder you specify, and scans it and its subfolders. When you pause and resume, it keeps the original directory.
- **Library maintenance**: Checks all files and reuses existing metadata and previews. You can also run scanning, metadata fill-in, cover fill-in, or preview fill-in on its own.

A source being offline doesn't mean its files were deleted.

### Automatic discovery of new files

If you have never saved push discovery settings, local file monitoring is on by default. CloudDrive new-file notifications need separate setup; see [CloudDrive configuration and tuning](../guide/CLOUDDRIVE.md#have-new-files-on-the-cloud-drive-added-automatically). A setting you have explicitly turned off stays off.

- Local monitoring uses system file events. When idle, it waits for events and doesn't walk the media directories on a schedule. Network drives aren't monitored recursively.
- Paths that Peach was notified about but that were still being written continue registration after a restart.
- Files added without a notification, or while the service was stopped, aren't scanned automatically. Use **Sync new files** to catch up.

When push discovery registers a new video, or a cloud download is imported and organized, open Peach pages show a notice. Select **Open** to go to that video. The notice can be up to 10 seconds late. Videos registered by a scan, **Sync new files**, or a bulk fill-in don't trigger a notice. If a cloud download task exists for the same code, the notice appears once more after it is organized. When 3 or more videos arrive in one round, they're combined into one notice. Notices are kept only in the service process's memory and aren't shown again after a restart.

### Recognition after renaming and moving

Local move events and recorded file identities let a video keep its original ID, manual metadata, and personal records after it is renamed or moved within the same disk. In the following cases, Peach can't treat a file as the original video just because it has the same name or size: older records that don't have a file identity yet, moves that happened while Peach was stopped, and copies across disks. Copies whose old paths still exist and hard links are registered separately.

If a video was re-encoded during renaming and its file identity no longer matches, the scan matches it back by code (release ID). If the same media directory has only one video in the library with this code, its old file no longer exists, and the new file's directory has only this one video with the same code, the new file takes over the original record and its tags, cover, and personal records. Duration and resolution are probed again ([ADR-0131](../adr/0131-scan-relocates-missing-row-by-code.md)).

### Code recognition rules

File names don't have to contain only the code. If the code is followed by a title, an actress name, or a subtitle note (`CAWD-987 片名`, `GVH-520【中文字幕】片名`, where 片名 means "title" and 中文字幕 means "Chinese subtitles"), Peach takes the first "label-serial number of at least three digits" segment in the file name. FC2 product numbers (`+++ FC2-PPV-1234567 片名 前編`) are recognized anywhere in the file name.

For names the built-in rules can't recognize, go to **Library → Code recognition** on the settings page and write one regular expression per line:

- Patterns search the full file name and are case-insensitive.
- Put the code in the named group `(?<code>…)`. Without a named group, Peach uses the first parenthesized group. The captured part must still match the code format.
- Rules are stored in the database and shared by all devices. Syntax is checked when you save.
- If a file already has a code, the existing code wins. If it has none yet, custom rules are tried first, then the built-in rules.

### Estimates before scanning

Before a scan starts, a dialog shows the number of video files, the number of JAV files that can be recognized from file names or existing metadata, and the number of distinct titles after removing duplicates. Directories with no registered videos yet are counted in batches. Counting only recognizes names; it doesn't open media content or write to the database. You can start the scan while counting is still running, and closing the dialog stops counting the remaining batches. The first count on a cloud drive takes as long as the mount tool needs to list directories. JAV files without a code in the file name can be recognized only after their companion metadata is read. **Manage libraries** in the lower right closes the dialog and opens library settings.

The fetch estimate shows the expected new disk usage for metadata and previews, the peak size of temporary files, and the free space on each output disk. Each disk also keeps 1 GiB as a working margin. When space is short, the estimate shows the shortfall. When capacity can't be read, it shows **Unavailable**. The cache and read-ahead of cloud drive mounts can't be measured accurately, so they get a separate notice.

Before it starts, the scan and fetch card shows the expected data usage. While running, it shows the data used so far and the expected total, and you can expand it to see per-drive details. Metadata downloads are de-duplicated by code and exclude fields that are already complete, usable covers, and valid caches. Cloud drive reads are summed separately per data proxy of the corresponding CloudDrive account. Local disk reads don't count as network traffic. Mount reads are affected by caching and read-ahead, and traffic from the browser and external fetchers can't be fully counted, so treat the numbers only as estimates. Pausing and restarting keep the running total for the same task.

### Media directory online status

Peach checks in the background whether each media directory can be read: about every 10 minutes when healthy, and about every minute after a failure. A directory is marked as failed only after two consecutive failures. The failure notice says whether Peach has no permission to read, the directory doesn't exist, the target isn't a directory, or reading the directory failed. **Refresh status** in the failure panel reads the latest result. Actual playback and scans still check the directory immediately. Mount failures appear in the tray and in `/healthz` and don't trigger a service restart.

## Settings page

Open it from **Settings** in the Manage menu or the preferences dialog, or from **Settings** in the tray menu. The address is `/settings/library` (`/configuration` also redirects here). The page has five groups: **Library**, **Feeds**, **Downloads**, **Network**, and **Maintenance**:

- Source credentials, metadata sites, and resource search indexers are under **Feeds**. You can also open fetch sources and sign-in status from here. See [Sources](../guide/SOURCES.md).
- The local port, access password, access token, and remote access are under **Network**. See [Network access](NETWORK_ACCESS.md).
- Disk usage, database backups, retention, auto-repair, runtime info, and uninstalling are under **Maintenance**.
- Media repair is on the **Library tools** page. Subscription feeds are on the **JAV subscriptions** tab of the **Subscriptions** page (for how the work is divided, see [ADR-0050](../adr/0050-settings-modal-holds-values-pages-hold-work.md)).

Local-only restrictions:

- In a desktop deployment, you can change these settings only on the computer that runs Peach, and only when the service is managed by the tray. Other devices don't have this item in the Manage menu; their preferences say which computer to use. For which origins Linux headless and Docker deployments accept management requests from, see the [Security policy](../../SECURITY.md#threat-model).
- On this computer, you can open the settings page with the configured `.local` name, a loopback address, or the IP the service is bound to. Peach decides whether a request is local by the IP addresses at both ends of the connection.
- **Choose directory** opens the system folder picker (Windows File Explorer, macOS Finder) on the computer that runs Peach. It's also available only locally.
- After you save, the tray reloads the settings and the local service restarts. Videos that are playing are interrupted. If scan and fetch tasks are running, Peach asks you to confirm first. See [What happens to tasks during a restart](#what-happens-to-tasks-during-a-restart).

### Libraries

Each library can have a color and a processing mode:

- **Color**: Adds a light tint to this library's cards and list rows. No tint by default.
- **Processing**: **Fill in automatically** fetches whatever is missing online. **Local only** reads only local NFO files and images in the same directory; it still reads video information and generates contact sheets, but doesn't fetch metadata, covers, or people images online. **Custom** lets you choose each step. Scheduled scans, incremental imports, and retries all follow the processing mode of the library the video belongs to ([ADR-0116](../adr/0116-library-processing-policy.md)).

If a directory has moved, choose **Relocate this directory and keep file records**. To add a separate directory, choose **Add as another directory**. For the rules, see [Libraries and storage roots](CONFIGURATION.md#libraries-and-storage-roots).

### CloudDrive proxy

**CloudDrive proxy** in library settings shows only the CloudDrive accounts used by libraries you've added, matched by mount point or push path prefix. Libraries that share the same account are grouped together. The API proxy is used to list directories and query file information. The data proxy is used to read videos and their companion files.

- First, save the CloudDrive2 address and API token in the download settings. The token needs the "view cloud drives" permission. Saving also needs the "modify cloud drives" permission, and detecting mount points automatically needs the "view mount points" permission.
- Peach reads the current CloudDrive configuration when you open the page, switch back to it, or select **Reload**. If you have unsaved edits, switching back to the page doesn't overwrite the form.
- Saving writes to CloudDrive immediately and reads the result back to confirm. It also affects everyone else who uses this account. Proxy passwords aren't shown. Leave the field empty to keep the current password, or select the checkbox to clear it.
- Before saving, Peach checks whether someone else changed the account configuration. The CloudDrive API doesn't support atomic writes, so a conflict is still possible if another client changes it between the check and the save. If the request times out or the read-back fails, select **Reload** to check first. Peach doesn't resend automatically.
- Choosing HTTP or SOCKS5 only means a proxy entry point is configured. Which node is used and how traffic is billed depend on the proxy tool's own rules. Proxy data usage protection limits automatic video reads; it doesn't decide how the cloud drive connects.

For CloudDrive mount, cache, and read settings, see [CloudDrive configuration and tuning](../guide/CLOUDDRIVE.md).

### Common local settings

- **Maintenance → Startup**: **Launch Peach at startup**, **Start only the tray, without opening the web app**, and **Create a desktop shortcut**.
- **Network → Peach proxy**: Follow system, direct, or a custom address. External HTTP requests and fetch sources set to **Peach proxy** share this setting; sources set to **Direct** connect directly. After you save, new connections use the new setting; existing tasks and long-lived connections keep the configuration they were created with. For coverage, see [Sources](../guide/SOURCES.md).
- **Actress names** under **JAV**: **Chinese (translated)**, **Original Japanese**, **English (romanized)**, **Japanese (local language)**, or **Local language (Japanese)**, for example "楓カレン（枫花恋）". The local language follows the interface language; if a name has no form in that language, the original is shown. This preference is stored in the database, so other devices read the same setting. Switching changes only the display. It doesn't change people's names, the original text of aliases, or video credits. Manually added aliases are listed as entered.

## Long-running tasks

Time-consuming work such as scanning, fetching, preview generation, and repairs is listed in **Tasks**. File header repairs triggered during playback, metadata reads on the Discover page, and diagnostic exports appear there too.

### Pause, resume, and cancel

- Tasks that run locally can be paused (**Pause**), resumed (**Resume**), and canceled (**Cancel**). While the current step hasn't stopped yet, the task shows **Pausing**. Paused time doesn't count toward processing timeouts.
- Resuming continues the original task. Canceling waits for the current step to exit, then shows **Canceled**; completed results are kept and later work stops. An action on a parent task applies to all of its follow-up tasks, including ones not expanded in the list.
- Commit steps such as file replacement finish completely before Peach responds to pause or cancel.
- Cloud downloads run remotely. Which actions are available depends on what the channel actually supports.
- **Cancel task** on the scan and fetch card works the same as canceling in Tasks. Registered videos, metadata, previews, and metadata waiting for confirmation are all kept. A canceled task doesn't resume automatically after a restart; the card shows **Last task canceled**, and you can start it again. When collection processing started from the command line is canceled, it exits with code 130.
- When external metadata or covers take too long during collection processing, the card and the task panel offer **Skip this video**: Peach moves to the next video once the current request ends. Results already obtained are kept, and skipped videos go to a retry list.

### Resuming after interruption

Background tasks save their progress locally. These include scanning, reading companion metadata, metadata fetching, previews, follow updates and history backfill, new-release subscriptions, Wanted searches, timeline thumbnails, media repair, link checks, file organizing and rollback, and storage checks and cleanup. After the service restarts, Peach reconnects to the same task record and continues the unfinished part:

- Tasks you paused stay paused. Tasks you explicitly canceled don't resume.
- Results that were saved successfully are reused. The batch of files, page, or video that wasn't saved at the time of interruption is redone. External requests can't resume from half a response.
- Failed, rate-limited, or not-obtained items keep their existing retry and cooldown rules. They aren't skipped as if they had succeeded.
- If a progress file is corrupted or a result file is missing, Peach reports the problem. Progress that was never saved can't be recovered.
- Immediate tasks that have no way to resume end when the service shuts down, so no queued task is left that can't continue.

### What happens to tasks during a restart

Saving library settings restarts Peach. If scan and fetch tasks are running, Peach asks you to confirm first:

- Tasks that run inside the service (started from the web app, on a schedule, or at startup) are interrupted by the restart and continue from where they stopped afterward. Paused tasks stay paused.
- Tasks started from the command line or the tray run in a separate process and aren't affected by the restart.
- If you select **Scan and fill in metadata after saving**, the new scan is queued after the current task.

If you sync while a task is still running, the card explains how the current task was started and that you need to wait for it to finish or cancel it.

### Progress and resource usage

Active tasks show blue CPU, purple GPU, and cyan network tags:

- CPU counts the computing capacity available on this machine as 100%, and includes the task's worker threads and child processes. On Linux and Docker, CPU affinity and container quotas are taken into account.
- GPU shows the usage of the busiest engine among the task's child processes. Windows uses system counters. Linux needs the graphics driver to report engine time, and Docker also needs the GPU device mapped and permission to read process information. On macOS, or when the value can't be read, the tag shows **Unavailable** and the reason.
- Network shows the observed download speed. Caching and read-ahead on mounts and SMB, and external requests that aren't metered, show **Unavailable** and aren't counted as zero.
- The first reading shows **Sampling**. When CPU or GPU reaches 50%, or downloads reach 10 MiB/s, the tag color deepens. This is only a hint. Canceled tasks show a red tag.

The scan and fetch progress panel in the lower-right corner can collapse its details, or you can close it with **Hide task notice**; background tasks keep running. The current browser tab remembers that you hid the panel for this task, so it stays hidden across refreshes, page changes, and pause and resume. To bring it back, select **Show progress panel** on the **Manage → Library tools → Scan & fetch** card. New tasks show the panel automatically. If a task finishes while the panel is hidden, you still get one completion notice, and failure details stay on the Library tools page. The task panel is hidden with its close button; dragging it doesn't collapse it.

### Issue list

Scan and fetch keep a result for each item. Single-item problems, such as a failed frame extraction for a file or a metadata request timeout, are added to the issue list, and processing continues with the other files and later stages. When everything ends, a task with problems shows **Finished; some items need attention**. You can view everything or retry only the unfinished items. Interruptions caused by errors in shared steps, such as saving state or the database, are shown separately.

- Each read of a media directory, NFO file, or companion image times out after 20 seconds. A timeout is recorded as a problem, and the current run doesn't keep rereading a directory that already failed. The contact sheet for a single video times out after 120 seconds; if it fails, processing continues with the next video and external metadata fetching.
- A pause by you, insufficient disk space, or a failure to save to the database or save results interrupts the task and keeps its progress. Directories that weren't registered successfully need to be scanned again. Problems with registered videos can be retried from the list.
- Videos without release metadata can still be browsed under **All content**. The JAV category filters by code and release metadata.
- If the same Windows path has multiple historical records in the database, the scan lists the path and record IDs in the issue list, and other files are imported as usual. Duplicate records need manual review; scanning again doesn't merge or delete them automatically.

A run's conclusion, the "won't ask again for 7 days" notes, the issue list, and the full log are collected in one notice. For a finished task, select **Export full issue list** next to the full log to download a JSON file with all records. If the task or records change during the export, the export stops; a canceled or failed export doesn't download a partial file. If the original problem records are missing, the notice suggests exporting the diagnostic log. **Archive** collapses the notice; the full log and task history are still kept. After archiving, a notice with **Undo** remains until you refresh the page.

## Playback and transcoding

Formats that the browser can play directly (such as common MP4 files) don't need extra software. The Windows installer, the macOS app, and the Docker image include FFmpeg, ffprobe, and untrunc. For source deployments, see [Media tools](INSTALL_SOURCE.md#media-tools). For the lookup order, see [Tool lookup order](CONFIGURATION.md#tool-lookup-order).

During playback:

- For formats the browser doesn't support, such as AVI and MKV, Peach converts the file to a compatible MP4 cache before playing it, and **doesn't change the original file**. Before the first playback, Peach probes the file for up to 20 seconds.
- For `.ts`, `.m2ts`, and `.mts`, Peach probes the codecs before playback starts. If the video is H.264 (`yuv420p`/`yuvj420p`), or HEVC that the browser says it can play, Peach remuxes the whole file into MP4 (the video is copied as is; audio that isn't AAC is converted to AAC). Playback starts only after the whole file is copied, and later plays use the cache directly. Other codecs use segmented transcoding.
- Streams are kept whenever possible: H.264 video isn't re-encoded, AAC audio is copied as is, and other audio is converted to AAC.
- When video must be re-encoded, automatic mode tries hardware decoding with hardware encoding, then software decoding with hardware encoding, then software only. On Windows, Peach tries NVIDIA (NVENC), AMD (AMF), and Intel (QSV); if none is available, it decodes with D3D11VA and encodes in software. On Linux, it uses an available VAAPI node. On macOS, it uses VideoToolbox. For VAAPI device mapping in Docker, see [Docker deployment](DOCKER.md#hardware-transcoding-amd--intel-vaapi).
- At most 2 transcodes or probes run at the same time, each for up to 1 hour. Closing the player page cancels its transcode.
- Hover previews on video cards don't start a transcode: if the source needs a full transcode and there's no cache yet, no preview plays. Playback on the detail page and in immersive mode ends the transcode when it closes.
- Videos from cloud sources (115, PikPak, 光鸭云盘 (Guangya Cloud), OneDrive, and other mounted cloud drives) play through the mount directories declared in the library. Whether a video plays is determined by actually opening a known video in Peach.

Playback and preview settings are under **Library** on the settings page. They're saved on the computer that runs Peach and can be changed only on that computer. Saving doesn't need a restart and applies to new tasks. Existing valid caches are still used, and transcodes in progress aren't interrupted.

- **Playback → Transcoding**: **Auto (hardware first)** or software. This controls only transcoding on the Peach server; when the browser plays a file directly, it chooses its own decoding method.
- **Playback → Quality limit**: **Original** by default; you can choose 1080p, 720p, or 480p, measured on the short side (720p for a vertical video means 720 wide). It applies only to videos that need re-encoding: Peach scales down only when the short side exceeds the limit, and caps the peak bitrate at 8, 4, or 2 Mbit/s respectively. Videos played directly or only remuxed stay at original quality. Changing the level generates a new cache; Original keeps using the existing cache.
- **Previews → Frame decoding**: **Auto (hardware first)** or software. It controls frame extraction for covers, contact sheets, and timelines, and falls back to software if hardware decoding fails. Scanning, reading NFO files, and probing duration don't depend on the GPU.

Video quality is classified by the long side of the display size: 3000 and above is 4K, 2000–2999 is 2K, 1800–1999 is 1080P, 1200–1799 is 720P, and everything else is low quality.

The player's progress bar can reuse existing Jellyfin Trickplay files, BIF files exported by Emby, Roku, or Plex, WebVTT image indexes, and HLS and DASH image tracks next to the video. These files are only read, never changed. If a usable preview already exists, Peach doesn't generate another one. For naming and read scope, see [Existing timeline previews](../dev/VIDEO_PREVIEWS.md).

### Loudness normalization

Turn on **Loudness normalization** in playback settings to use measurements for local videos and fully cached Following videos with a single mono or stereo audio track. When a file has no measurement, analysis starts after playback begins and the player applies the result smoothly as soon as it is ready. Changing the source or closing the player stops polling. Direct and compatibility playback use the same measurement for a given file version. Mounted cloud drives and partially cached online videos do not incur an extra read. Safari and browsers on iPhone and iPad play the original audio. External players use their own volume settings.

Peach measures the whole track with FFmpeg’s `ebur128` and applies a fixed gain with the Web Audio `GainNode`, preserving dynamics and the user’s volume setting. It targets −18 LUFS, caps the boost at 6 dB, and accounts for measurement precision when limiting true peaks to −2 dBTP. [Folia playback gain](https://folia-site.cielaniska.top/guide/settings#声音与设备) · [Spotify loudness normalization](https://support.spotify.com/us/artists/article/loudness-normalization/) · [WebKit native HLS audio limitation](https://bugs.webkit.org/show_bug.cgi?id=306493)

### Idle tasks

In settings, under **Background tasks**, choose the tasks and their allowed hours. The schedule follows the Peach host’s clock and can span midnight. A task can start after one minute without web playback activity while library processing is idle. New tasks stop starting when the window closes. Pending work stays queued. The queue also checks whether updates have paused work and whether sufficient disk space is available.

- **Loudness analysis** measures newly imported local videos and newly cached complete Following videos. Playback uses the same results. Playback or library processing interrupts an active measurement. The next idle period restarts that file’s measurement. The queue survives restarts.
- **Video previews** generate contact sheets and timeline thumbnails for newly imported local videos using the existing frame extraction and cache. An existing usable timeline is kept.
- **Image thumbnails** cover newly imported photos and new or updated covers and avatars. **Page preparation** uses the same caches as on-demand reads and can also run at startup.

## File organizing

Organizing actually renames or moves media files and updates their paths in the database to match. Sources in local directories, on SMB, and on mounted cloud drives can all be organized. If you only want to change which profiles videos belong to without touching files, use [Rosters](../guide/ROSTER.md#assign-videos-to-a-profile) or [directory purposes](../guide/DIRECTORY_BROWSING.md#set-a-directorys-purpose).

Go to **Manage → Library tools → Organize files**:

1. Choose **Storage to organize**. You can type a directory into the path box on the right. The folder button next to it opens a directory picker on the computer that runs Peach; when you're accessing remotely or the picker isn't available, type the path. An empty path means the whole source; a specified directory includes its subdirectories. The path must belong to the selected source, and switching sources clears the path.
2. Fill in a file name template and a directory template if needed, or pick a common combination under **Apply a template**. If both are empty, Peach only cleans up names. If you fill in a template, Peach also renames files or moves them into directories according to the template. The directory template starts from the specified path, or from the source root if the path is empty.
3. Select **Preview** to check the scope and the change for each file. After changing the path, source, or templates, preview again.
4. Select **Organize now**, check the scope in the confirmation dialog, and confirm.

Name cleanup removes decorative symbols, emoji, the replacement character `�`, private-use characters, and invisible characters. It keeps normal text, common punctuation, units, sequence numbers, and extensions. If cleanup can't produce a valid name, the original name is kept. Fully garbled names aren't guessed back.

### Write templates

The **File name template** sets the new file name; the extension stays the same. The **Directory template** sets which folder level the file goes into. Separate levels with `/`, and leave it empty to rename in place. Click a parameter under **Insert parameter** to insert its placeholder at the cursor. **Example path** shows the template's result live, using sample metadata.

| Placeholder | Value |
| --- | --- |
| `{code}` | Code |
| `{title}` | Title |
| `{studio}` | Label |
| `{series}` | Series |
| `{year}` | Release year |
| `{actors}` | Performers, up to the first 4, separated by the Chinese enumeration comma `、` |
| `{cd}` | Part number, detected from the original file name |
| `{mosaic}` | Censored or uncensored; has a value only when the video is confirmed to be uncensored |
| `{definition}` | Quality, by the shorter side of the picture: 4K, 1440p, 1080p, 720p, or 480p |

- Text in square brackets is left out entirely when a field inside it is empty. For example, `{code}[ {title}]` becomes just the code when there's no title.
- When a placeholder outside square brackets has no value, the file is skipped with the reason "Missing field".
- Placeholders use only confirmed metadata; metadata waiting for confirmation isn't used. Characters that Windows doesn't allow in names are replaced with `_`.
- Templates can't contain a drive letter, start with a separator, or contain `.` or `..`. File name templates can't contain directory separators; put levels in the directory template.
- When you confirm a run, Peach remembers both templates for that source and fills them in the next time you choose it. After a cloud download is imported, Peach organizes that video with the templates remembered for its source. Sources without remembered templates aren't organized, and PikPak cloud downloads aren't organized automatically either. qBittorrent downloads keep their original paths; see [Local download](../guide/LOCAL_DOWNLOAD.md).

### Preview and run

- **Preview** is read-only and changes neither files nor the database. The result shows how many files will be renamed or moved, how many already have their target names, and the reasons for skipping: storage not mounted, missing field, outside the storage root, target already exists, different drive, or path too long. The page lists only the first 8 rows; the full plan is in the plan CSV under `generated/` in the data directory.
- **Organize now** runs as a background task. You can follow its progress on the card and in **Tasks**. Before it runs, Peach backs up the database automatically; for how many backups are kept, see [Retention](#retention).
- A run first moves junk files in the organize scope with strong enough evidence to the trash, using the same rules as automatic quarantine in [Junk files](#junk-files), and then organizes the remaining files.
- Files are renamed or moved only within the same drive; items that would cross drives are skipped. Items whose target is taken or whose source file is gone at run time are reported separately and don't affect the other files. If writing to the database fails, Peach undoes that file's rename or move.

### Roll back the last batch

**Roll back last batch** moves the files from the most recent organize batch back to their original names and locations, and restores their paths in the database. Peach also backs up the database automatically before rolling back.

- After a batch is fully rolled back, selecting it again rolls back the batch before it. Peach keeps records of only the 5 most recent batches.
- Each automatic organize after a cloud download is imported also counts as a batch.
- Files that were renamed or moved by hand after organizing, or whose database path has since changed, are skipped during rollback, and the result reports how many rows couldn't be rolled back.
- Junk files moved to the trash during a run aren't restored by rollback. If needed, use **Restore** in the trash.
- Folders created during organizing remain after rollback.

### PikPak files

**Organize now** and **Roll back last batch** for PikPak check the cloud directories through CloudDrive2. Previewing alone doesn't need a CloudDrive2 connection. To prepare:

- In "Cloud path prefixes" under "Detect new files", configure exactly one prefix for each PikPak library directory. See [Have new files on the cloud drive added automatically](../guide/CLOUDDRIVE.md#have-new-files-on-the-cloud-drive-added-automatically).
- Save the CloudDrive2 URL and API token in "Downloads → Cloud download". The token's root directory must be `/`, and it must be able to access the WebDAV account behind this PikPak mount.

During a run:

- When both the file name and the directory change, Peach first renames the file in its original directory and then moves it into the target directory. It updates the path in the database only after the cloud confirms the file is in place. When the two directories temporarily look out of sync, Peach checks for up to 90 seconds after submitting.
- If the file's location is still unclear, the task stops and keeps its move records. It doesn't move the file again or update the database.
- If the previous PikPak organize still has files waiting for confirmation, a new organize is refused and you're asked to roll back the last batch first. **Roll back last batch** first handles the PikPak batch waiting for confirmation, then reverts the actual steps after confirming the cloud location.

## Storage sync and deletion

Before you act, make sure you know which operations delete files and which don't. For permanent deletion of media, a whole profile, or a large-scale cleanup, you must hold the action button for 2 seconds. Releasing it early cancels the action.

### Storage sync

After you reorganize directories in CloudDrive2 or a file manager, reconcile once manually under **Manage → Library tools → Storage sync**. Peach never silently deletes records in the background. This section requires at least one scannable source with a root directory configured.

- Reconciling has two steps: **Check files** first, then **Clean up dead entries**. The check only reads the disk and changes nothing. Per source, it reports records whose files are no longer on disk, empty folders, and unreadable directories, plus caches that are no longer referenced.
- Offline sources are skipped entirely. If a directory can't be read, its records are kept and the result reports it.
- With a large collection, the check takes a long time. It runs as a background task and reports progress source by source.
- **After you confirm cleanup, records whose files are no longer on disk fall into two groups.** Records with personal records (likes, ratings, Watch later, playlists, watch history, Find a better version) are marked as gone and kept; when a new version is imported, Peach reconnects these records by location, code, or "creator + file name + duration". **All other records are deleted permanently, including those in the trash. They don't go to the trash and can't be recovered.** The check report lists the two counts separately, and the confirmation dialog states which group can't be undone ([ADR-0087](../adr/0087-vanished-files-keep-personal-records.md)). Before deleting, Peach confirms again for each record that the file is really gone. Records whose files have reappeared are kept and listed in the result.
- Cleanup uses only the result of the most recent check. Running the check again makes the previous result expire. After the service restarts, previous checks and confirmations expire, and you need to check and confirm again.
- Empty folders are deleted from the deepest level up. The root directory of each source is kept. Empty directories on CloudDrive whose contents can't be listed also count as empty.
- Only generated files that no item in the collection references anymore are cleaned up: snapshots, posters, photo thumbnails, transcode caches, playback segments, per-file avatars, and shared covers by code. Avatars and logos for actress and other profiles, fetch evidence, and review CSV files aren't cleaned up automatically. Only caches in the data directory of the current database are cleaned up; everything outside it is skipped.
- Each cleanup leaves a **Resource sync cleanup** record in Tasks.

**Library tools → Missing files** lists all gone entries and the personal records they carry. You can manually reconnect an entry to a file or delete it completely. Complete deletion can't be undone.

**Sync deletions** in video details checks only that one directory: missing records with personal records are marked as gone, and the rest move to the trash. Both can be undone within 8 seconds.

### Trash

- Items moved to the trash can be restored with **Restore** in the trash.
- **Selecting items and choosing Delete permanently in the trash, or choosing Empty trash, permanently deletes the media files and their collection records. They can't be recovered.**
- Media on rclone FUSE mounts is deleted directly, because some backends turn a remote rename into a copy. If the media was deleted but writing to the database failed, the trash record is kept; emptying the trash again removes this leftover record. Remote deletions that have completed can't be rolled back.
- The 115 remote mount built into the fnOS file manager shows up as `fuse.rclone` in the Linux mount table, so the previous item applies to it too. rclone here is the underlying file system type of that environment. It doesn't mean rclone, CloudDrive2, or OpenList is deployed separately.

### Other ways to delete

- When you delete a person's profile, the dialog offers three scopes: **Delete profiles only**, **Move videos to trash**, and **Delete everything**.
- **Library tools → Bulk delete** lets you select actresses and permanently delete their linked videos. A file with several performers counts once and disappears from the works of every linked person. Actress profiles, photos, and other people's separate videos are kept. Confirm the scope before you run it. If links or paths change after the list is generated, the deletion is refused.

### Junk files

**Manage → Junk files** reviews promotional videos, promotional images, URL text files, and other bundled files in your configured media sources. Online URLs aren't included. Full processing, metadata fill-in, and preview fill-in check existing or newly generated contact sheets in the background for promotional text, QR codes, and domain names, then combine this with the original file name, directory, duration, size, and the main video in the same directory to make a judgment.

- Files judged as junk are only moved to the trash, never deleted directly. Most go to manual review; only files with strong enough evidence are moved to the trash automatically.
- **Not junk** records the judgment for this file (you can undo it), and the file appears in the **Excluded** view. The judgment applies only to this one file; it doesn't allowlist a whole domain or source. When you restore a file and confirm you want to keep it, you can also mark it **Not junk**.
- Automatic quarantine protects files with personal records such as manually kept, liked, watched, or playlisted; paired subtitles; files whose own name carries a video code; and the downloaded main video bound in this run. Items that have left the collection don't go into later fetching or organizing.
- If an image's file name can be parsed into a video code, covers and contact sheets are kept. If the file name also carries an explicit promotional phrase, it still goes through the junk check.
- FC2 bonus files such as `_sp` and `_gift` exist alongside the main video. Their shorter duration doesn't trigger the "full version with the same code exists" rule.
- A single watermark, domain name, or QR code, or structural hints such as short, small, or same size, aren't enough on their own to quarantine a file automatically. Subtitles and NFO files don't go into the junk queue. Plot terms don't count as evidence of advertising.
- In cloud download directories, files other than the main video whose names don't contain this video's code are judged as bundled download files: URL text files, images, and similar files may move straight to the trash; short videos need a measured value and a main video that's much longer; archives only go to review. Covers, screenshots, and split parts carrying this video's code, and video images such as `poster` and `fanart`, don't count as bundled files.

Text recognition on images runs locally: Windows uses the installed Chinese system OCR, macOS uses the system Vision framework, and Linux uses RapidOCR in a separate Python environment (preinstalled in Docker; source deployments prepare it on first use, see [Media tools](INSTALL_SOURCE.md#media-tools)). Files where recognition fails are kept for retry.

The junk check doesn't read media just for itself: frame extraction skips online sources, STRM, ISO, and directories with data usage protection on. Free cloud drive directories are handled like local ones. When you select **Fill in previews** for a single video on its card, Peach asks you to confirm for data-protected directories first, then reads only that one video. Full processing skips frame extraction when video previews are turned off.

## Disk usage and moving the data directory

**Maintenance → Disk usage** on the settings page lists the data directory, the free space on its disk, and, after you select **Measure usage**, the size of each kind of data. Measurement runs in the background; a data directory of tens of GB takes a minute or two, and progress is estimated from the file count of the last measurement. The result is a donut chart of each category's share, a disk usage bar (Peach, other files, free), and a list by category. Each category states what it is, whether it can be cleaned up, and why.

Categories that can be cleaned up have a checkbox at the start of the row. Select them and choose **Clean up selected**, or choose **Clean up all**:

| Category | What is cleaned up | Afterward |
| --- | --- | --- |
| Database backups | `ledger.pre-*.db` in `database/` and `generated/organize-backups/`; the most recent one in each location is kept | Can't be recovered. Cleanup is refused if the current database fails verification |
| Playback cache | Full transcodes in `generated/transcodes/`, and `generated/stream-segments/` | Regenerated on the next playback. Rebuilt file headers (`.mp4hdr`) are kept |
| Thumbnails | `generated/cover-thumbs/` and `generated/avatar-thumbs/` | Regenerated while browsing. If missing, the page shows the original image |
| Logs | Archived `*.until-*.log` and `crash-*.log` in `logs/` | Logs being written are kept |

Thumbnails are scaled down from local covers and avatars. Each computer generates its own, and they don't need backing up. Previews include contact sheets, posters, and progress bar previews generated from video frames. Rebuilding them requires reading the media again, so they're only measured. Metadata source snapshots are measured separately; Peach reuses them in later fetches. Imported metadata and browsing records, task and review records, media tools, and sign-in state are also only measured.

Follow fetch snapshots show their usage separately. Select **Review snapshots eligible for cleanup** to open **Repairs**, where you can see the expected space to free and confirm. Cleanup keeps the 3 most recent snapshots for each source, plus snapshots still referenced by follow entries.

### Retention

**Maintenance → Retention** decides how long two kinds of files are kept. The settings are saved on this computer:

- **Automatic database backups**: The most recent few are always kept. You can choose 2, 5, 10, or 20; the default is 5. Backups from the last 24 hours and backups newer than the current database are also kept; the rest are deleted automatically. Manual backups and the backups saved before a restore follow the same rule. Backups made before organizing and downloads are additionally limited to the 5 most recent.
- **Logs**: Logs not written to within the retention period are deleted whole. You can choose 30, 90, 183, or 365 days; the default is about six months. Logs still being written are archived by month and deleted after the retention period.

### Storage limits

**Storage limits** under **Maintenance** is on by default. Turning it off keeps all its settings, stops capacity checks and automatic cleanup, and leaves manual cleanup available.

- **Reserved disk space**: If empty, each disk reserves 5% of its total capacity, at least 1 GiB and at most 40 GiB.
- **Peach data limit** and **Peach cache limit**: Enter whole GiB. Leave empty for no total limit. These settings are saved on this computer and don't sync with the database.
- Over the limit, automatic cleanup deletes only artifacts that can be rebuilt: playback segments first, then transcoded copies, and finally thumbnails that can be regenerated from local covers and avatars. Within each kind, the least recently used go first. Files used in the last 10 minutes and files being written are skipped. Previews, downloaded covers and metadata, and external caches aren't cleaned up automatically. Original media, the database, manual metadata, original images, and backups are always kept.
- If usage is still over the limit after cleanup, Peach pauses only background tasks that make data grow, such as fetching, repairs, and frame extraction. Playback and browsing continue. Peach stops writing playback caches only when the disk that playback writes to drops below the reserved space. **Paused** on the settings page refers only to background tasks.
- If measurement fails or the external cache directory is unreachable, background tasks pause and playback continues.
- Steps in progress and the measurement interval can push usage briefly over the limit. Don't treat this setting as a file system quota.

External caches (such as CloudDrive's cache directory) are monitored by actual usage. Peach doesn't delete other programs' caches. If the external cache directory is empty, the page reads the cache directory using the saved CloudDrive address and token (the token needs the "view system settings" permission) and fills it into the form; save to apply. If the service is remote, the directory isn't accessible, or CloudDrive isn't configured, you can manually enter a directory that Peach can access. If the external cache directory moves, update the path here. If the old directory isn't accessible, protected writes pause; Peach doesn't use the free space of a parent directory instead. On a NAS, Peach can only get the free space of the file system that its process sees. That doesn't reflect the actual state of the storage pool, snapshots, or NAS user quotas.

### Move the data directory

**Change location** in **Disk usage** moves the whole data directory to another folder (in the interface, this step is called **Move data directory**). The installer, source runs started from the tray, and the headless service (`python -m peach.server`) all support it:

1. Measure usage first, then choose an empty folder (or create one). You can't choose a drive root, the program directory, a media directory, or a location that contains or is contained in the current data directory. For a move across disks, the target disk needs 1 GB more free space than the data directory.
2. After you confirm, Peach pauses background tasks, stops the service, and exits the tray. The headless service stops only the web service, and the supervisor process stays to do the move. On the same disk, the directory is renamed directly. Across disks, Windows copies with File Explorer (with progress and cancel), and macOS copies file by file. After copying, the file count and size are verified item by item.
3. Paths in the database that point to the data directory are changed to the new location. The default location and the original location each keep a `state/data-root.txt` that points to the new location. Startup at sign-in and the desktop icon are rewritten for the new location.
4. Peach reopens at the new location, and the data at the original location is then deleted. Paused tasks resume automatically.

If something fails:

- If it fails before renaming, Peach keeps using the original location. If it's interrupted after a same-disk rename, Peach verifies the database at the new location and completes the location records; if the records can't be written yet, Peach starts from the new location and retries at the next startup. The reason for the failure appears in **Disk usage**.
- If copying across disks fails, the part already copied to the new location is deleted.
- If some files at the original location can't be deleted, Peach lists their paths. After confirming the new location works, delete them manually.

When running from source, the default location is `peach-data` next to the project. The `state/data-root.txt` left at the original location makes both the default location and an explicit `PEACH_DATA_ROOT` follow to the new location. When you run `peach serve` directly, there's no supervisor process, so you can't move the data directory from the settings page. Instead, start Peach with the tray or the headless service; or quit Peach, move the data directory manually, and point `PEACH_DATA_ROOT` to the new location.

To move it manually, stop Peach first and keep everything in the data directory intact, including `state`, the database, manual metadata, and credentials. After moving, update `PEACH_DATA_ROOT` or `[directories]` in the settings file (for Docker, update the volume mapping), then start the service. Peach doesn't guess the new directory and doesn't rewrite media paths in the database. Disk usage is measured again after the move.

In Docker, the data directory is a volume mounted from the host. Moving it inside the container would leave the volume, and the data would be lost when the container is recreated. So the settings page doesn't offer the move; instead it lists the steps and commands for moving it on the host. See [Docker deployment](DOCKER.md#migrate-the-data-directory).

## Database backup and restore

**Maintenance → Backups** on the settings page lists every restorable database backup in `database/` and `generated/organize-backups/`, newest first. Each row shows the time, the origin (manual, or automatic and its purpose), and the size. For the rationale, see [ADR-0138](../adr/0138-user-triggered-ledger-backup-and-restore.md). Database backups don't include other files in the data directory. When switching devices or moving, keep the whole data directory.

- **Back up now**: Copies the current database in the background; progress also appears in Tasks. After copying, Peach runs a full integrity check. Only if it passes is the copy saved as `ledger.pre-manual-<time>.db`; a copy that fails is deleted. For how many are kept, see [Retention](#retention).
- **Restore**: Available only on the computer that writes to the database, and only when no other task is running in the data directory. After you confirm, Peach checks the backup's integrity and structure (backups from a newer version are refused; older ones are first upgraded to the current structure), saves the current database as `ledger.pre-restore-<time>.db`, and then replaces the current database with the backup. All later metadata, watch history, and review decisions are rolled back. You can't start new tasks during a restore. Task history in Tasks keeps the records from before the restore. When it's done, refresh the page to see the restored metadata.
- **Restore interrupted** (power loss, forced quit): The next time the service starts or you run `peach migrate upgrade`, Peach handles it first. If the current database is intact, it's kept. If it isn't, Peach completes the restore from the staging copy it already prepared. If the staging copy can't be used either, Peach falls back to the copy saved before the restore. The result appears in **Backups**.
- If the database is corrupted and the service can't read metadata, **Backups** still works. The restore runs in the background, and progress appears only on this page.
- After the service hits a database corruption error, it stops writing, and `/healthz?ready=1` returns 503. Writing is allowed again after the restored database passes the integrity check. If later tasks stopped during the failure, restart the service after the restore.

## What happens automatically after an upgrade

After you upgrade and start Peach, the computer that writes to the database does the following automatically. You don't need to start anything manually:

1. **Back up and migrate the database**. Before migrating, Peach backs up the whole database; this takes time proportional to the database size. During the migration, the web app still opens, and the top of the page shows **Updating the local database** with the backup progress. Content that needs the database can't be read for now. When it's done, Peach prompts you to refresh the page.
2. **Auto-repair**: Fixes local metadata and fills in background information according to the new version's rules. A database backup is also kept before processing. Manually entered values, review results, and manually confirmed names are protected. Items with identity conflicts keep their review records. Read-only computers don't perform these writes.

Auto-repair follows the library's processing mode, preview settings, and read cost: free sources can be processed automatically, and items that would use extra data are deferred. If a media directory can't be read or a metadata source is cooling down, the work is deferred and restarts automatically when the time comes. Failures are retried automatically at intervals and stop after five consecutive failures; you can retry under **Maintenance → Auto-repair**. When storage limits are hit, the whole batch pauses; select retry to continue processing. Tasks you canceled stay canceled. A normal upgrade doesn't require opening this panel. **Auto-repair** lets you download the local review records. For the design, see [ADR-0126](../adr/0126-upgrade-effective-repairs.md) and [ADR-0154](../adr/0154-upgrade-repair-item-state.md).

After you adjust the speed of auto-repair in Tasks, queued and later auto-repairs on the same computer use that speed, and it still applies after a restart. It doesn't change the default speed of other tasks. Without a separate adjustment, auto-repair uses the default speed for new tasks.

The app tells you when a new version is available, when an update is ready, and when the page needs a refresh. If you have never set automatic updates, Peach checks for a new version once a day. A setting you have explicitly turned off stays off. Downloading, restarting to install, and refreshing the page all happen as you choose and never interrupt what you're doing. The installer resumes background tasks only after the new program passes its startup checks. If installation fails, the original program, database, configuration, and task progress are restored.

For how to update on each platform, see [Windows installation](INSTALL_WINDOWS.md#update), [macOS installation](INSTALL_MACOS.md#update), [Docker deployment](DOCKER.md#updates-and-scope), and [Running from source](INSTALL_SOURCE.md#update).

## Uninstall

- Windows: See [Windows installation](INSTALL_WINDOWS.md#uninstall).
- macOS: See [macOS installation](INSTALL_MACOS.md#uninstall).
- Source deployment: See [Running from source](INSTALL_SOURCE.md#uninstall).
- Docker: See [Docker deployment](DOCKER.md).

No uninstall method deletes original media files. **Full uninstall** under **Maintenance → Uninstall Peach** on the settings page deletes the settings file, the settings backups Peach generated itself (`config.previous.toml`, `config.pre-media-identity.toml`, and backups named like `config.toml.<description>-<date>-<time>`), and the database, cache, credential, and other directories listed on the page. A manually copied `config.toml.bak` and other files Peach doesn't recognize are kept.
