<!-- translated-from: docs/zh-CN/adr/0154-upgrade-repair-item-state.md sha256:01b5d11541e6 -->

# ADR-0154: Per-video upgrade repair state goes into a state table, with deferral and backoff redispatch

**English** · [简体中文](../zh-CN/adr/0154-upgrade-repair-item-state.md)

- Status: Accepted
- Date: 2026-11-08
- Relations: Supplements points 4 and 5 of [ADR-0126](0126-upgrade-effective-repairs.md); doesn't change rule versions or dispatch boundaries

## Context

ADR-0126 had upgrade repairs write dispatch records into the receipt JSON of `ledger_upgrade_repair`, with failed items waiting for an explicit retry from the user. After the production instance ran a few rounds:

- The receipt grew to 2.5 MB, with 18,000 keys in the queue, 15,000 of which pointed to task rows that had long been cleaned up. Each minute's scheduling checked the status of these tasks one by one, taking 55–74 seconds per round, and service startup waited for the first round to finish before listening.
- Each time display size remeasurement finished a video, the whole receipt was parsed and rewritten under the write lock.
- Video completion ran `process_library` separately for every video, each time reading and writing the whole candidate table of a dozen or so MB.
- Mount dropouts, source cooldowns, and capacity limits were all settled as failures and never redispatched. When a mount dropped on 11-06, one failure per second for 42 minutes left 5,856 failures.

## Decision

**1. Per-video state goes into a state table.** Migration 0053 creates `ledger_upgrade_item`, one row per rule per video: state, file generation, owning task, failure count, redispatch time, and result. The targets, file generations, and completion results of display size remeasurement all live here, and completed rows are committed in the same transaction as the measurement. The receipt keeps only the rule, the backup, and the queue still running.

**2. Queue settlement.** Each scheduling round first moves finished video completions out of the receipt queue and writes their conclusions into the state table, and duplicate-dispatch prevention now looks at the state table. Only two kinds of rows are changed: those recorded when this version dispatched them and still owned by this round's tasks, and those left by an old version with no conclusion in the table; rows whose handler wrote its own conclusion aren't touched. Rows whose task row has been cleaned up count as complete, because follow-up cleanup only deletes successful and cancelled rows.

**3. Deferral and backoff.** When a video's directory can't be read, a metered source isn't confirmed, or a metadata source is cooling down, the video is recorded as deferred and redispatched automatically when its time comes, without counting as a failure or toward the count. Failures dispatched by this version are redispatched automatically with backoff, starting at 10 minutes and doubling up to one day, and after five consecutive failures they wait only for the user to retry. When a capacity limit is hit, the whole batch pauses, the item that hit the limit goes back into the queue, and it continues after the user retries.

**4. Old failures wait for the user's decision.** Failures left by old versions are settled into the state table without a redispatch time and are only dispatched again after the user clicks "Retry". Whether to redispatch in bulk is the user's decision; upgrades don't trigger it automatically.

**5. Video completion is batched.** Video completions for the same rule are combined into one follow-up per 16 videos, sharing one `process_library` run, with each video's conclusion written to the state table separately. The receipt queue still records each video, and the queue quota counts videos, at most 64.

## Consequences

- The receipt only changes with the queue still running, no longer growing with the library; each scheduling round only checks live tasks.
- Existing users need to do nothing after upgrading: the migration creates the table on restart, `prepare` moves the per-video dictionaries from the old receipt into the state table, and the first scheduling round settles the old queue. The move can be repeated, and existing rows aren't touched.
- In the task center, a batch of video completions shows as one row, titled with the first video's name and the number of videos.
- The state table is backed up and restored with the ledger; a read-only computer doesn't have this table until it syncs a migrated ledger, and progress reads count it as zero.

## Verification

`tests/test_upgrade_repairs.py` covers idempotent moving of old receipts, no redispatch after queue settlement, old failures only dispatched after retry, deferral on mount and cooldown, backoff and the count limit, capacity limits putting items back in the queue, and batched settlement; `tests/test_migrations.py` covers the migration version.
