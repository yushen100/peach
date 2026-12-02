<!-- translated-from: docs/zh-CN/adr/0040-tasks-declare-followups-at-the-end.md sha256:a07591b624b2 -->

# ADR-0040: Tasks declare follow-ups when they end, and the scheduler dispatches them

**English** · [简体中文](../zh-CN/adr/0040-tasks-declare-followups-at-the-end.md)

- Status: Accepted
- Date: 2026-09-22
- Revised by: [ADR-0052](0052-entity-results-land-when-evidence-is-sufficient.md) (point 7, "the first batch of follow-ups has only one kind, filling avatars, and uses only existing criteria")
- Revised by: [ADR-0053](0053-followups-dispatch-when-a-run-settles.md) (points 4 and 7: declared follow-ups are dispatched regardless of the parent task's status; a portion of the backlog missing images is dispatched each round)
- Revised by: [ADR-0056](0056-gallery-avatars-are-matched-by-cover-faces.md) (the "avatar filling criterion" in point 7: when a gallery has several pictures under the same name, identify the person by cover faces)
- Revised by: [ADR-0084](0084-followups-continue-in-place-until-the-stock-is-done.md) (point 1: when a backlog follow-up made progress but isn't done, another one is queued in place)
- Revised by: [ADR-0114](0114-followups-a-download-goes-first-in-the-ledger-lane.md) (follow-up priority under "Open questions": cloud download post-processing is picked up first in the ledger lane)

## Context

Every round of the scraping chain registers new performer and studio entities in the ledger. When these entities are first created, they have no avatar:
the round image on the person page falls back to a sampled frame from a video, and the label page falls back to an initial letter. The ability to fill avatars has long existed: gallery candidates from `avatar_picker`,
`scripts/fill_portrait_gaps.py`'s "install when the gallery has exactly one hit", social media avatars from `harvest_social_avatars.py`,
and label logos from `fetch_studio_avatar_candidates.py`; but they're all scripts someone runs by hand when they remember.
As a result, a manual step sits between new entities discovered by scraping and filling their avatars, and how long it takes depends on whether anyone remembers.

The easiest approach would be to stuff avatar filling into `process_library`, and that's how `_enrich_finished_performers` came about:
it follows scraping in the same function body and on the same progress line, and only handles the case where the r18 profile directly gives an avatar URL.
Adding more would mean wiring a third and fourth external source into a `try` block that's already 250 lines long, and their failure, rate-limiting, and
retry criteria all differ, which isn't a shape one function should carry.

The reference implementation amane splits this into "task results declare follow-ups, and the scheduler dispatches them" (for the evidence and criteria, see
[docs/reference-snapshots/amane-task-followups.md](../reference-snapshots/amane-task-followups.md)). That shape answers the question above: filling avatars is
something unrelated to scraping; it just happens to be triggered by scraping.

## Decision

**1. Follow-ups are declared by task results, not spawned mid-task.** A task run can only hand over "what to do next" as part of its result
at the moment it ends; while running, it may not start threads or write directly to the queue. Follow-ups spawned mid-task
can't answer two questions: who owns the threads already in flight when the task is stopped, and how large the
affected surface of one task run actually is. Declared follow-ups answer both: the affected surface is the table in the result.

**2. Follow-ups with the same key are deduplicated, and the database decides at the moment of insertion.** A follow-up's key is the full name of the thing it does
(`entity-avatar:performer:8022`), not the task type. When an entry with the same key is already queued or running,
the new one isn't queued. The criterion uses the existing active-exclusion unique index on `task_run`, and only hitting `IntegrityError` counts as a conflict,
without checking first, because the time window between checking and inserting is exactly where duplicate queuing comes from; this criterion is the same as invariant 2
of `task_runs`.

**3. Follow-ups that write the ledger run serially; the others run in parallel by type.** A follow-up type declares in the registry whether it writes the ledger. Those that write
share one serial lane and run one at a time; those that don't each get one lane per type. Peach's ledger is a single-file SQLite database,
and concurrent writes would only collide on the write lock, so running serially isn't conservatism but an accurate reflection of the real constraint.

**4. A failed follow-up doesn't roll back the parent task or change its conclusion.** Failing to get an avatar doesn't mean scraping failed. The follow-up
leaves its own failure record in **Tasks**, and the parent task's record stays as it was. The reverse also holds: when the parent task fails, no follow-ups
are dispatched; `result.success` is a precondition for dispatching.

**5. Both count and depth have hard limits.** A single task run dispatches at most `MAX_FOLLOWUPS` (64) follow-ups, and the chain is at most
`MAX_DEPTH` (2) levels deep. The excess isn't silently discarded: it's truncated at queuing time, and the number truncated is written into the parent task's result summary,
visible on the activity page. Without this gate, one "follow-ups dispatch more follow-ups" rule plus one full-library scrape would mean tens of thousands of tasks,
and that can't be seen in code review: upstream amane has no such gate (recorded as "not obtained" in that evidence).

**6. Unfinished follow-ups are requeued after a restart, at the cost that follow-ups must be idempotent.** `pending` follow-ups are already rows
in the database and get picked up as usual after a restart. Follow-ups stuck in `running` are set back to `pending` and rerun, rather than being
judged `interrupted` like ordinary tasks, because the resume criterion of `peach-batch-jobs` is "only a success verdict counts as done"; freezing an unfinished
follow-up in a terminal state would leave it no chance to retry. So every follow-up handler must be safe to run repeatedly: avatar filling first checks whether
the image is already on disk, and returns on the spot if it is. The rerun limit is guaranteed by the follow-up's own key deduplication and idempotency, with no separate retry count.

**7. The first batch of follow-ups has only one kind, filling avatars, and uses only existing criteria.** One `entity-avatar` follow-up is dispatched only when all three hold: video scraping succeeded,
this round newly registered a performer or studio entity, and that entity has no avatar on disk. It goes through
`avatar_picker`'s existing three steps (`choices` / `resolve` / `install`), and the image installation rule reuses
`fill_portrait_gaps.py`'s rule unchanged: install only when the gallery finds exactly one image across this person's entire name chain and its size passes
the `acceptable_avatar` tier; when several are found, install none and record it as waiting for a person to identify. Labels have no corresponding review-free
criterion (the handle for `fetch_studio_avatar_candidates.py` must be given by a person, and guessed ones are always `needs_confirmation`),
so for labels only the gap is recorded, and no image is installed automatically. Follow-ups add no new automatic image installation rules; going beyond the existing criteria requires a new ADR.

## Consequences

- `task_run` gains four columns (`parent_run_id`, `root_run_id`, `followup_key`, `followup_depth`),
  and the parent-child relationship lives in the same table rather than a separate edge table, because Peach is a single-process, single-file SQLite application, and one table can answer the queries.
- The activity page and `/api/tasks/{run_id}` show the parent-child relationship and follow-up status; a follow-up is a separate run with its own
  start time, errors, and summary.
- Actresses newly registered after scraping no longer depend on someone running `fill_portrait_gaps.py` by hand to get an avatar; those the gallery can't identify reliably are still
  left to a person, and the criterion hasn't changed a word.
- Follow-up handlers must be idempotent; this constraint is written into the registry's documentation rather than left to memory.
- `_enrich_finished_performers`, previously inlined in `process_library`, stays as it is: it handles the official avatar URL that the r18
  profile gives along the way, which is a different thing from the gallery path, and combined, the result is "use the official one if there is one,
  otherwise look at the gallery".

## Open questions

Follow-up priority, canceling an entire chain, and manually rerunning a single follow-up don't exist yet. The first batch has only one follow-up type, and none of these
has a corresponding user action for it; they'll be decided when a second type arrives.
