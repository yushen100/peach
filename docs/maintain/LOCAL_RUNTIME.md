<!-- translated-from: docs/zh-CN/maintain/LOCAL_RUNTIME.md sha256:1438b6c45259 -->

# Local runtime instance

**English** · [简体中文](../zh-CN/maintain/LOCAL_RUNTIME.md)

This document is for maintainers who run a source checkout long-term on their own computer. It covers the local instance's entry points, how to restart and replace the tray, how the tray rebuilds itself from the checkout, how database backups and logs are retired, and what the maintenance scripts do and write. People using the installers don't need any of this; for how they update, see [Installing on Windows](../deploy/INSTALL_WINDOWS.md) and [Installing on macOS](../deploy/INSTALL_MACOS.md). For project terms used here, see the [Glossary](../dev/GLOSSARY.md).

## Entry points and identifiers

### Windows

- The everyday entry point is the single `Peach.lnk` in the current user's Startup folder, which points to `dist\Peach\Peach.exe` inside the checkout. It's built by `scripts/build_windows.ps1` without parameters and is a single-file tray: only the tray itself is packaged, and the service process still runs from `peach.exe` in the project venv (found by searching upward from the EXE's location for `.venv\Scripts\peach.exe`). It can't be copied elsewhere and used, and it isn't a portable build.
- You can also run the source tray directly from the venv without packaging: `.venv\Scripts\peach-tray.exe`.
- The desktop shortcut and start at login are toggled in the **Startup** group on the configuration page, and written by `src/peach/desktop_startup.py`.

### macOS

- The everyday entry point is the LaunchAgent `io.github.longmeidao.peach.tray`, managed by `python scripts/install_macos_agent.py install|status|uninstall`.
- The bundle ID of the `.app` shell is `io.github.longmeidao.peach.app`, built by `scripts/build_macos_app.py`; forwarding for 80/443 is in the pf anchor `io.github.longmeidao.peach`, installed by `sudo sh scripts/setup_macos_port80.sh install`.
- All three identifiers come from `src/peach/appid.py`; `tests/test_tray.py` keeps the same literals in `setup_macos_port80.sh` consistent.
- Recovery after an abnormal exit is left to launchd; for the behavior, see [Installing on macOS](../deploy/INSTALL_MACOS.md).

## Restarting the source tray: `restart_windows_tray.py`

Use this when the code is already in the checkout and you only need the running tray to reload, without replacing the binary:

```text
.venv\Scripts\python.exe scripts\restart_windows_tray.py
```

| Parameter | Effect |
| --- | --- |
| `--source` | Skips the packaged entry point and restarts the source tray directly |
| `--force` | Overrides the task check |
| `--swap-from <staging bundle>` | Only for internal use by `deploy_windows_tray.py`; don't call it on its own |
| `--target`, `--timeout` | Set the tray EXE and the wait limit |

Rules:

- Don't use Computer Use to click the tray. The script finds the hidden pystray window by the exact EXE path, sends a normal stop message, waits for the tray to shut down its child services itself, then starts the new tray silently and confirms that the new tray has taken over both services.
- If it can't find a unique window or the exit times out, it refuses to proceed; it doesn't kill the process and start another. After the old tray exits, the new tray starts only once the child services under it have fully exited. If the ports are held by `serve` processes that the old tray doesn't manage, it refuses before starting and reports their PIDs.
- When it can't find the packaged tray's window, it switches to the source tray automatically: it recognizes the source tray by the same window class name plus "command line contains `peach.tray`", and after it exits, restarts it with the original command line (including `--show` and the Peach data directory), without replacing a package or taking a backup.
- stdout is one line of JSON; when `ok` is false, the exit code is 1. Being refused by the task check, a dependency sync failure, a migration failure, and services not becoming ready all count.

A restart prepares the runtime automatically, so you don't need to install dependencies or run migrations by hand ([ADR-0091](../adr/0091-restart-prepares-runtime.md)):

1. **Task check**: Before starting, it checks read-only for tasks still running on the machine. [Follow-up tasks](../dev/GLOSSARY.md) and scheduled tasks resume after a restart, so they're allowed; when manual, command-line, or other tasks that can't resume are running, the restart is refused, and `--force` overrides this. Records whose process is already dead are only listed and don't block.
2. **Dependencies**: For source deployments (with `uv.lock` and `.venv`, and uv available), after the old tray and child services have fully exited and before the new tray starts, it runs `uv sync --locked --all-extras --inexact --no-install-project`, which changes nothing when everything already matches. If other processes are still using the project venv before the sync (for example a `serve` started for debugging), it refuses to restart and reports their PIDs: on Windows, loaded `.pyd` files can't be replaced.
3. **Migration**: Before starting the child services for the first time, the new tray runs `peach migrate upgrade --yes` on the local writer's database, automatically keeping `ledger.pre-migrate-<time>.db` before migrating. It doesn't migrate on a reader, when the database doesn't exist, or when first-time setup isn't complete.
4. **Readiness**: After the child services start, the tray asks `/healthz?ready=1`; items that aren't ready, such as a database schema that doesn't match the migrations, are written to the log and the startup notification.

The new tray writes these steps to `<Peach data directory>/state/runtime-prepare.json`, and the script reads them back and includes them in its report.

**Restart services** in the tray menu: when dependencies match, it restarts only the child services and migrates while they're stopped; when dependencies don't match `uv.lock`, it launches `restart_windows_tray.py --source --force` detached to restart the whole tray, with output appended to `<Peach data directory>/logs/tray-restart.out.log`. When the script refuses or doesn't start, the notification states the reason, and it falls back to restarting only the child services.

### Tray process independence and recovery

- The tray runs independently of the terminal and agent that started it: for startup, restarts, and abnormal-exit recovery, the current session's Windows desktop process takes over as the parent, so closing Codex, Claude, or the terminal doesn't stop the tray. When it can't get the desktop process or Windows refuses the creation, it reports an explicit error rather than continuing inside the launcher's private Job.
- The tray puts the child services it starts into a kill-on-close Job: when the tray is killed, the whole `serve` subtree exits with it, so no orphan processes keep holding 80/443 and running old code. In each health check round, the tray restarts services whose ports don't respond; when it sees a healthy service it doesn't own, it only logs a warning and doesn't take it over. Startups and restarts are recorded in `<Peach data directory>/logs/tray.log`.
- After acquiring the single-instance lock, the tray starts a separate watchdog. Unexpected exits (including a zero exit code without a registered exit intent) are recovered after delays of 2, 5, and 10 seconds, at most 3 times within 5 minutes; after reaching the limit, it stays stopped, and you need to check the logs and start it manually. A new instance started manually cancels any pending recovery from the old instance.
- Quitting from the menu, updates, uninstalling, external stop messages, and the end of the system session all register an exit intent and stop the watchdog; normal restarts are started by the restart script. When the watchdog itself is ended, the whole process tree is ended, or the system shuts down, there's no automatic recovery.
- `logs/tray-lifecycle.log` has one JSON object per line: UTC time, instance ID, tray and watchdog PIDs, the parent process at startup, the exit intent, the PID of the sender of an external message, the abnormal exit code, and the recovery result. When a process is forcibly ended, the operator is recorded as `unknown`; you can't tell from the exit code who closed it.
- The watchdog shares the current user's permissions with the tray and registers no scheduled task or Windows service.

## Replacing the production tray binary: `deploy_windows_tray.py`

Use this when the production entry point's EXE itself needs to be replaced with a new build. Replacing the production entry point is a release action and needs a person's confirmation beforehand; the script doesn't replace that confirmation.

```text
.venv\Scripts\python.exe scripts\deploy_windows_tray.py
```

- Run it in the main checkout with the project venv. Steps: refuse a checkout with changes → build in `<Peach data directory>/state/source-sync-build/<commit>/` by the HEAD commit → have the staged package run `migrate status` itself → stop the old tray, replace `dist/Peach/Peach.exe` in place (the old file is kept as `Peach.pre-source-sync-<time>.exe`), and start the new tray → read `/healthz` from the production HTTPS port with strict verification against the project CA.
- The result is printed as one JSON document, with `step` saying where it stopped. When the new tray doesn't start or can't take over both services, it automatically switches back to the backup and reopens the old tray. `--staged <path>` reuses an already built package and skips the build.
- Acceptance depends on who responds: when a frozen process responds, check that `build_commit` equals the packaged commit; in a source deployment, a process from the project venv responds and `build_commit` is empty, so check that the SHA-256 of the production entry file equals the staged package. Neither check looks at the version number: many builds share the same version number.
- Don't build `dist/Peach/` in place: the running tray holds that file, and PyInstaller hits WinError 5 when cleaning the directory.

## Tray self-rebuild and "Sync development changes"

The local packaged tray notices on its own when it's "older than the checkout" and rebuilds. The criterion is the gap between the build commit and the local checkout, not the gap to GitHub: commits on this machine land locally first and are pushed to the remote afterwards.

- The version menu shows `master@<HEAD> · tray build <build commit>, N commits behind`, where N is counted by `rev-list --count <build commit>..HEAD`. When it can't be counted (the build identity isn't obtained, or the commit isn't in this checkout's history), the build is treated as stale, and the rebuild scope narrows to `src/peach/`.
- **Sync development changes** only does `merge --ff-only`, with no stash, rebase, or `--force`: parallel worktrees and the main checkout share the same object store and reflog, so rewriting history would affect other branches. When the working tree has changes or the two sides have diverged, it reports the situation as is and leaves it to a person.
- When the local branch isn't behind the remote or the remote can't be reached, the build identity decides whether to rebuild; this path doesn't block a working tree with changes, because the build uses the code in the checkout. Health polling also reads the local HEAD every 5 minutes and triggers automatically; each HEAD is tried automatically only once, and nothing triggers while first-time setup isn't complete.
- The rebuild flow: full tests → staged build → check the packaged migration resources → backup → replace. If any step fails, it only sends a notification; the old tray and services keep running, the notification says which step it got stuck on, and the log is in `<Peach data directory>/logs/windows-source-sync.log`.
- On macOS, when a fast-forward touches `tray.py`, `menubar.py`, `versioning.py`, `certs.py`, `netwatch.py`, `config.py`, or `pyproject.toml`, restarting only the child services isn't enough: the tray first stops the services it owns, then restarts itself with `launchctl kickstart -k`, provided the pid launchd reports equals its own pid.
- Standalone test packages and source trays run directly don't use this path: test packages use the online update on the configuration page, and the source tray reports that the source is already up to date.

