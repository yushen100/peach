<!-- translated-from: docs/zh-CN/adr/0172-machine-wide-test-slots.md sha256:b5f3aa1fbab3 -->

# ADR-0172: The official test entry point queues by machine-wide slots

**English** · [简体中文](../zh-CN/adr/0172-machine-wide-test-slots.md)

- Status: Accepted
- Date: 2026-11-16
- Revises: [ADR-0128](0128-test-selection-contracts-and-verified-mainline.md) (point 4, "the official entry point doesn't take a machine-level resource lock": the official test entry point queues by machine-wide slots)
- Relations: The repository full-suite lock, the integration lock, and the release flow of [ADR-0121](0121-release-rehearsal-and-atomic-publication.md) don't change

## Context

Starting 2026-10-24, the test entry point took a machine-wide heavy-load lock: full-suite runs, runs with browser cases, and local CI jobs were all serialized. When several sessions delivered at the same time, later tasks had to wait for every earlier full-suite round to finish, and delivery slowed noticeably. Point 4 of ADR-0128 removed this lock on 10-27, keeping only `full-suite.lock`, which makes full-suite verification and integration in the same repository mutually exclusive.

After it was removed, several sessions ran `auto`, `full`, and browser e2e on this machine at the same time. On 2026-11-16, machine-wide CPU was measured at 97% and memory at 84%, and time-limited cases (service readiness, vitest workers, browser waits) failed with timeouts as a result. Each session investigated these failures as code problems, spending more time on problems that didn't exist than queuing would have cost, and test conclusions were no longer trustworthy.

## Decision

1. **The official entry point queues by machine-wide slots instead of serializing everything.** There are 2 slots by default, adjustable with the environment variable `PEACH_TEST_SLOTS`. The slot folder is under the user folder and shared by all checkouts and worktrees on the machine: `%LOCALAPPDATA%\peach-test-locks\slots\` on Windows, `~/.local/state/peach-test-locks/slots/` on macOS/Linux.
2. **Slots are taken by expected load.** When the serial run time of the files to run, estimated from locally measured seconds, reaches 60% of the full suite (a new `full` run always does), all slots are taken one by one in order starting from slot 1. Other `auto` runs, explicit domains, and resumed runs take 1. `-Focus` with browser e2e files or more than 10 test files takes 1; `-Focus` with at most 10 Python or Vitest files takes none. Reusing a valid record, CI jobs, and shards and isolated reruns dispatched by a run that holds slots don't queue.
3. **Queue in order of arrival.** The queue ticket of `full-suite.lock` is reused: only the run at the front of the queue goes to take slots. When a full-suite run has taken only some of the slots, it keeps its ticket, and later runs don't jump the queue. While waiting, it prints each slot's scope, pid, worktree path, start time, and elapsed time every minute. Queuing has no time limit, and the test entry point's wait for `full-suite.lock` also drops the previous 30-minute cap; the mutual exclusion of `full-suite.lock` for code consistency stays as before.
4. **Slots are reclaimed when the process exits.** Slots are operating system file locks, released when the holding process exits or is killed; holder records whose pid has exited or been reused are no longer reported.
5. **Lock order is fixed.** `full-suite.lock` first, then the same-state verification lock, and the machine-wide slots last; a run holding slots doesn't wait for any other lock. Multiple slots are only taken in numeric order, so two full-suite runs can't each hold a part and wait for each other.
6. **Isolated reruns happen within the slots.** Individual reruns of failed files keep using the slots held by the current run, by which time all of its shards have finished; targeted debugging without slots queues for 1 first and then reruns.
7. **Slot settings don't go into the test record's environment fingerprint.** `PEACH_TEST_SLOTS` and the holding marker `PEACH_TEST_SLOTS_HELD` only decide when a run starts and don't change the environment being verified; sessions with different slot settings still accept each other's records, and `ready` and `integrate` don't refuse because of it.

## Rationale

- Slots are looser than serializing the whole machine: two `auto` runs or targeted browser debugging can run at the same time, and only a full-suite run takes the whole machine. They're stricter than no limit at all: at most two heavy loads run at once, and time-limited cases are no longer squeezed into timeouts.
- Waiting time buys trustworthy results. One round of timing false positives makes a session rerun the full suite and investigate a problem that doesn't exist, taking far longer than queuing; printing the holders while queuing lets the waiter judge how long the wait will be.
- Judging weight by label misses cases: of 258 local runs over the past two weeks that ran more than 200 test files, about 141 weren't labeled `full`. Estimated by measured seconds, `auto` that selects several domains takes all slots too.
- When the lock wait cap is shorter than the full suite itself (`full-suite.lock` at 30 minutes, the full suite's p90 at about 55 minutes), runs further back in line are bound to time out and exit, which happened 8 times in two weeks; queuing in order and waiting indefinitely gives more predictable results.
- If isolated reruns of intermittent failures still run under high load, real problems get judged as intermittent, or intermittent ones fail again; only rerunning within the slots can tell the two apart.
- Small-scope targeted Python and Vitest debugging has low load and frequent debug loops, and the cost of queuing outweighs the resource contention it causes, so it doesn't take a slot.

## Consequences

- Only one full-suite round runs on the machine at a time. When several workers run in parallel, workers only run targeted tests, and `auto` and `full` are run once on the integration branch; queuing is normal, and `PEACH_TEST_SLOTS` isn't adjusted to jump the queue.
- For timing failures, check slot usage and `agent_worktree.py processes` first, then decide whether it's a code problem.
- The machine-wide heavy-load lock mentioned in ADR-0121 is replaced by the machine-wide slots. `scripts/machine_lock.py` switches to taking all slots. GitHub-hosted runners have one machine per job, so CI doesn't queue and doesn't depend on the slot folder existing; if self-hosted runners come back into use, they still wrap builds and smoke tests with it and share the same set of slots with local tests.
- When a holder gets stuck, waiters wait indefinitely; the per-minute usage report gives the pid and worktree, and a person decides whether to end it.
- Slots only constrain runs through the test entry point or `machine_lock.py`; builds, preview services, and browsers that developers start by hand aren't constrained.
