<!-- translated-from: docs/zh-CN/deploy/INSTALL_WINDOWS.md sha256:8a90970869c3 -->

# Windows installation and first use

**English** · [简体中文](../zh-CN/deploy/INSTALL_WINDOWS.md)

This page is for anyone using the Peach installer or portable package on a Windows computer. It walks through download and verification, installation, first-time setup, opening Peach from other devices, updates, uninstalling, and reporting problems. The installer copies this page into the program folder as "开始使用.md", so all links here are full URLs. For macOS, see [macOS installation](https://github.com/peach-mitao/peach/blob/master/docs/deploy/INSTALL_MACOS.md). For NAS and Docker, see [Docker deployment](https://github.com/peach-mitao/peach/blob/master/docs/deploy/DOCKER.md). To run from source, see [Run from source](https://github.com/peach-mitao/peach/blob/master/docs/deploy/INSTALL_SOURCE.md).

## Choose a package

None of the three packages need a separate install of Python, Git, Node, or OpenSSL.

| File | Purpose |
| --- | --- |
| `Peach-<version>-windows-x64-setup.exe` | Full installer with all tools included; installs offline |
| `Peach-<version>-windows-x64-lite-setup.exe` | Lite installer; verifies and reuses existing tools, and downloads them automatically if they are missing or the wrong version |
| `Peach-<version>-windows-x64.zip` | Full portable package; extract it and run `Peach.exe` |

The lite installer first gathers and verifies the tools in a temporary folder, then stops the old program and installs. If a download fails, you can retry, and the existing installation stays in place. If a matching `tools-*.zip` is already next to the installer, it is verified and used directly.

## Get started

1. From [GitHub Releases](https://github.com/peach-mitao/peach/releases), download one of the packages and `SHA256SUMS.txt`.
2. Verify the hash: in PowerShell, run `Get-FileHash .\<downloaded file name>`. The result must match the corresponding line in `SHA256SUMS.txt` (case doesn't matter).
3. Installer: double-click it, choose an install folder, follow the prompts, and select "Launch Peach" on the last step. Portable package: right-click the ZIP file and choose **Extract All**. Keep the whole `Peach` folder; don't take out only `Peach.exe`. Then double-click `Peach.exe`.
4. Your browser opens the first-time setup page.
5. Add media folders (you can pick them with **Choose directory**), choose who can access Peach, whether to set an access password, and whether to scan right away, then submit.
6. After setup, Peach opens your library, and a hint next to the compass button in the top toolbar invites you to open the guided tour. You can follow it or end it right away.

The Windows packages aren't code-signed, so Windows may warn that the app is unrecognized. Before you decide to run it, make sure the file comes from this project's Releases page and its hash matches `SHA256SUMS.txt`.

**Open Peach** in the tray menu opens your library in the system default browser. If first-time setup isn't complete yet, it opens the setup page.

## Install folder and data directory

By default the installer installs to `%LOCALAPPDATA%\Programs\Peach`. You can choose another folder, and you don't need administrator rights. Both installers register an uninstall entry in the Start menu and in Windows Settings. The portable package runs from wherever you extract it.

Install folder requirements:

- The install folder and its parent folder must be writable by the current user; otherwise automatic updates can't work.
- You can choose an empty folder or an existing Peach install folder. It must not overlap with the data directory and must not go through a directory link.
- Upgrades use the existing install folder by default. To move it, uninstall while keeping your data, then install to the new folder.

For all three packages, data is stored by default in `%LOCALAPPDATA%\Peach\peach-data`, separate from the program folder. If you switch to another package, your settings and database carry over. During first-time setup you can move the **Data directory** to another drive, or set it with the environment variable `PEACH_DATA_ROOT`. To move a data directory that is already in use, go to **Maintenance > Disk usage** in Settings and click **Change location**. Peach quits, migrates the data, and reopens automatically. For rules and caveats, see [Storage and migrating the data directory](https://github.com/peach-mitao/peach/blob/master/docs/deploy/OPERATIONS.md#存储空间与迁移数据目录).

## After setup

### Change settings

Open **Settings** from the Manage menu or the preferences panel, or click **Settings** in the tray menu. There you can add or remove media folders, change the port, set an access password, and request a rescan.

- Saving settings restarts the local service, which interrupts any video that is playing.
- Before each save, the previous configuration is backed up as `config.previous.toml` in the data directory.
- When you change the port, the page checks for conflicts. If the port is in use, quit the program that uses it and try again.

### Configure metadata sources

1. After scanning finishes, open **Manage > Library tools** and click **Sources** on the **Scan & fetch** card.
2. For each source, choose a connection method: **Peach proxy** or **Direct**. HD sources usually need a proxy. **Peach proxy** uses the settings under **Network > Peach proxy** in Settings (follow system, direct, or a custom address; PAC isn't supported when following the system).
3. Click **Test connection**. DMM, r18.dev, JavDB, JavBus, and MGStage check the page and the image server separately, and the image check shows the actual pixel size. For sources without a fixed image host, the image item shows "Not checked".
4. Under **HD cover**, enter a code (release ID) that is already in your collection and click **Fetch cover**. The cover is replaced only if the new image decodes completely and has more pixels than the current cover. If fetching fails, the existing image is kept. If the same code was fetched successfully within the last 24 hours, the file already on this computer is used.
5. For sources that need cookies (for example FC2), choose **Paste cookie** or **Upload file**. Files can be Netscape-format `.txt`. Cookies are stored only on this computer and aren't shared between computers.

"Saved" only means the cookie was stored; it doesn't mean the sign-in is still valid. After you revoke it, fetching that needs sign-in for this source requires a new cookie. Cookies in your browser can't be imported directly; you can only paste them or upload a file. For each source's requirements, see [Sources](https://github.com/peach-mitao/peach/blob/master/docs/guide/SOURCES.md).

## Open Peach from other devices

If you chose **Only the computer running Peach** during first-time setup, you can open `http://127.0.0.1:<port>` only on this computer. If you chose **Devices on the same LAN**, phones, tablets, and computers on the same network can open `http://<name you set>.local:<port>`. The Windows packages use HTTP on the LAN, so traffic isn't encrypted; if other people use your LAN, set an access password. When Windows first asks for firewall permission, select only **Private networks**.

If other devices can't open Peach, first make sure both devices are on the same network and that the router doesn't have client isolation (AP isolation) turned on. For more troubleshooting, see [Troubleshooting](https://github.com/peach-mitao/peach/blob/master/docs/guide/TROUBLESHOOTING.md#其他设备打不开). For temporary access from the internet, see [Cloudflare remote access](https://github.com/peach-mitao/peach/blob/master/docs/deploy/NETWORK_ACCESS.md#cloudflare-公网入口). For more about access addresses, see [Network access](https://github.com/peach-mitao/peach/blob/master/docs/deploy/NETWORK_ACCESS.md). For access password and access token rules, see [Security](https://github.com/peach-mitao/peach/blob/master/SECURITY.md).

## Update

Go to **Maintenance > Updates and repairs** in Settings:

1. Click **Check for updates**. If a new version is available, **Download and install** appears.
2. Click **Download and install** and wait for the download, verification, extraction, and installation preparation to finish.
3. Click **Restart to install**.

You can also turn on **Check for new versions automatically** and **Download updates automatically**. After the download finishes, you still need to confirm the restart here.

You can also update by hand. You don't need to touch the data directory; the new version uses your existing settings when it starts:

- Installer: run the new installer directly. It first makes the running Peach quit, and after installation updates the local database if needed. The database backup from before the update is in the `database` folder of the data directory, with a file name starting with `ledger.pre-migrate-`.
- Portable package: first quit Peach from the tray, then extract the complete new version into a new folder. Don't replace only `Peach.exe`; the `_internal` folder next to it is also part of the program.

If you already have a collection but see the first-time setup page, click **Use existing data** and enter the `peach-data` folder that holds your collection. Once connected, Peach remembers that location and uses your original settings, database, and access password. If your deployment hasn't reached the collection yet, you can run the new installer first and then reconnect the existing folder.

## Uninstall

Go to **Maintenance > Uninstall Peach** in Settings. Uninstalling first quits Peach, then removes the program folder, startup entry, and desktop icon. If you installed with an installer, the Start menu entries and the uninstall entry in Windows Settings are removed too.

- Data is kept by default: settings, the local database, watch history, and cache all stay, so you can pick up where you left off if you reinstall.
- Selecting **Full uninstall** also deletes settings, the local database, watch history, credentials, and cache.
- Original media files are never deleted. A `config.toml.bak` that you copied by hand and other files Peach doesn't recognize are also kept.
- If the data directory is somewhere else, uses a directory link, or overlaps with a media folder, **Full uninstall** isn't available, and you need to clean up by hand using the folders listed on the page.
- If deletion fails because a file is in use, the dialog shows where the log is: `peach-uninstall.log` in the temporary folder, which lists the failed paths and the reasons.

If you installed with an installer, you can also uninstall Peach from **Apps > Installed apps** in Windows Settings. This only removes the program, Start menu entries, startup entry, and desktop icon, and keeps all data. To delete the data as well, use **Full uninstall** in Settings.

## Report a problem

When you click **Feedback** in the web app, browsers that support tab capture ask to share the current tab; other browsers take a screenshot of the current page.

If Peach fails to start, keep the full error dialog and find the `peach-support-*.zip` it mentions. If Peach runs, get a report from **Export diagnostics report** in the tray or **Download report** under **Diagnostics** in Settings. You can export it even before setup is complete. Before you send it, open the report and make sure it contains no private information you want to keep.

Include the version, operating system, steps you took, the expected result, and the actual result. For problems related to fetching metadata, also include the source, connection method, code, page state, and image pixel size. The version, data directory, and log folder are all shown under **Runtime** in Settings.

Before you send anything:

- Check the logs and remove personal paths and source URLs.
- Don't send the `secrets` folder, the database, cookies, or signed image URLs.

For what the diagnostics report contains and how it is redacted, see [Diagnostics and data sharing](https://github.com/peach-mitao/peach/blob/master/docs/guide/DIAGNOSTICS.md#诊断报告里有什么).

## Tools and licenses in the package

- **FFmpeg and ffprobe**: included in the full installer and the full portable package, in `tools\ffmpeg\bin` in the program folder; the lite installer gathers them during installation. Transcoding, media info probing, and thumbnails need no extra setup. These tools are called as separate processes and distributed under GPL-3.0-or-later. The tools folder contains the license, build configuration, source list, and SHA-256 hashes. The corresponding source, `ffmpeg-corresponding-source.zip`, is in the same Release as the app and contains the pinned source and build scripts for FFmpeg, x264, dav1d, nv-codec-headers, the AMF headers, and libvpl.
- **untrunc**: repairs MP4 files with a missing index, located at `tools\untrunc\untrunc.exe`. It needs a complete video with the same encoding parameters as a reference. It is built separately with a compatible FFmpeg library and distributed under GPL-2.0-or-later; the corresponding source is `untrunc-corresponding-source.zip` in the same Release.
- **Face models**: used for avatar framing and matching, located in `tools\face-models`, with the licenses for both models (YuNet under MIT, SFace under Apache-2.0). They work offline. If the models are deleted, quarantined by security software, or fail verification, Peach downloads them to the data directory instead. If the download fails, it shows a notice under **Needs attention** in **Tasks**, where you can retry right away.
- **Scraping runtime (amane)**: included in every Windows package and app update package, so you don't need to install Python, uv, or Git. The runtime folder includes the GPL-3.0 license, a source notice, the complete corresponding amane source, and the pinned certifi source.
- **cloudflared**: the `cloudflared.exe` used by Cloudflare remote access, verified with SHA-256 at packaging time. You don't need to install it separately.

`*-update.zip` is verified and installed by the Peach updater and can't be imported by hand. For a first installation, use either installer or the full portable package. `tools-*.zip` is handled by the updater or the lite installer as needed. To use your own FFmpeg or untrunc instead, see [Tool lookup order](https://github.com/peach-mitao/peach/blob/master/docs/deploy/CONFIGURATION.md#工具查找顺序). For the full list of third-party components, see [Third-party notices](https://github.com/peach-mitao/peach/blob/master/THIRD_PARTY_NOTICES.md).