## Migrations and real writes

- Before a real migration, run these in order: SQLite backup, asset/tag counts, `PRAGMA integrity_check`, migration version check, and a service smoke test. Only the output of `peach migrate status` counts for applied and pending migrations.
- Applied migration files must not be modified; every later change adds a new version. Rewriting an applied migration causes checksum drift, which can only be fixed by replaying from the pre-migration backup, comparing differences item by item until there are none, and then correcting `schema_migration`.
- The deletion scope for rebuildable caches is determined by the current database path: the production database can clean only caches under the same `peach-data`, and a temporary database can clean only its temporary directory; anything outside the scope is skipped. Emptying the trash in tests must use a temporary Peach data directory; a missing setting would delete real covers.
- Real database writes, entity merges, and deletions follow the `peach-ledger-write` skill.

## Retiring backups and logs

| Object | Rule | When it runs | Manual entry point |
| --- | --- | --- | --- |
| Database backups `ledger.pre-*.db` (including manual backups from the settings page, `pre-manual`, and copies saved before a restore, `pre-restore`) | Three kinds are all kept: "the most recent few" (5 by default; the **Retention** setting offers 2, 5, 10, or 20), those within 24 hours, and those newer than `ledger.db`. The rest are deleted along with their `-wal` and `-shm`. When the database's `integrity_check` isn't ok, retirement is refused with exit code 2 | Every Windows tray start | `scripts/prune_ledger_backups.py`, which only lists the plan by default; only `--apply` deletes |
| Organize backups `generated/organize-backups/ledger.pre-download-*.db`, `ledger.pre-organize-*.db` | Only the 5 most recent are kept, regardless of age; the one an organize run is currently referencing is skipped; other file names in the directory aren't touched | After each organize backup is written | `prune_ledger_backups.py --organize`; reference registration doesn't cross processes, so don't pass `--keep 0` while an organize run is in progress |
| `<Peach data directory>/logs/*.log` | Kept for six months by default (**Retention** offers 30, 90, 183, or 365 days). Files not written to within the retention period are deleted whole; files still being written are split by calendar month and renamed to `<name>.until-<last write date>.log`, then deleted after the retention period | Before the tray starts any child process | — |
| `dist/Peach/Peach.pre-source-sync-*.exe` | Only the 2 most recent are kept | Every tray start | — |
| Staged builds in `state/source-sync-build/` | Those not belonging to a pending record are deleted | Every tray start | — |
| `build/windows/app` | Deleted | After `build_windows.ps1` succeeds | — |
| `_MEI*` extraction leftovers in `%TEMP%` | Those older than one day that don't belong to the current process are deleted | Every single-file tray start | — |

