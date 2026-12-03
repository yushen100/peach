<!-- translated-from: docs/zh-CN/adr/0017-dual-host-local-runtime-and-sync-boundaries.md sha256:f94616c424fe -->

# ADR-0017: Dual-host local runtime and per-channel sync

**English** · [简体中文](../zh-CN/adr/0017-dual-host-local-runtime-and-sync-boundaries.md)

- Status: Accepted
- Date: 2026-08-21
- Notes: Implemented (explicit writer/reader, image artifacts, and the read-only review mirror have landed; splitting out the remaining artifacts is still pending)

## Context

Windows and macOS each hold their own code, runtime data, virtual environment, and worktrees; the media drive only stores resources. Removing the media drive shouldn't also remove the code or the runtime ledger.

The existing `peach-data` on the external drive also can't be moved wholesale into GitHub or ordinary two-way sync: `database/` contains the active WAL ledger and many historical backups, `generated/` mixes rebuildable caches, image assets, and manual review artifacts, and there are also credentials, logs, machine locks, tools, and temporary files. Syncing the whole directory would widen the conflict surface and might spread credentials or corrupt SQLite.

## Decision

### Each machine holds its own runtime environment

- Both platforms use `<project parent directory>/{peach-app,peach-data,peach-worktrees,peach-sync}`, and each machine holds its own runtime files.
- Media mount paths are declared in configuration. Unplugging the drive only puts `local` sources into disconnected mode and doesn't affect the code, the ledger, 115/PikPak, or application startup.
- `.venv`, packaged artifacts, credentials, logs, machine locks, temporary files, and rebuildable caches are all local state and aren't copied between machines.

### Worktree directories aren't synced

- The Git repository only syncs tracked code, public documentation, migrations, distributable resources, and branches.
- The main branch and task branches that still need to continue on another machine must be committed/pushed first; the other machine fetches and rebuilds the worktree from the branch.
- The `peach-worktrees` directory and its `.git` pointers contain absolute local paths; they don't go into GitHub and aren't copied by file sync tools.

### `peach-data` is split into channels by nature

- `database/ledger.db`: each machine holds a local SQLite working copy, synced through Peach's own single-writer replication; it doesn't go into GitHub and isn't handed to generic file sync. Replication continues to use the SQLite backup API.
- In phase one, the shared ledger copy lives in a dedicated sync directory on the Windows internal drive and is exposed to macOS over SMB; it is a sync transfer point, not a database that any Peach instance runs on directly. When Windows is shut down, macOS keeps running on its local copy and syncs again after Windows comes back.
- Both services can be online at the same time, but the ledger still has a single writer: the marker's `device` is the only writer, and the API forces the other machine to be read-only. Service startup, browsing, and exit never copy anything; syncing and switching the writer are only done through explicit tray actions.
- Image assets, raw evidence, and review artifacts that need to be kept across machines are split out of `generated/`, `sources/`, and `review/` into separate, stably named artifact sets; after the split they can be copied with a file sync tool such as Syncthing. The live ledger, `-wal`, `-shm`, sync markers, credentials, logs, locks, temporary files, transcodes, and stream segments must be excluded.
- Until the artifact split is complete, review candidates are still generated and interpreted on the writer's machine. The reader doesn't copy the raw CSV; instead it reads the writer's normalized `GET /api/review` contract over HTTPS strictly verified against the local CA, and keeps only one atomically replaced JSON cache of the most recent successful read. macOS merges the file CA with trusted Peach CAs of the same name in the system/login keychain into the verification set, to accommodate the current situation where each machine issued its own CA; it only reads public certificates and doesn't export private keys. Before reading, it must confirm that the target instance is still the writer. If the launchd Python principal is blocked by macOS local network permissions, the system `/usr/bin/curl` sends the same strict request through the loopback Stash proxy: the protocol is limited to HTTPS, the response to 8 MiB, the token is passed through stdin, and non-loopback proxies are refused. The reader page doesn't offer any way to write review decisions.

### Two LAN entry points

- macOS always uses `peach.local` and Windows always uses `peach-writer.local`; both can broadcast at the same time without mDNS records of the same name overwriting each other.

## Abandoned options

- Committing `peach-data`, worktrees, or the whole Peach parent directory to GitHub: would spread the real database, credentials, and many derived files; a worktree's local paths are also invalid on the other machine.
- Using Syncthing, Dropbox, or similar for direct two-way sync of the whole `peach-data`: file conflict copies can't merge SQLite transactions, and there's no guarantee that the WAL and the main database form a consistent snapshot.
- Continuing to keep the code, runtime data, and shared ledger on the external drive: any machine without the drive plugged in couldn't run on its own, which defeats the goal of this change.
- Switching to PostgreSQL or adding a remote database service: not needed at the current single-user scale, and would turn a local-first application into one that depends on a network service; not introduced unless dual-primary writes are explicitly needed later.

## Consequences

- The scope of GitHub sync stays small and reviewable; worktree, venv, and runtime state problems no longer contaminate the other machine.
- The clone on the Windows internal drive, the venv, runtime data seeding, default paths, the shared sync point, and the tray entry point have all been switched over.
- The data root and shared root come from the settings file (`settings_file`; `config.py` only reads it and has no built-in drive letters); `peach.sync` implements explicit writer/reader roles, manual sync, explicit takeover, and pulling immutable snapshots over SMB.
- Whole-directory sync of `peach-data` isn't enabled before the artifact split; the old directory on the external drive is kept as a read-only migration source and backup until both ends pass acceptance running independently, and its retirement is decided separately after that.

## Implementation results

1. Done: the checkout, `.venv`, `peach-data`, worktrees, ledger seeding, SMB sync point on the internal drive, default paths, and a Startup tray entry pointing to the internal drive, all on the Windows internal drive.
2. Done: Windows always publishes `peach-writer.local`; the external drive keeps only the media role at `R:\media`.
3. Done: one-way sync of five kinds of image artifacts; the Mac reader can browse the writer's review queue live or from the most recent cache, without copying the candidate CSV and without a second write path.
4. Pending: splitting out the remaining durable artifacts, and full dual-host acceptance with the drive unplugged.
