<!-- translated-from: docs/zh-CN/adr/0138-user-triggered-ledger-backup-and-restore.md sha256:d188f0dc9d25 -->

# ADR-0138: User-triggered ledger backup and restore

**English** · [简体中文](../zh-CN/adr/0138-user-triggered-ledger-backup-and-restore.md)

- Status: Accepted
- Date: 2026-11-04
- Revision history: 2026-11-07, added logical foreign key checks after the staged upgrade and after writing back.
- Related: ADR-0040, ADR-0052, ADR-0091

## Context

The ledger is the single source of truth. Until now there were only automatic backups before writes (`ledger.pre-<purpose>-<time>.db`) and their retention rules, and the settings page could only clean up old backups. To go back to a backup, you had to stop the service, swap the file by hand, and deal with `-wal`/`-shm`, the schema version, and task records yourself.

Restore is the first action the user triggers in the interface that replaces the whole ledger, so the replacement method, preconditions, and handling after an interruption need to be decided. The behavior of javm (MIT) `docs/decisions/0026-library-recovery.md` served as a reference: page-by-page copying with the Backup API, becoming an official backup only after passing checks, saving a copy of the current database before restoring, and leaving a marker when a restore is interrupted.

## Decision

1. **Back up now**: a background task (`ledger-backup`, shown in the task center) copies page by page with the SQLite Backup API to `ledger.pre-manual-<time>.db.part`, renames it to the official file name only if `integrity_check` is `ok`, and deletes it otherwise. Naming and retention follow the automatic backups: they sit in the ledger directory and are cleaned up by the three rules in `peach.ledger_backups`: "the latest 5, within 24 hours, newer than the ledger".
2. **Preconditions for restore**: it only runs on the primary computer; no other task is running in the data directory (`update_tasks.running`, the same criterion as installing updates); during the restore, an install reservation blocks new tasks. The backup first passes an integrity check, and after it's copied to staging, its schema is checked against the current program's migration directory: backups from a newer version are rejected, and older backups are migrated to the current schema in staging and then integrity-checked again. All of these checks finish before the ledger is touched.
3. **Save a copy first, then replace**: the current ledger is saved as `ledger.pre-restore-<time>.db`, under the same retention rules.
4. **Replacement method**: instead of swapping files, the staged database is written in full into the ledger in use through the Backup API. The service's connections are opened and closed per request; during the write, the ledger holds one write transaction while other connections keep reading the old content, and if the process exits midway, the transaction rolls back and the ledger stays as it was. On Windows, swapping the file collides with open handles, and in WAL mode it also loses committed content in `-wal`. The whole-file swap is used only as a fallback when the current ledger is so damaged that SQLite can't open it.
5. **Run records don't roll back with the backup**: after replacement, `task_run` (the task history plus this restore's own row) is overwritten from the saved copy, and `ledger_revision` takes the larger of the two values plus one, so the aggregate cache doesn't run into an old revision number; then the service's read cache is cleared.
6. **Interruption marker**: before writing into the ledger, `ledger.restore.json` is left in the ledger directory, and deleted only after the write completes. Service startup and `peach migrate upgrade` handle it before opening the ledger: if the current ledger is intact, it is kept; if it's incomplete or missing, the migrated backup in staging completes it; if staging can't be used either, the saved copy is restored. A missing ledger is never handed to later steps, or it would be treated as a fresh install and an empty ledger would be created. The result is written to `ledger.restore-result.json` and shown on the settings page.
7. **A damaged ledger can still enter restore**: when the ledger can't be read, the task center's table can't be read either, so restore uses a background task that isn't in the task center, and checks for busy state only through the registration file and lock.

## Costs

Restore acceptance checks both physical integrity and logical references. An old backup first completes the current migrations in staging, and then `foreign_key_check` runs; if it fails, the current ledger is kept. The check after writing back is still protected by the restore marker, and failures use the existing fallback mechanism.

- Write requests that arrive during a restore wait for the write lock, and once they get it, they write into the restored ledger; scheduled tasks that hit the reservation queue up, reusing the text "Continues after the update is installed".
- After a restore, deterministic repairs that depend on the ledger (upgrade repairs) are only applied by version at the next startup.
- Backups whose page size differs from the current ledger can't be restored while the service is running and are rejected outright.
- With two-computer replication, the restored ledger is published by the primary computer as usual, and the read-only computer gets it with the next sync; the read-only computer can't restore.
