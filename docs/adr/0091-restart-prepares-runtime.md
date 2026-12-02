<!-- translated-from: docs/zh-CN/adr/0091-restart-prepares-runtime.md sha256:57149631c662 -->

# ADR-0091: Restarting the tray prepares dependencies and the ledger schema automatically

**English** · [简体中文](../zh-CN/adr/0091-restart-prepares-runtime.md)

- Status: Accepted
- Date: 2026-10-02
- Related: ADR-0011, ADR-0017, ADR-0040

## Context

After the tray's "Restart services" went live on 2026-10-02, the HTTPS child service failed to start: the main checkout's `.venv` was missing grpcio, and `import grpc` failed when `create_app` assembled the cloud download
service. After grpcio was installed, migrations 0040–0043 hadn't run, and `entity_redirect` queries returned 500. Both steps were
discovered and fixed by hand. The tray's health check only looked at `ok` from `/healthz`, and the service still returned `ok` when the ledger schema was behind.

Merging code into master doesn't mean the runtime environment keeps up: dependencies are determined by `uv.lock` and the ledger schema by `migrations/`, and both need someone to
apply them to this machine on restart.

## Decision

**1. Dependencies sync from `uv.lock`, only for source deployments, and only outside the tray process.** The criterion is
`uv sync --locked --all-extras --inexact --no-install-project`, and adding `--check` makes it a read-only check. It's skipped for frozen packages, a missing
`uv.lock`, a missing `.venv/pyvenv.cfg`, or when uv can't be found (beyond PATH, it also checks the WinGet install folder). `restart_windows_tray.py`
syncs after the old tray and child services have fully exited and before the new tray starts; if other process images are still in the project venv before syncing, it refuses to restart and reports their PIDs.
Inside the tray process it only checks: when the check finds a mismatch, the "Restart services" menu item launches `restart_windows_tray.py --source --force` detached
to restart the whole tray, and if the script refuses or doesn't start, it notifies the reason and restarts only the child services.

**2. Migrations are run by the tray in the gap while child services are stopped, and only on the ledger of the local writer.** On tray startup this comes before the first `start_missing`;
for "Restart services" it comes between stopping and launching the child services. The command is a subprocess `peach migrate status`, followed by `migrate upgrade --yes` if anything is pending,
both with `--db`. It doesn't migrate when the ledger doesn't exist, first-time setup isn't complete, or this computer isn't the writer. The writer criterion matches `library_processing._require_writer`:
when replication is off, this computer is the writer; when it's on, `<data root>/state/device-id` must equal the writer recorded in the shared copy.

**3. After child services start, ask `/healthz?ready=1`.** Only the API service answers `ready`; items not ready are logged and included in the startup notification. The three steps, dependencies, migrations, and
readiness, are written to `<data root>/state/runtime-prepare.json`, with the record carrying the tray PID, and the restart script only accepts the one from the new tray.

**4. Pass the task gate before restarting.** It reads the pending / running rows in the local `task_run` read-only: those with a non-empty `followup_key` or
`trigger='scheduled'` will resume after the restart and are let through; if any others are running, it refuses, and `--force` overrides. Rows whose process is dead are only listed, not blocking.
A whole-tray restart launched from the tray menu carries `--force`: clicking "Restart services" already means stopping child services.

## Rationale

- On Windows, a `.pyd` loaded by a process can't be replaced. The tray itself has extensions such as pystray and httpx from the venv loaded, so syncing in a live tray
  would fail midway and leave a half-installed environment; the restart script only loads the standard library and pure-Python modules from this package (the import boundary of `peach.runtime_prepare`
  is guarded by tests), and the gap after it stops the tray is the only safe moment.
- `--no-install-project`: pyproject's `cache-keys` judge the editable project by mtime, so editing the README once makes it a mismatch,
  even if the content is reverted. The project itself is an editable install, so source changes don't need a reinstall.
- `--inexact`: debugging tools installed by hand in the venv aren't managed by `uv.lock`, and syncing doesn't remove them.
- Migrations live in the tray rather than the restart script: a cold start of the tray (on boot) also needs to migrate, and the script only covers the manual restart path.
- Migrations run in a subprocess rather than being imported into the tray: a failure is just an exit code, the tray still comes up and reports it, and doesn't keep running with a half-open connection.

## Backups and cleanup

`migrate upgrade` first backs up the ledger itself as `ledger.pre-migrate-<time>.db`, printing the path on the `backup:` line of its output; on failure,
the notification points to it. These backups, like other `ledger.pre-*.db`, are cleaned up by the rules of `peach.ledger_backups`: each time the tray starts, after migration,
it keeps the most recent 5, those within 24 hours, and those newer than `ledger.db`.

## Consequences

- Reader machines don't migrate: their ledger copy comes from the writer, and the schema follows the writer; a schema that's behind on a reader is reported by the readiness check.
- The macOS menu bar doesn't take this `PeachTray` preparation path; dependencies and migrations are still done by hand per `docs/deploy/OPERATIONS.md`.
- `deploy_windows_tray.py` doesn't sync dependencies when replacing the package, and the new tray still migrates on startup; the frozen tray itself skips the dependency check.
- When dependencies don't match, a debugging serve left running (such as 8099) blocks the whole-tray restart and must be stopped first.
- `task_run.trigger='startup'` isn't used by any task at present and falls into the category that can't resume.
