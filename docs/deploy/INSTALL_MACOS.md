<!-- translated-from: docs/zh-CN/deploy/INSTALL_MACOS.md sha256:0396939ace9c -->

# macOS installer

**English** · [简体中文](../zh-CN/deploy/INSTALL_MACOS.md)

This page is for anyone using the Peach installer (DMG) on a Mac. It walks through downloading and installing, opening Peach for the first time, the menu bar, updates, uninstalling, and automatic recovery after an unexpected exit. For everyday use and maintenance, see [Everyday use and maintenance](OPERATIONS.md). To open Peach from other devices, see [Network access](NETWORK_ACCESS.md). To run from source, see [Run from source](INSTALL_SOURCE.md). How the installer is built is written for maintainers; see [Building](../maintain/BUILDING.md).

## Install and open for the first time

1. From [GitHub Releases](https://github.com/peach-mitao/peach/releases), download the DMG that matches your Mac's architecture: `arm64` for Apple Silicon, `x86_64` for Intel.
2. Open the DMG and drag `Peach.app` into **Applications**. When you're done, eject the mounted installer image, and keep only the copy in **Applications** for everyday use.
3. Remove the quarantine flag (see the next section), then open Peach.
4. Your browser opens the first-time setup page. Complete it by following [First-time setup page](OPERATIONS.md#first-time-setup-page).

The installer includes FFmpeg, untrunc, the face models, and cloudflared. It doesn't depend on Homebrew, and you don't need to install anything else. The DMG only distributes the app and doesn't install any system services.

Data is stored by default in `~/Library/Application Support/Peach/peach-data`. You can set a separate folder with the environment variable `PEACH_DATA_ROOT`.

### "Peach is damaged and can't be opened"

The installer uses a local ad-hoc signature, without a Developer ID signature or Apple notarization. When you download it through a browser or a chat app, the file gets a quarantine attribute. Recent versions of macOS then say "Peach is damaged and can't be opened", and **Open Anyway** doesn't appear in **Privacy & Security**.

After you drag the app into **Applications**, run the following command in **Terminal**, then open the app:

```sh
sudo /usr/bin/xattr -rd com.apple.quarantine "/Applications/Peach.app"
```

When prompted for a password, enter this Mac's login password. The screen shows no characters while you type.

- This command removes the quarantine flag from Peach only.
- After you drag in a new version by hand, run it again. New versions installed through in-app updates don't need it.
- The command uses the full path `/usr/bin/xattr` to avoid a Python wrapper with the same name. `sudo` handles the case where the app isn't owned by the current user.

### The first-time setup page doesn't appear

The first-time setup page appears only when there is no `config.toml` in the data directory. If Peach was installed on this Mac before, the app keeps the existing settings and opens the home page directly. To set it up again, quit Peach, move the whole `peach-data` folder somewhere else, then open Peach.

## Menu bar

After first-time setup, opening Peach from the menu bar, or opening the running Peach again from Finder, opens it in your default browser. The menu bar offers **Open Peach**, a status submenu, **Restart services**, **View logs**, **Export diagnostics report**, **Version and updates**, and **Quit Peach**. If first-time setup isn't complete yet, the first item is **Reopen setup**.

The status line shows only a short status and the number of alerts. Expand it to see each service and media source on its own line; long addresses and paths are shortened, and **View all settings** in the submenu opens Settings. After an alert goes away, the menu updates with the next health check.

When you click **Feedback**, browsers that support tab capture ask to share the current tab; when capture isn't available, Peach takes a screenshot of the current page.

## Update

### In-app updates

**Version and updates** > **Check for updates** in the menu bar:

1. Downloads the new version for this Mac's architecture and verifies the release signature.
2. After you confirm, has background tasks save their progress, stops the services Peach started, and quits Peach.
3. Replaces the app, removes the quarantine flag from the new app, and reopens it.

The **Auto-update** switch and **Check frequency** in Settings are synced to this scheduled check. Peach only checks automatically; it doesn't download and install automatically.

If [replication between two computers](CONFIGURATION.md#replication-between-two-computers) is on, this Mac is the read-only one, and the new version includes database schema changes that this Mac hasn't applied yet, the in-app update doesn't install. A notification explains that you need to update the computer that does the writing first.

Versions 0.53.0 and earlier have no in-app updates; replace the app by hand as described in the next section.

### Replace by hand

**Check for updates** in Settings recognizes only the DMG for this Mac's architecture and, when a new version is available, shows a download button for that DMG. After downloading, drag it into **Applications** to replace the old version in the same way; the data directory and settings are kept. Then remove the quarantine flag again as described in [the section above](#peach-is-damaged-and-cant-be-opened).

## Uninstall

1. In Settings, turn off **Startup**, then choose **Quit Peach** from the menu bar.
2. Move Peach from **Applications** to the Trash.
3. For a full uninstall, also delete the data directory listed under **Maintenance > Uninstall Peach** in Settings.

Original media files aren't in the data directory, so uninstalling doesn't touch them.

## Automatic recovery after an unexpected exit

After you turn on **Startup** in Settings, the menu bar Peach is managed by macOS launchd: it reopens automatically after a crash or a force quit, but not after a normal quit.

| How Peach exits | Reopens automatically? |
| --- | --- |
| **Quit Peach** from the menu | No |
| Log out or shut down | No |
| Another Peach is already running | No |
| Startup failure, such as an invalid settings file or a failed database migration; the reason is written to `logs/tray.log` in the data directory | No |
| Crash | Yes |
| Force quit in **Activity Monitor**, or ended with `kill` | Yes |

- If first-time setup isn't complete yet, the menu bar runs as usual and the same rules apply.
- If a menu action fails, an error panel appears: choose **Continue** to keep running, or **Quit**, which doesn't trigger an automatic reopen.
- A crash after Peach has been running for 30 seconds reopens it immediately. If it keeps crashing within 30 seconds of starting, it reopens at most once every 30 seconds, with no limit on the number of times.
- After reopening, the original startup settings apply: if **Start only the tray, without opening the web app** is off, the browser opens again.
- Peach's background services end together with the menu bar, and the reopened menu bar starts them again.

Automatic recovery covers only an instance that launchd started:

- If **Startup** is off, there is no automatic recovery.
- If you open `Peach.app` by double-clicking it in **Applications**, it isn't managed by launchd and you need to reopen it by hand after a crash. The instance opened by **Startup** at login has recovery. If you quit from the menu and then double-click to open it again, there is no recovery until the next login.

To stop it completely, choose **Quit Peach** from the menu, or run this in Terminal:

```sh
launchctl bootout gui/$(id -u)/io.github.longmeidao.peach.tray
```

### Apply startup item settings immediately

launchd uses the startup item loaded at login. The first time Peach starts after an upgrade, an old startup item that is already on gets the settings needed for automatic recovery added automatically. Saving **Startup** in Settings also rewrites the startup item. Either way, the change takes effect at the next login. To apply it immediately, quit from the menu first, then run:

```sh
launchctl bootout gui/$(id -u)/io.github.longmeidao.peach.tray
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/io.github.longmeidao.peach.tray.plist
```
