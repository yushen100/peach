<!-- translated-from: docs/zh-CN/guide/CLOUDDRIVE.md sha256:b0a8b30d1293 -->

# CloudDrive setup and tuning

**English** · [简体中文](../zh-CN/guide/CLOUDDRIVE.md)

This document is for people who mount a cloud drive as a local directory and let Peach scan and play from it. It covers how to add cloud drive directories, how to tune CloudDrive2 caching and reads, how to have new files on the cloud drive added to the library automatically, and how to use "Cloud download" to send magnet links to 115 or PikPak for offline download. For qBittorrent local downloads, see [Local download](LOCAL_DOWNLOAD.md). For mounts in Docker, see [Docker deployment](../deploy/DOCKER.md#data-and-media). For how paths map in the settings file, see [Path mapping](../deploy/CONFIGURATION.md#path-mapping).

Peach can read and write files on mounted 115, PikPak, Guangya Cloud (光鸭), and OneDrive, and on "Other mounted cloud drive". First use a mount tool such as CloudDrive2 or OpenList, or the system file system, to attach the cloud drive as a local directory, then let Peach scan it. The mount tool handles the platform account, write permissions, and the actual network connection. When a file operation fails, Peach shows the actual error.

Whether cloud drive playback stutters depends almost entirely on CloudDrive2's cache and read settings. When you choose a cloud drive source under "Library" in Settings, "CloudDrive setup help" appears, listing only starting values and where to enter them. This document adds the reasoning, conversions, and troubleshooting.

## Setup steps

1. In CloudDrive2, sign in to the cloud drive, create a mount point, and turn on "Auto mount on startup". For details, see the [CloudDrive official help](https://www.clouddrive2.com/help.html).
2. On Peach's first-run setup page, or under "Library" in Settings, add a folder and choose the actual cloud drive source. For a cloud drive that isn't listed, choose "Other mounted cloud drive". You can add several folders for the same source, but folders can't contain each other.
3. Enter the path:
   - Windows: enter the mounted drive letter path directly, for example `B:\`.
   - macOS, Linux: enter only the directory Peach actually reads, for example `/Volumes/CloudDrive/115`. Peach saves the path configuration the database needs automatically. When an existing directory moves, just change the library directory on that row.
   - Docker: enter only the directory inside the container, for example `/media/115`; you can't enter a host path the container can't reach. You also need to mount the actual directory into the container in Compose; see [Docker deployment](../deploy/DOCKER.md#configuration-file-and-paths).
4. Choose a "Read policy" for the new cloud drive directory: "Normal" or "Data saver" (see the next section). You also choose it for PikPak; which proxy is actually used is configured in the mount tool.
5. Click "Save settings", and Peach reloads the settings. The right side of each folder row shows whether it's online or offline; refresh the page to read it again.
6. Select the scan option and save, and Peach scans all online folders in turn, skipping offline ones. After a cloud drive is mounted again, select the scan option and save once more.

On Windows, Peach and CloudDrive2 must run as the same regular user. A program started with "Run as administrator" may not see drives mounted by the regular user.

When you choose a cloud drive source, the first-run setup page and Settings check whether this computer has CloudDrive2 and the mount driver it needs (WinFsp on Windows, macFUSE on macOS), and show download links if they're missing. A portable CloudDrive2 on the PATH is also detected. "Installed or not" and "mounted or not" are shown separately.

Other rules:

- When a cloud drive is offline, its configuration is still kept. When the drive letter roots or mount points of two folders overlap, the matching row shows an error.
- Saving settings doesn't change the source or path of files already in the library.
- The `peach init` prompts in the terminal can only add local folders. Add cloud drive sources on the first-run setup page or in Settings, or write them directly in the settings file.
- You only need to map video paths in the database to local library directories in the settings file when you reuse another Peach's database; for the syntax, see [Path mapping](../deploy/CONFIGURATION.md#path-mapping). When you only move a library directory, just change that row's directory in Settings.

### Cloud drive writes and known limitations

- Uploading, creating folders, renaming, and moving on Guangya Cloud need CloudDrive2 v1.1.0 or later, app write permission, and an active membership. Deleting and copying aren't available yet; see the [CloudDrive release notes](https://www.clouddrive2.com/download.html). OneDrive and other mounted sources also need the matching write permissions.
- When a 115 mount on Linux rejects the exclusive rename used by "Browse files", Peach confirms and performs move, rename, move to trash, and restore through CloudDrive2. This requires CloudDrive2 v1.1.0 or later, and a CloudDrive2 URL and API token saved in "Downloads → Cloud download", where the token has list, rename, and move permissions. When the token can see the mount point and the paths match on both sides, Peach links them automatically. When the mount paths inside and outside Docker differ, set the cloud path prefix for this library directory in [Detect new files](#have-new-files-on-the-cloud-drive-added-automatically).
- OneDrive account types and access paths vary, so being able to open the website doesn't mean downloads connect directly. Choose the read policy based on the actual path on the machine that runs the mount tool.

Peach's file organizing supports previewing, running, and rolling back by template, and cloud drive sources use the same entry as local directories; see [File organizing](../deploy/OPERATIONS.md#file-organizing). For PikPak, running and rolling back first check the cloud directories through CloudDrive2; for the preparation steps, see [PikPak files](../deploy/OPERATIONS.md#pikpak-files).

## Read policy and video previews

Choose the "Data saver" read policy for mounted directories where reads cost data. Peach doesn't read videos in such a directory automatically: syncing doesn't extract frames or generate previews, and video data is read only during playback. To fill in previews for videos there, confirm it separately when filling in, which uses data from that source; command-line batch jobs must pass `--allow-metered` explicitly. This setting doesn't change CloudDrive2 or OpenList proxies. Existing directories keep their current setting, and you can change them one by one in Settings.

Previews and timeline thumbnails are controlled separately by "Generate previews". When it's off, Peach can still register files, probe ordinary media it's allowed to read, and fetch local NFO and online metadata. Timeline thumbnails are off by default and are generated only after you choose an interval. STRM and ISO aren't included in background probing or frame extraction. STRM reads its HTTP(S) target only during playback, and ISO is handed to an external player.

## Three caches, three settings

CloudDrive2 has three kinds of cache, each set separately; changing one doesn't affect the other two. This is where effort is most easily wasted.

| Name | Uses | Purpose |
| --- | --- | --- |
| Buffer Cache | Memory | How long the blocks being read stay in memory |
| Disk cache | Disk | Stores blocks already read on disk, so the next read comes from disk |
| Folder cache | Disk | Downloads the content of a whole directory in advance |

If you only have hard disk drives, start with on-demand reads only. Turn on folder cache when you watch the same set of files repeatedly.

The cache size shown in your file manager is the logical size, not the disk space actually used.

## Cache limits and cleanup

Set the cache limit and cleanup method in CloudDrive2's "Settings". Choose LRU as the cleanup method, so the least recently used cache is deleted first when space runs low.

**Don't set the limit to 0.** With 0, the cache can grow to hundreds of GB; it can also exceed the limit when one is set, so check the actual usage.

Keep at least 40 GiB free on the system drive. After setting the values:

1. Reopen the settings page and confirm the values were saved.
2. After a while, check how much disk space actually went down. The number on the settings page doesn't always match actual usage, and that's often how overruns go unnoticed.

## Read length and threads

Change the read length and download threads in each cloud drive's own download settings.

- Start with a read length of 256 / 128 KB, which suits scanning, frame extraction, and seeking.
- If high-bitrate videos still buffer, try 512 / 256 KB. If opening speed, seeking, data usage, and playback don't improve, change it back.
- Start download threads at 2 everywhere. For 115, don't exceed the limit the client shows. For PikPak and WebDAV, use 4 only when you have bandwidth to spare and 4 is actually faster.
- Turn on direct links if you can, then play a video to confirm it still plays. For WebDAV, first confirm the server allows direct links. Don't copy 115's connection method to PikPak; configure PikPak with the access method CloudDrive2 currently offers.

Direct links and the proxy are two independent switches. When connections are slow, try both combinations and compare, rather than only checking whether the switch is on.

To see how much data a smaller read length saves, judge by actual data counters, not by scaling the read length.

## Bitrate and speed use different units

Video bitrate is measured in Mbps and download speed in MB/s. They differ by a factor of 8:

    Required MB/s = bitrate in Mbps ÷ 8

For example, an 80 Mbps video needs at least 10 MB/s. Leave headroom: playback counts as normal only when download speed stays above 15 MB/s.

While you watch, pause batch frame extraction first and close playback pages you aren't using. Start with 1–2 videos read by Peach at the same time.

## Where the starting values come from

The capacities and concurrency in "CloudDrive setup help" are estimated from the disk the cache is on and from memory. They're starting values, not measured fastest settings; adjust them based on actual usage and playback.

- A single 115 download's speed varies a lot with time and route, so one speed test can't serve as a baseline.
- The values you currently use are whatever the CloudDrive2 settings page shows.

Direct link and thread options depend on your installed CloudDrive2 version and the server's capabilities; see the [official help](https://www.clouddrive2.com/help.html), [cache docs](https://www.clouddrive2.com/features.html), and [release notes](https://www.clouddrive2.com/download.html).

## Have new files on the cloud drive added automatically

Peach doesn't watch cloud drive directories in real time, because every directory listing is a network request. If you want files newly saved to the cloud drive to appear in Peach right away, have CloudDrive2 notify Peach. Directories and sources come from the library settings; a fixed drive letter isn't required.

This notification (webhook) is a CloudDrive2 membership feature. Leaving it unconfigured doesn't affect other features: register new files on the cloud drive by clicking "Sync new files" in "Manage → Library tools → Scan & fetch".

1. Under "Detect new files" in the "Library" section of Settings, turn on "Import new files automatically" and "Receive CloudDrive2 notifications".
2. In "Cloud path prefixes", map the directory you see in CloudDrive2 to a library directory, for example `/115` to `B:\`.
3. Click "Save settings". The page generates a complete CloudDrive2 configuration with the address, endpoint, and secret already filled in.
4. Click "Copy config", then add an entry in CloudDrive2's "Settings → Webhooks", paste it, and save.

Notes:

- The address in the configuration is the LAN address of the computer running Peach, with the same scheme and port as the app service: the Windows package in LAN mode uses HTTP, and a service with TLS turned on uses HTTPS. Peach accepts notifications only from this computer and private networks; requests from the public internet are ignored.
- The edit box in the Windows version of CloudDrive2 corrupts line breaks when saving, and the list shows "Invalid". To fix this, save the configuration as a `.toml` file in `%LOCALAPPDATA%\CloudDrive.WinUI\webhooks\`, then restart CloudDrive2. "Refresh" on the Webhooks page doesn't reread this folder.
- CloudDrive2 sends notifications through its own proxy settings too, so the proxy must connect directly to LAN addresses.

To verify, put a video on the cloud drive; it should appear in Peach within a few seconds. If it doesn't, look at the status in Settings:

- The "Imported" count doesn't change: the notification didn't reach Peach. Check the address or secret.
- The count changes but the file doesn't appear: the "Cloud path prefixes" don't match.
- The CloudDrive2 list shows it as valid but no notifications are sent at all: first confirm that the CloudDrive2 account has a membership.

If the secret leaks or you want a new one, click "Rotate secret" in the same place, then copy and paste the configuration again.

## Cloud download: send magnet links to the cloud drive for offline download

Cloud download sends magnet links to 115 or PikPak to download on the cloud drive side, so files don't pass through this computer. Downloaded files land in the mounted directory and are registered through automatic detection from the previous section. If automatic detection isn't set up, click "Sync new files" to register them.

The settings are on two cards, "Cloud download" and "PikPak account", under "Downloads" in Settings. Tokens, refresh tokens, and saved passwords are stored only in the credentials file on this computer. They don't go into the settings file, aren't synced with settings, and aren't written to logs or the Peach database.

### Prepare 115: CloudDrive2 token and URL

115 tasks are submitted through the CloudDrive2 API.

1. In CloudDrive2's "Settings → API Tokens", generate a token and select permissions according to the table below.
2. On the "Cloud download" card, fill in "CloudDrive2 URL" and "CloudDrive2 API token".

| What you want to do | Permissions the token needs |
| --- | --- |
| Submit offline tasks | "Submit cloud download tasks" and "View cloud download tasks and quota" (required) |
| Cancel tasks in Peach | Also "Cancel cloud download tasks" |
| Create target directories in Peach | Also the create-folder permission |
| Cloud drive organizing | The token's root directory must be `/` |

For the CloudDrive2 URL, enter the service entry point, for example `http://127.0.0.1:19798`:

- The port must be an integer from 1 to 65535. Put IPv6 addresses in square brackets, for example `http://[::1]:19798`.
- When CloudDrive2 is on another device, enter that device's service address.
- When CloudDrive2 runs on this computer, you can leave it empty. The check tries `http://127.0.0.1:19798` (the standalone default) and then `http://127.0.0.1:29798` (common for the Windows desktop version), and fills in whichever responds first; it's stored only after you click "Save settings". If neither responds, it reports an error listing the addresses it tried. In that case, confirm CloudDrive2 is running, or enter its actual address.
- When the saved address is invalid, the card keeps the old value and the other valid settings, and shows a check hint. Correct it and save.

The token's root directory doesn't have to be `/`; it can be something like `/115open/Peach`. Peach still takes and saves full paths and converts them automatically when sending requests. The target directory must be under the token's root directory; otherwise the check reports "The token can only access…", and Peach doesn't submit or create anything.

### Prepare PikPak: sign in to your account

PikPak has no open API, so Peach connects directly using the web client's protocol. On the "PikPak account" card, sign in once with your account and password to get a sign-in token:

- If you select "Save password", Peach signs in again automatically when the session expires; if you don't, you need to come back to this card and sign in again.
- When sign-in triggers a verification check, the card shows a link to the verification page. Complete it in your browser, then come back and click "Sign in" again. Peach doesn't pass the check for you.

### Fill in target directories

- **115 target directory**: enter a path in the CloudDrive2 mount tree. This directory must be under one of the "Cloud path prefixes" in "Detect new files".
- **PikPak target directory**: enter a directory that already exists on the cloud drive, then in "Media directory for the PikPak root", choose which library directory the PikPak root maps to.
- **Max wait (hours)**: if the remote download hasn't finished after this long, the task is marked "Stalled", most likely because nobody is seeding. After that, Peach checks the remote side every 6 hours. Downloads that finish remotely within 7 days are imported as usual; after 7 days, Peach stops checking.

When a directory is left empty, Peach suggests one:

- 115 target directory empty: Peach checks each prefix in "Detect new files". If CloudDrive2 reports that a prefix is on a 115 drive (based on the cloud type CloudDrive2 reports, not the prefix's name), it suggests `<prefix>/云下载`. If there are several, it prefers the one whose library directory is declared as a 115 source. If no prefix is on 115, it asks you to register the 115 mount root in "Detect new files" first. When the target directory is empty and the prefix is above the token's root directory, the suggestion is the token's root directory itself.
- Media directory for the PikPak root empty, and PikPak is signed in or the account box has an account: if a prefix is the PikPak cloud root and its local directory is a declared PikPak source, Peach selects it. If it can't work one out, it asks you to choose from the dropdown or register one in "Detect new files". If you only use 115, Peach doesn't check or prompt about PikPak.
- Suggested directories and detected addresses are only filled into the form; they're stored only after you click "Save settings".

When you click "Save settings" and the 115 target directory exists, it's saved directly, and the card then reports whether it supports offline download and how much quota is left. If the directory doesn't exist, the other fields are saved as usual, this directory is filled back into the form and marked in red, and "Create this directory" appears next to it. Only clicking it creates the directory in CloudDrive2; after that, click "Save settings" again to store it. Saving without creating the directory or changing the path is blocked, and the field prompts you to create it first or change the path.

### Read the check results

The check only reads permissions, directories, and quota; it doesn't submit tasks. It runs at three times:

- When the URL and token are both saved, opening the card checks the saved configuration.
- After you click "Save settings", the result shows directly on the card.
- If you've changed the form and want to see the result before saving, click "Test connection" to recheck with the current values.

The result shows which offline permissions the token is missing, whether the target directory supports offline download, and how much 115 quota is left this month. When an optional part of the settings fails to load, that block shows "Unavailable" and "Reload" while the other parts keep working. If it keeps failing, export a diagnostic report; the report records the area that failed and a diagnostic ID.

### Submit and follow up

You submit from the cloud download dialog. "Search torrents" on each video in the JAV import page, "Submit magnet link" on that page, and "Search torrents" on the HD upgrade target card all open it in place, with the code and title filled in. Search by code or paste a magnet link, choose 115 or PikPak, confirm the target directory, and submit. Follow the progress of submitted tasks under "Cloud downloads" in "Tasks". When a task for the same magnet link (identified by infohash) already exists, Peach follows that task instead of submitting it again.

Task cards show the status and failure reason. You can cancel tasks running remotely, resubmit failed, canceled, and stalled tasks, and copy the magnet link from any card. A few rules:

- Each 115 submission uses one offline quota. Annual members get 1500 per month and monthly members 200, and resubmissions count too.
- Resources 115 flags as violations (error code 50038) aren't retried, and pasting the same magnet link later is rejected immediately.
- When CloudDrive2 or PikPak doesn't respond at submission time, the task shows "Waiting to resubmit", and Peach resubmits automatically at intervals starting at 30 seconds and up to 15 minutes. It's marked failed only if it hasn't been submitted within 1 hour. You can cancel while it waits.
- Before submitting, Peach drops trackers that can't be decoded or don't look like addresses, and keeps the other parameters as they are. Magnet links from torrent sites occasionally include garbled trackers; 115 reports 10004 "invalid link" for these, and sometimes creates no task without reporting an error.
- If the task never appears in the offline list within 15 minutes of submission and there's no file in the target directory, Peach reports "The downloader didn't accept the task". If it appeared in the list and later disappeared, Peach reports "The task was deleted from the downloader". Both are problems on the cloud drive side, and you can resubmit as is.
- When the API stops working, the task reports an error. Copy the magnet link and add it manually in the cloud drive client.

## Adding from the browser says no channel is available

The browser script's pairing token is used only to connect to Peach. The 115 or PikPak account, the download directory, and how it maps to the library still have to be configured in Peach.

1. Open "Settings → Library", add the mounted directory to the library, and choose the 115 or PikPak source you actually use. Confirm the directory is online.
2. Open "Settings → Downloads". For 115, enter the CloudDrive2 URL, API token, and target directory in "Cloud download", click "Test connection" to check permissions and the directory, then save. For PikPak, sign in under "PikPak account", then enter the target directory in "Cloud download" and choose the media directory for the PikPak root.
3. If you see "not linked to a cloud directory yet", go back to "Detect new files" in "Library" and check that the cloud path prefix maps to the library used for this download, and that the 115 download target is under both that prefix and the token's root directory. Files that were already downloaded can be registered with "Sync new files".
4. Go back to "Downloads → Add JAV from browser", choose the channel you just configured, and click "Enable and generate token"; if it's already enabled, click "Save channel and token". Paste the pairing information the page generates into the browser script.

When you add or change a channel, use "Test connection" first to confirm the configuration. The check only reads permissions, directories, and quota; it doesn't submit magnet links.
