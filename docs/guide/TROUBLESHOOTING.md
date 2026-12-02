<!-- translated-from: docs/zh-CN/guide/TROUBLESHOOTING.md sha256:0932baf90369 -->

# Troubleshooting

**English** · [简体中文](../zh-CN/guide/TROUBLESHOOTING.md)

This document is for people who use or deploy Peach. It covers what to do when the page won't open, the settings file has errors, you need to export a diagnostics report, you want to check this computer with `peach doctor`, or the database is damaged and needs to be recovered. Each problem has its own section, written as "Symptom → Cause → What to do". For how to report a problem and what diagnostics reports and telemetry send, see [Diagnostics and data sharing](DIAGNOSTICS.md). For access addresses, certificates, and passwords, see [Network access](../deploy/NETWORK_ACCESS.md). For Docker health checks and container logs, see [Docker deployment](../deploy/DOCKER.md#health-checks-and-container-logs).

| Symptom | Start with |
| --- | --- |
| The browser can't open Peach | [The page won't open](#the-page-wont-open) |
| `peach serve` refuses to start, or the page asks you to run `peach init` first | [Settings file problems](#settings-file-problems) |
| The page opens, but features show errors or tasks fail | [Check the Diagnostics page](#check-the-diagnostics-page), then [export a diagnostics report](#export-a-diagnostics-report) |
| The page won't open, but you can use a terminal on the computer running Peach | [Check with `peach doctor`](#check-with-peach-doctor) |
| Metadata can't be read, and the health check returns 503 | [Damaged database](#damaged-database) |

## The page won't open

### Wrong address

**Symptom**: The browser says it can't connect.

**Cause**: The access address depends on the access scope you chose during first-time setup and on how Peach is deployed. If you chose "Only the computer running Peach", other devices can never open it.

**What to do**: Check the address and port against [Which address to open](../deploy/NETWORK_ACCESS.md#which-address-to-open). The **Network** section of Settings shows the local address, the address for connecting from a phone, and any available fallback IP addresses. With the installer version, you can change the scope to "Devices on the same LAN" there.

### Other devices can't open it

**Symptom**: Peach opens on the computer running it, but phones or other computers on the same network can't open it.

**Cause**: The devices aren't on the same network, the router isolates clients, or a firewall is blocking Peach.

**What to do**: Check the following in order:

1. Both devices are connected to the same network.
2. The router doesn't have "client isolation" (sometimes called AP isolation) turned on.
3. Windows Firewall allows Peach on private networks. When Windows first asks for firewall permission, select only "Private networks".

### Android can't open a `.local` address

**Symptom**: A computer can open Peach at `<name>.local`, but the Android browser can't.

**Cause**: Android browsers often can't resolve `.local` names.

**What to do**: Use the LAN IP address instead. To install the HTTPS certificate, open the Settings page on the computer running Peach using its LAN IP address, so the QR code switches to the IP address. See [Make other devices trust the HTTPS certificate](../deploy/NETWORK_ACCESS.md#trust-the-https-certificate-on-other-devices).

### A macOS browser gets 503 for a `.local` address

**Symptom**: Opening a `.local` address in the browser returns 503, but a direct connection from the terminal works.

**Cause**: The system proxy intercepts the request, and the proxy can't resolve LAN names.

**What to do**: Add `*.local`, `localhost`, `127.0.0.1`, and this computer's LAN subnet to the exceptions list of the macOS system proxy.

- Set it: `networksetup -setproxybypassdomains`
- Check it: `ExceptionsList` in the output of `scutil --proxy`

When a proxy client resets the system proxy, this list may be cleared, and you need to add the entries again.

## Settings file problems

The settings file is `<Peach data directory>/config.toml`. For its location and the individual settings, see [Configuration reference](../deploy/CONFIGURATION.md#settings-file).

### No settings file

**Symptom**: The page asks you to run `peach init` first, and `/healthz` returns `configured=false`.

**Cause**: This computer hasn't completed first-time setup, or Peach is looking in the wrong data directory.

**What to do**: Complete first-time setup or run `peach init`. If you already had data but the first-time setup page appears again, choose **Use existing data** on the welcome page and enter the original data directory. You don't need to initialize again or delete data.

### The settings file has a syntax error

**Symptom**: `peach serve`, `peach migrate`, and `peach status` refuse to run and report the file path and the line with the error.

**Cause**: `config.toml` is broken. Peach doesn't fall back to defaults and keep running, so that it doesn't end up in a wrong state.

**What to do**: Fix the file at the reported line. If you can't fix it, run `peach init --force` to regenerate it; this is the only self-recovery entry point. Before overwriting, it copies the original file to `config.toml.bak`.

### `peach init` returns 3

**Symptom**: When a settings file already exists, `peach init` refuses to run and returns 3.

**Cause**: This prevents overwriting the only configuration record on this computer.

**What to do**: If you really want to rebuild it, add `--force`. Before overwriting, it first copies `config.toml.bak`, which records this computer's original configuration. Keep it.

### A drive letter is written directly under `[media]`

**Symptom**: `peach serve` refuses to start and tells you to move it to `[media.mounts]`.

**Cause**: Drive letter keys written directly under `[media]` (for example `R = '...'`) aren't valid.

**What to do**: Move the drive letter mappings to `[media.mounts]`. For the syntax, see [Path mapping](../deploy/CONFIGURATION.md#path-mapping).

## Check the Diagnostics page

If the page opens, check the Diagnostics page first: go to **Preferences → Settings → Diagnostics**, or open it from **Maintenance → Runtime**.

- **Check results**: Status and reasons are listed in groups: configuration and access, database and migrations, library and mounts, background tasks, and tools. Opening the Diagnostics page doesn't trigger any source fetching.
- **Startup diagnostics**: Shows the stages, durations, and mount check counts of the most recent startup. The record is kept if startup failed, was interrupted, took longer than 30 seconds, or found mount problems; a normal successful startup doesn't overwrite the previous diagnostics.
- **Collection health**: Lists videos that failed recognition, failed to get metadata, are missing a cover, or are missing a duration. Expand a list to open a video or copy the list. Each category shows up to 500 entries along with the total. Failures come from the issue records of recent processing tasks; paused and not-found items don't count as failures.
- **Ignoring issues**: In the **Actions** column of a video list, choose **Ignore issue**, or select several items and handle them together. Ignored items are removed from the pending count, and you can restore them from **View ignored**. Once an issue is fixed, the item leaves the ignored list automatically. Ignoring is only a local record; the original file and the issue log are kept.
- **Source status**: Metadata sites show the last successful time and when their cooldown ends. A site shows OK if it succeeded within the last day and isn't cooling down. If it only has older records, it shows the time, and its current status is not obtained.

When collection processing fails, first retry the failed items here. If the problem persists, export a diagnostics report.

## Export a diagnostics report

A diagnostics report is a redacted ZIP. Attach it when you report a problem. For what the report does and doesn't contain, see [What a diagnostics report contains](DIAGNOSTICS.md#what-a-diagnostics-report-contains).

| Situation | How to export |
| --- | --- |
| Windows, Peach is running | Tray menu **Export diagnostics report**. When it finishes, you can open the containing folder, open the file, or close the window |
| macOS, Peach is running | Menu bar **Export diagnostics report**. When it finishes, the report is selected in Finder |
| Any deployment, the page opens | In **Preferences → Settings → Diagnostics**, click **Download report** |
| Startup failed | Keep the complete error dialog; it shows where the automatically saved `peach-support-*.zip` is |
| Windows installer, the service won't start | Run `Peach.exe --diagnostic-report`; the service doesn't need to start. To choose where to save it, put the file path after the argument |
| Running from source | `python -m peach.support_bundle`; you can add a save location after it |
| Docker | See [Docker: export a diagnostics report](../deploy/DOCKER.md#export-a-diagnostics-report) |

- You can export even if first-time setup isn't complete.
- If the target file you specify already exists, it isn't overwritten. Use a different file name.
- Desktop deployments only allow downloading the report on the computer running Peach. Docker deployments allow signed-in devices on a private network to download it; requests forwarded through a reverse proxy are rejected.
- Reports and error logs are saved in `logs` in the data directory by default. If that directory isn't writable, `Peach/logs` under the system temp directory is used.
- The report on the Diagnostics page is generated in the background and can be canceled. After you refresh the page, you still see the same task. After the service restarts, you need to generate it again.
- If the system blocks the program before Python starts, the process is killed directly, or the disk can't be written at all, Peach may not have time to leave a record. In that case, keep the system message and the complete dialog content.

Before sending, open the report and check it: remove personal paths and source URLs, and don't attach the `secrets` directory, the database, cookies, or signed image URLs.

## Check with `peach doctor`

On the computer running Peach, run `peach doctor` to check the version, configuration, database migrations, tool paths, data directory writes, media mounts, ports, and the most recent task failure, item by item.

| Option | Effect |
| --- | --- |
| `--json` | Outputs the same redacted report as JSON |
| `--host`, `--port` | Checks the given listening address and port. Use these if you started Peach directly with `peach serve` and changed the address |
| `--db` | Specifies the database file |
| `--startup-diagnostics status` | Shows the most recent startup diagnostics, read-only |

- Without options, the installer version checks the port in the settings file. A source deployment with a complete TLS certificate checks the tray's HTTPS endpoint (443 on Windows, 8443 on macOS).
- A `failed` result means something needs attention, and the command exits with 1. `warning` or `unknown` states the reason, and the command exits with 0.
- To test writes, the check only creates and deletes one temporary file in the data directory. It doesn't run migrations or repairs.
- If a port is in use, it only reports that the port is occupied. Check separately which program is using it.

## Damaged database

**Symptom**: The page can't read metadata, `/healthz?ready=1` returns 503, and the database check on the Diagnostics page shows damage.

**Cause**: When Peach reads a SQLite corruption error, it stops writing to the database to keep the damage from spreading. When the database is missing, damaged, or not fully migrated, Peach serves only the health check and the Settings page, doesn't start background tasks, and doesn't create or migrate the database on its own.

**What to do**:

1. In Settings, open **Maintenance → Backups and retention → Backups**. This page works normally even when the database is damaged.
2. Choose a backup to restore. The restore runs in the background, and its progress is shown only on this page. Before restoring, Peach saves a copy of the current database.
3. After the restore passes the integrity check, Peach allows writes again. If any follow-up tasks stopped during the failure, or background tasks never started, restart Peach after the restore.

For backup retention rules, restore checks, and what to do after an interruption, see [Database backup and restore](../deploy/OPERATIONS.md#database-backup-and-restore).