The number of copies kept and the log days are stored locally in `state/retention.json`. Logs are handled by file, not by line, because child processes append stdout directly without going through `logging`. Automatic cleanup recognizes only the names in the table above: the `Peach.exe` binary itself, directories placed manually in `dist/`, `build/release-*`, and `attic/` are never touched, and you have to delete leftovers from manual builds yourself.

## Maintenance scripts

Operations scripts must have no file, network, or database side effects when imported. Scripts that write to the database only list the plan by default; `--apply` requires `--backup <path>` as well, and the backup is written with the SQLite backup API and checked for integrity on the spot (`peach.scripting`).

| Script | What it does | Writes to the database | Can it be rolled back |
| --- | --- | --- | --- |
| `restart_windows_tray.py` | Restarts the tray and prepares dependencies and migrations | Writes during migration, with an automatic backup before migrating | Restore from the pre-migration backup |
| `deploy_windows_tray.py` | Builds and replaces the production tray EXE | Doesn't write directly; migrates when the new tray starts | Automatically switches back to the old EXE on failure; the old EXE stays in `dist/Peach/` |
| `install_macos_agent.py` | Installs, inspects, and uninstalls the macOS LaunchAgent | No | `uninstall` |
| `setup_macos_port80.sh` | Installs pf forwarding from 80/443 to the service ports | No | Uninstall the pf anchor |
| `manage_tray_startup.ps1` | Troubleshoots start at login for release packages | No | Can be set again |
| `prune_ledger_backups.py` | Retires database backups or organize backups by the retention rules | No (deletes backup files) | No |
| `upgrade_media_identity.py --data-root <Peach data directory>` | Upgrades the path configuration to stable library and root directory identities; dry run by default, `--apply` executes, backs up the configuration and writes atomically, and keeps identities on repeated runs | No (writes only `config.toml` and doesn't open the database) | Restore from the backed-up configuration; the first save also keeps `config.pre-media-identity.toml` |
| `revert_auto_landing.py --source <source>` | Rolls back as a whole the results written automatically by one source, for example `--source upgrade:quality-resolution` rolls back the automatic correction of quality tiers; rows whose size or quality has changed aren't restored | Yes | Restore from the `--backup` backup |
| `trash_junk.py` | Generates a candidate list of junk files by default; `--apply --backup` moves files that reach the score threshold to the trash; `--purge --review-csv` permanently deletes only rows in the review CSV with `decision=delete` and a confidence of at least 0.95, which likewise requires `--apply --backup` to run | Yes | Moving to the trash can be undone; `--purge` can't be rolled back |
| `clean_names.py` | Conservatively normalizes file names based on codes confirmed in the database; outputs a CSV first, and only `--apply` renames and syncs paths | Yes | Restore from the `--backup` backup and the rename log |
| `prune_follow_compilations.py` | Retires cross-author compilation entries from follows by the current compilation rules; by default it only lists them and writes a review CSV | Deletes with `--apply`, after backing up to `ledger.pre-follow-compilations-*.db` | Restore from that backup; entries already saved as assets aren't touched |
| `build_entity_thumbs.py` | Generates reduced avatar versions in `generated/avatar-thumbs` ahead of time; can be run repeatedly | No | Derived files; just delete them |
| `fetch_jav_covers.py --restore-successes` | Restores lost covers from the original URLs in the success record `generated/cover-fetch-log.csv` and replaces them atomically; failures are still recorded as failures, and thumbnails aren't substituted | No | Cover files are replaced, with no automatic rollback |
| `scrape_codes.py` | Collects metadata in bulk and writes a resumable review CSV | No | Not applicable |

Each row of the `trash_junk.py` review CSV contains `id`, `path`, `size`, `decision`, `confidence`, and `why`. Scores only determine the review order and can't decide permanent deletion on their own; when a file's path or size changes, the whole batch is refused. Installer attachments, web scripts, and promotional clips whose duration hasn't been probed also go to review; subtitles and NFO files don't enter the junk queue; plot words aren't evidence of advertising, and torrents, work image sets, and creator materials must be judged by file content. For the criteria, see [Runtime internals](../dev/RUNTIME_INTERNALS.md#junk-file-criteria).

`clean_names.py` doesn't guess codes from file names again. Case-only changes go through a temporary name in the same directory; when removing ads produces duplicate names, both copies are kept with suffixes starting from `(2)`.

For the parameters and resume rules of collection scripts (`scrape_codes.py` and other uses of `fetch_jav_covers.py`), see [Collection scripts](HARVESTS.md).
