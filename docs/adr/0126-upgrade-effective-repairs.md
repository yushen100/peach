<!-- translated-from: docs/zh-CN/adr/0126-upgrade-effective-repairs.md sha256:4e6b1491a009 -->

# ADR-0126: Upgrades automatically process existing metadata and derived caches

**English** · [简体中文](../zh-CN/adr/0126-upgrade-effective-repairs.md)

- Status: Accepted
- Date: 2026-10-25
- Related: [ADR-0040](0040-tasks-declare-followups-at-the-end.md), [Runtime internals](../dev/RUNTIME_INTERNALS.md#automatic-processing-after-an-upgrade)

## Context

Correction rules in the program only affect items that run the corresponding logic again. Existing metadata, completion markers, negative caches, contact sheets, and old pages in the browser may keep using previous results. An upgrade has to cover structural migrations, existing metadata, derived files, and separately installed userscripts at the same time.

## Decision

1. When a configured local writer starts, it first backs up and runs structural migrations, then processes deterministic local metadata, and finally resumes background tasks. Readers don't migrate or register repair tasks; unknown migration versions and failed checks both refuse writes. Backup and migration run in the background after the service starts listening (added 2026-11-13): during that time, APIs that read or write the ledger return 503 with "Updating the local database", while `/healthz`, `/api/client-updates`, sign-in, and the page shell respond as usual; a banner at the top of the page says the migration is in progress, and prompts a refresh when it's done.
2. `upgrade_rules` centrally registers rule versions for metadata, processing checkpoints, source evidence, and derived caches. A fix that affects existing results must advance the corresponding rule version and provide behavior regression tests on a temporary ledger or cache. The app version number and rule versions are maintained separately.
3. Local metadata repair reuses the existing code, r18 text, and compound alias repairs. Codes keep the saved custom recognition rules; manual fields, review ownership, and manual canonical names are protected. Conflicts and merge candidates are written to review artifacts, and identity merges aren't decided automatically.
4. Repair results and the ledger marker are committed in the same transaction, dispatch records write the same marker, and external receipts are read copies. After a database restore, whether processing is needed is judged by the ledger marker; a damaged receipt keeps a copy and is restored from the ledger, and failure is reported when records can't be read. Before each actual run, a database backup is kept, and integrity and new foreign key violations are checked.
5. Online metadata and media filling reuse task follow-ups, source cooldown, and checkpoints. Automatic media reads only choose free sources and follow the library processing policy and preview settings; items that use extra traffic are deferred. Tasks the user cancelled stay cancelled, and failed items offer an explicit retry. A change in the bundled seed content can trigger an import on its own.
6. Derived images are invalidated by rule and by source file generation signature; the same source is checked before and after generation. Public snapshots, source evidence, negative results, and the browser's persistent cache are each reused by their own rule version. Original images, media, and manual choices aren't retired in bulk.
7. The browser reads the local update snapshot and separately indicates that a new version is available, that the update is ready, and that the current page needs refreshing. It only refreshes after the user explicitly clicks. Userscripts check trusted release metadata on their own, and matching pages offer an entry even when no code is recognized or nothing is paired; Peach tokens aren't sent to public release sources.
8. Standalone package installs only release background tasks after the new program passes health and structure checks. Before installing, the writer saves the configuration, the ledger, and a recovery checkpoint, and restores them all on failure. Readers only install structure-compatible programs, don't schedule write tasks, and don't back up or write back the ledger; when there's a pending structure migration, the writer must complete the migration and sync first. The **Auto-repair** panel only shows automatic processing status, review entries, and failure retries, and isn't a prerequisite for the upgrade to take effect.

## Consequences

The success criterion for an upgrade includes its effect on existing data. The first run produces backups and background work; failures and conflicts keep a traceable state. Old browser pages and userscripts that are already running need a refresh to load the new code; the app only prompts and doesn't forcibly interrupt what the user is doing.

Old updaters that are already installed can't be corrected retroactively by the new program, and still follow the [standalone package compatibility boundary](0120-standalone-update-client-compatibility.md). An old reader helper may restore a ledger backup after the new CLI refuses to migrate, so this first upgrade path can't be guaranteed to make zero writes; the writer must migrate and sync first, and then the reader upgrades to a compatible program. The current app update also can't install standalone scripts on behalf of the script manager.
