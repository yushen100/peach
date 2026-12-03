<!-- translated-from: docs/zh-CN/deploy/CONFIGURATION.md sha256:ab8e9271259b -->

# Configuration reference

**English** · [简体中文](../zh-CN/deploy/CONFIGURATION.md)

This is a reference for deployers: where the settings file is, the settings in each section, libraries and path mapping, ports, environment variables, the command line, health checks, and the order in which Peach looks for FFmpeg, untrunc, face models, and cloudflared. For changing settings in the web app day to day, see [Daily use and maintenance](OPERATIONS.md). For Docker-specific volumes, ports, and UID, see [Docker deployment](DOCKER.md). For the rules on the access password and access token, see the [Security policy](../../SECURITY.md). If the settings file is corrupted or the service doesn't open, see [Troubleshooting](../guide/TROUBLESHOOTING.md).

You can change most settings on the first-time setup page and the settings page; Peach maintains the settings file automatically when you save. You need this document only when you edit the settings file by hand, write startup scripts, or troubleshoot.

## Settings file

### Where the settings file is

The settings file is always `<Peach data directory>/config.toml`. Peach looks for its data directory (where Peach stores the database, covers, caches, and credentials) in this order:

1. The environment variable `PEACH_DATA_ROOT`.
2. Installer: `%LOCALAPPDATA%\Peach\peach-data` on Windows, `~/Library/Application Support/Peach/peach-data` on macOS.
3. Running from source: the first directory named `peach-data/` found by searching up to four levels above the project directory.
4. If none is found, Peach is "not configured": the service starts as usual, the page asks you to finish setup first, and `/healthz` returns `configured=false`.

In Docker, the settings file is `/data/config.toml` inside the container. See [Docker deployment](DOCKER.md#configuration-file-and-paths).

If you chose a different data directory during first-time setup, `state/data-root.txt` in the default data directory records the absolute path you chose. The tray, the background service, and the next startup all find the settings through this record. This file stores only a local path; the database and media stay in their own directories. If the record can't be read, the path is invalid, or records point to each other in a loop, Peach reports an error instead of guessing a directory.

If the first-time setup page appears even though you already have a collection, choose **Use existing data** on the first-time setup page and enter the original data directory, for example `E:\Peach\peach-data`. This directory must contain a valid `config.toml` and a Peach database. After it connects, normal startups also use this location, and you don't need to reinitialize or delete data. A custom directory without a location record can't be discovered automatically during an upgrade, so you need to choose it this way once.

For deployments started with `--data-root`, after an online update the new version records the directory in use into the empty default data directory, so later you can start normally. If the default data directory already has a settings file, a database, or a location record, the original choice is kept.

### Precedence

For the same setting: environment variable > settings file > built-in default. After editing the settings file by hand, restart the service for the change to take effect.

Each time the settings page saves, it first copies the previous settings file to `config.previous.toml`.

### Settings by section

| Section | Key | Description |
| --- | --- | --- |
| `[directories]` | `database`, `generated`, `sources`, `state`, `secrets`, `logs`, `tools`, `review` | Subdirectories of the data directory. If omitted, a directory with the same name is used; an absolute path puts it outside the data directory. A key not in this list makes the settings file be rejected |
| `[media.locations]` | Media source keys, for example `local`, `115` | Directory prefix of file paths in the database. See [Path mapping](#path-mapping) |
| `[media.mounts]` | Same as above | The directory this machine actually reads files from. See [Path mapping](#path-mapping) |
| `[media.libraries]` | Directory prefix | Library name shown in the interface. Defaults to the directory name |
| `[media.library_icons]` | Directory prefix | Library icon, a built-in icon name. Unknown values are ignored |
| `[media.costs]` | Directory prefix | Proxy data usage protection: `free` turns it off, `metered` turns it on |
| `[media.library_catalog.<library ID>]` | `name`, `icon`, `color`, `policy`, `stages` | The stable identity of a library. See [Libraries and storage roots](#libraries-and-storage-roots) |
| `[media.storage_roots.<directory ID>]` | `library_id`, `location`, `root`, `mount`, `cost`, and so on | The stable identity of each storage root |
| `[server]` | `host` | Listen address. Default `127.0.0.1` |
| | `port` | Port. Default `8900` |
| | `mdns_name` | Name advertised on the LAN. Default `peach`; the access address is `<mdns_name>.local`. Two Peach instances on the same LAN must have different names, or they take over each other's name |
| | `review_writer_origin`, `review_writer_proxy` | With replication between two computers: the address the read-only computer fetches pending metadata from, and an HTTP proxy used only for that address. Leave empty for a single computer |
| `[replication]` | `enabled`, `shared_root`, `smb_host`, `smb_share`, `smb_user` | Database replication between two computers. See [Replication between two computers](#replication-between-two-computers) |
| `[tunnel]` | `enabled` | Cloudflare remote access switch. Off by default; you must set an access password first |
| | `binary` | Location of cloudflared. If empty, Peach looks it up by [Tool lookup order](#tool-lookup-order) |
| | `mode` | `quick` is a temporary link with a random address; `named` is a self-managed named tunnel, available in source and Docker deployments |
| | `hostname`, `token` | Public hostname and tunnel token for the named tunnel. The token is a credential, and this file is its only storage location. Don't copy it elsewhere or commit it to Git |

Values in the settings file are only strings, booleans, integers, and string tables. If a type is wrong (for example, a port written as `true`), the settings file is rejected and the key name is reported.

You can't write drive-letter keys directly under `[media]` (for example, `R = '...'`). `peach serve` refuses to start and tells you to rewrite them as `[media.mounts]`.

The access token and access password aren't in the settings file. See the [Security policy](../../SECURITY.md).

## Libraries and storage roots

A library has a name and an icon and can contain multiple storage roots. Paths, mounts, sources, and read policies belong to storage roots; names and icons belong to libraries. **Library for directory** on the settings page and in first-time setup specifies the owner explicitly; libraries with the same name are still separate. Changing a library's name or icon applies to all of its directories. Reordering directories doesn't change their identity.

`[media.library_catalog]` and `[media.storage_roots]` store these identities with random IDs. Path tables such as `[media.locations]` and `[media.libraries]` are generated automatically by Peach from the identity tables; when configuring by hand, the identity tables win. For the fields and the upgrade rationale, see [ADR-0115](../adr/0115-library-and-storage-root-identity.md).

Each library can also have a color and a processing mode; for how to use them in the interface, see [Settings page](OPERATIONS.md#settings-page). In the settings file they're written as `color`, `policy` (omitted for `auto`), and `stages` when `policy = 'custom'`. For the rationale, see [ADR-0116](../adr/0116-library-processing-policy.md).

The first time the path configuration is saved in the identity format, Peach first keeps the original file as `config.pre-media-identity.toml`. Later saves don't overwrite it.

If an existing directory has moved, choose **Relocate this directory and keep file records** on the settings page: it keeps the path prefix in the database and updates only the actual local directory. **Add as another directory** creates a separate storage root. Relocation must point to the same set of files; you can't use it to make an existing directory take over different content. Removing a directory removes only the declaration; files and personal records are kept. To delete files, use their own confirmation actions.

In a library with multiple directories, if one directory is offline, only the videos in that directory are affected. The source filter disables a source only when all root directories of that source are offline.

## Path mapping

Usually you only need to enter the directories this device can read on the first-time setup page or the settings page, for example `/Volumes/Media` on macOS, `/mnt/media` on Linux, or `/media` inside a Docker container. Peach maintains the two tables below automatically. This section is a reference for editing the settings file by hand, or for matching existing media directories across multiple Peach instances.

Every video path in the Peach database uses Windows format, for example `R:\media\x.mp4`, even when the service runs on macOS, Linux, or Docker. This value is only a string in the database. When this machine has no matching drive letter, Peach converts it to an actual path with two tables:

- Both tables use the same media source keys, for example `local`, `115`.
- `[media.locations] local = 'R:\media'` means paths for this source in the database start with `R:\media`. This machine doesn't need to have that directory.
- `[media.mounts] local = '/Volumes/<volume name>/media'` is the directory this machine actually reads. `R:\media\x.mp4` in the database is converted to `/Volumes/<volume name>/media/x.mp4`.
- When a source has multiple directories, write arrays in both tables. The number and order of directories must match.
- If `[media.mounts]` contains a source key that `[media.locations]` doesn't declare, or the counts don't match, the settings file is rejected.

Example (macOS):

```toml
[media.locations]
local = ['R:\media', 'R:\media2']

[media.mounts]
local = ['/Volumes/Media/media', '/Volumes/Backup/media']
```

Differences between systems:

- **Windows**: `[media.mounts]` can be empty; Peach reads the directories in `[media.locations]` directly.
- **macOS, Linux, Docker**: You must give the actual directories in `[media.mounts]`. If a matching directory is missing, that directory shows as offline; media records are kept, but files can't be read.
- When you add local directories with `peach init` in a terminal on macOS or Linux, the first directory is registered as `R:\media`, and later ones as `R:\media2` and so on. The local directories are written to `[media.mounts] local` in the same order.

Changing the values in `[media.locations]` to macOS or Linux paths doesn't update existing video records, so those videos can no longer be read. When the actual directory moves, change only `[media.mounts]`, or relocate it on the settings page.

For temporary diagnosis, you can override the actual directories with an environment variable, for example `PEACH_MEDIA_MOUNTS=local=/mnt/res,115=/mnt/115`.

For Docker volume mapping and path examples, see [Docker deployment](DOCKER.md#configuration-file-and-paths). For cloud drive mounts, see [CloudDrive configuration and tuning](../guide/CLOUDDRIVE.md).

## Replication between two computers

`[replication] enabled` decides whether this computer takes part in database replication between two computers. The default is `false`. With only one computer, keep it off: every feature is writable, `ledger_sync` in `/healthz` shows `disabled`, and you don't need SMB, a LaunchAgent, or system port forwarding. Each computer keeps its own data, and offline changes can't be merged automatically.

When it's on, only one of the two computers writes to the database, and the other is read-only:

- After you change the setting and restart the app, the tray shows **Sync database** and **Make this device the primary computer**, and starts checking the shared copy.
- `shared_root` is the directory where the two computers exchange database copies. If empty, `peach-sync` next to the data directory is used. `smb_host`, `smb_share`, and `smb_user` connect to the other computer's shared folder; if empty, no connection is made. On macOS, `smb_user` must match the name of an existing entry in the keychain, or the share isn't mounted in advance.
- Both computers must use the same access token file: when the read-only computer fetches pending metadata from the primary computer, it sends its own token. After changing the token, copy `<Peach data directory>/secrets/auth-token` to the other computer.
- Each computer has its own local CA. The `secrets` directory isn't shared.
- The two computers must have different `mdns_name` values. Read `mdns` in `/healthz` to check the actual name.
- In-app updates on the read-only computer don't install versions with a new database structure. Update the primary computer first.

## Ports

| Deployment | Port |
| --- | --- |
| Windows installer | Set under **Advanced** in first-time setup or **Network** on the settings page. Default `8900`, using HTTP |
| macOS installer | Same as above |
| Source deployment (Windows) | The tray serves HTTP redirects on 80 and HTTPS on 443. See [Running from source](INSTALL_SOURCE.md#access-address-and-https) |
| Source deployment (macOS) | HTTP 8900, HTTPS 8443. You can forward 80 and 443 with pf |
| First-time setup page | Listens only on the local loopback address, using the port in the settings. Default `8900` |
| Docker | Always listens on `0.0.0.0:8900` inside the container. The host port is mapped by Compose |
| Running `peach serve` directly | `host` and `port` in `[server]`, or `--host` and `--port` |

The tray service in a source deployment keeps a fixed HTTPS address and port, and the settings page can't change the port. With the installer, you can change it on the settings page. The page checks for conflicts when you change the port.

## Environment variables

The table below lists only variables that deployers may need. Other variables starting with `PEACH_` are passed between Peach processes. Don't set them by hand.

| Variable | Purpose |
| --- | --- |
| `PEACH_DATA_ROOT` | Location of the Peach data directory |
| `PEACH_LANGUAGE` | Language of the command line and tray, `zh-CN` or `en`. If unset, follows the system display language. Logs are always in English |
| `PEACH_MDNS_NAME` | Temporarily overrides `[server].mdns_name` |
| `PEACH_LAN_ADDRESS` | The LAN IPv4 address to publish. If unset, chosen automatically |
| `PEACH_LAN_IPV6_PREFIXES` | Extra LAN IPv6 prefixes, comma-separated. When Docker has IPv6 on, the host LAN prefix isn't on the container's network interface, so list it here |
| `PEACH_MEDIA_MOUNTS` | Temporarily overrides `[media.mounts]`, in the format `local=/mnt/res,115=/mnt/115` |
| `PEACH_TOKEN` | Overrides the access token file. When set, the settings page can't change the token. See [Security policy](../../SECURITY.md#access-token) |
| `PEACH_ACCESS_PASSWORD` | Sets the access password when the headless service or Docker starts, if there's no access password yet. Ignored if an access password already exists. See [Docker deployment](DOCKER.md) |
| `PEACH_REVIEW_WRITER_ORIGIN`, `PEACH_REVIEW_WRITER_PROXY` | Override the two settings with the same names in `[server]` |
| `PEACH_SHARED_DATA_ROOT`, `PEACH_SHARED_SMB_HOST`, `PEACH_SHARED_SMB_SHARE`, `PEACH_SHARED_SMB_USER` | Override the corresponding four settings in `[replication]` |
| `PEACH_FFMPEG`, `PEACH_FFPROBE`, `PEACH_UNTRUNC` | Specify the FFmpeg, ffprobe, and untrunc executables |
| `PEACH_FACE_MODELS` | Specifies the directory of the bundled face models |
| `PEACH_CLOUDFLARED` | Specifies the cloudflared executable. Takes precedence over `[tunnel] binary` |
| `PEACH_TRANSCODE_BACKEND` | Diagnostic switch for the transcoding backend: `auto`, `software`, `nvenc`, `amf`, `qsv`, `vaapi`, `videotoolbox`. An explicit `software` also disables hardware decoding for frame extraction |
| `PEACH_VAAPI_DEVICE` | Specifies the VAAPI render node on Linux. If unset, the first available node by number is used |
| `PEACH_OCR_PYTHON` | Specifies the OCR Python used by the junk file check. If unset, uv prepares a separate environment |
| `PEACH_UV` | Specifies the uv executable |
| `PEACH_BROWSER` | Specifies the Chromium-based browser used for source sign-in verification |
| `PEACH_SENTRY_DSN`, `PEACH_LIBRARY_SENTRY_DSN` | Receiving addresses for remote diagnostics and the group study. See [Telemetry and feedback backend](../maintain/TELEMETRY_BACKEND.md#configuring-the-receiving-end) |
| `PEACH_FEEDBACK_*` | Self-hosted feedback receiving. See [Feedback backend](../maintain/TELEMETRY_BACKEND.md) |
| `OPENAI_ADMIN_KEY`, `ANTHROPIC_ADMIN_KEY` | Optional. When set, AI Usage can read the organization usage of your OpenAI and Claude accounts. See [AI features](../guide/AI.md#check-usage) |

For Docker image–specific variables such as `PEACH_UID`, `PEACH_GID`, and `PEACH_VAAPI_PREPARE`, see [Docker deployment](DOCKER.md).

## Command line

Output from the `peach` command line follows the system display language: Chinese on a Chinese system, English otherwise. You can set it with `PEACH_LANGUAGE`. With the Windows installer, `Peach.exe <subcommand>` runs the same commands; without a subcommand, it starts the tray.

| Subcommand | Purpose |
| --- | --- |
| `peach init` | First-time setup. See below |
| `peach serve` | Starts the web service. Common options: `--host`, `--port`, `--ipv4-only`, `--token`, `--no-mdns`, `--mdns-name`, `--mdns-address`, `--ssl-certfile`, `--ssl-keyfile`, `--db` |
| `peach scan <source ID> [root directory]` | Scans a directory. See [Scan a directory](OPERATIONS.md#scan-a-directory) |
| `peach process [source]` | Scans files and fills in collection metadata. Exits with code 130 when canceled |
| `peach token` | Shows the access token. `--rotate` changes it; restart the service for the change to take effect |
| `peach tunnel [start\|status]` | Starts or shows Cloudflare remote access |
| `peach migrate [status\|upgrade]` | Shows or runs database migrations. `upgrade` backs up automatically first |
| `peach status` | Shows database, migration, and replication status, read-only |
| `peach check-sources` | Checks connections to fetch sources. `--source` specifies a source; `--json` outputs JSON |
| `peach doctor` | Local diagnostics. See [Troubleshooting](../guide/TROUBLESHOOTING.md) |
| `peach ai-configure <provider> <model>` | Configures AI connections. See [Docker deployment](DOCKER.md#configure-ai-connections-from-the-nas-terminal) |
| `peach ledger-sync` | With replication between two computers, syncs the database immediately. `--take-ownership` takes over writing after both sides match |

### peach init

Running `peach init` in a terminal without arguments starts a set of prompts:

1. The data directory.
2. One or more local media directories. After each one, it asks "Add another media directory"; press Enter to finish. Duplicate folders, or folders that contain each other, are rejected.
3. Who can access: this device only, or devices on the same LAN.
4. The port.
5. The LAN access address.

Press Enter at any prompt to use the default. Three invalid entries in a row exit without writing any file. After all prompts, it asks "Scan <directory> now?" (default yes), then prints the next steps and a scan summary. The terminal prompts can add only local folders; add 115, PikPak, and other cloud drives on the first-time setup page or the settings page. The terminal prompts don't set an access password by default.

If you pass any argument, add `--no-input`, or don't run it in a terminal, `peach init` asks nothing and generates the settings from defaults and arguments: `--data-root`, `--host`, `--port`, `--mdns-name`, `--mount local=/mnt/media` (repeatable). A settings file written this way contains three example sources: `local`, `115`, and `pikpak`.

Both ways create the data directory, prepare the database, generate a local certificate and an access token, and write the settings file.

- If a settings file already exists, `peach init` refuses to run and returns 3. Add `--force` to overwrite it. Before overwriting, copy it manually to `config.toml.bak`.
- If a database already exists, it isn't rebuilt; Peach tells you to use `--from-existing` instead.

### Write a settings file for a computer that's already running

For a deployment that's already running but has no settings file, use `peach init --from-existing`:

- It writes only the settings file. It doesn't create a database or touch existing files in the data directory.
- It writes the configuration currently in effect into the settings file. Items it can't infer (with replication, the primary computer's address and the SMB host and account) are left empty and printed one by one. Give them all at once in the same command with `--writer-origin`, `--writer-proxy`, `--shared-root`, `--smb-host`, `--smb-share`, and `--smb-user`, instead of editing the file afterward.
- The replication switch written by `--from-existing` is `true`; a fresh `init` writes `false`.
- When you use `init --from-existing --force` to rewrite a settings file that can't be read, it writes the built-in defaults plus environment variables and doesn't inherit anything from the old file. The command prints this first. Give the custom mDNS name, primary computer address, and SMB information from the old file again in the same command.

If you don't run `--from-existing`, built-in defaults are used, and at least these change: the mDNS name, the source mount table on macOS, the primary computer address and proxy on the read-only computer, the SMB host and account, and the replication switch (off by default). The data directory, database path, Windows drive letters, and listen port don't change.

## Health check

`/healthz` confirms whether the service is running. It's accessible without signing in; when accessed from this machine or a signed-in browser, it includes more details:

- Without parameters, it reports that the service is alive and gives separate statuses for the database, migrations, configuration, tools, mounts, and access security. Mount problems are warnings, and the service still returns 200.
- `/healthz?ready=1` also checks the configuration, pages, database queries, and database migration verification, and returns 503 when not ready. After the database hits a corruption error, writing stops and this also returns 503. For how to recover, see [Ledger backup and restore](OPERATIONS.md#database-backup-and-restore).
- `configured` shows whether this computer has a settings file. `ledger_sync` shows this computer's role in replication: `writer`, `reader`, or `disabled`. `media_mounts` summarizes the online status and failure reasons of each media source.
- The public `/healthz` gives only statuses and reasons. Full tool paths appear only in local diagnostics.

The tray in a source deployment runs two services, HTTP and HTTPS, and the HTTP one only redirects. So a healthy `/healthz` on the HTTP port only shows that the HTTP service itself is alive. The status line in the tray menu lists each service, for example `HTTP OK · HTTPS Error (Status code 503)`, and adds the reason for the most recent failure when there's a problem.

For Docker health checks and logs, see [Docker deployment](DOCKER.md#health-checks-and-container-logs).

## Tool lookup order

FFmpeg and ffprobe:

1. Files specified by the environment variables `PEACH_FFMPEG` and `PEACH_FFPROBE`, if they exist.
2. Tools bundled with the installer: `tools/ffmpeg/bin` under the program directory on Windows, or `Contents/Resources/tools/ffmpeg/bin` in the macOS app.
3. `tools/ffmpeg/bin` under the data directory.
4. PATH.

untrunc is looked up in the same order: `PEACH_UNTRUNC`, `tools/untrunc` in the installer, `tools/untrunc` in the data directory, PATH.

Face detection (YuNet) and face recognition (SFace) models are distributed with the full Windows installer, the full portable package, the macOS app, and the Docker image, and work offline:

1. The directory specified by the environment variable `PEACH_FACE_MODELS` (set to `/app/tools/face-models` in the Docker image). If unset, Peach reads `tools/face-models` in the installer's program directory. Both locations are verified by SHA-256.
2. If they're missing or fail verification, Peach uses the copies in `tools/yunet` and `tools/sface` under the data directory.
3. Only if those are missing too does Peach download them. The bundled copy isn't copied into the data directory.

The lightweight installer and app update packages don't include the models; the installer or updater downloads them as needed.

cloudflared:

1. The environment variable `PEACH_CLOUDFLARED`. If unset, `[tunnel] binary` in the settings file.
2. The cloudflared bundled in the installer's program directory.
3. PATH.

The Peach data directory isn't in cloudflared's lookup path.
