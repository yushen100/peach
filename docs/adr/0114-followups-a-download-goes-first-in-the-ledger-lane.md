<!-- translated-from: docs/zh-CN/adr/0114-followups-a-download-goes-first-in-the-ledger-lane.md sha256:6cf012734204 -->

# ADR-0114: Cloud download post-processing goes first in the ledger lane

**English** · [简体中文](../zh-CN/adr/0114-followups-a-download-goes-first-in-the-ledger-lane.md)

- Status: Accepted
- Date: 2026-10-22
- Revises: [ADR-0040](0040-tasks-declare-followups-at-the-end.md) (follow-up priority under "Unresolved": cloud download post-processing goes first in the ledger lane)

## Context

Follow-ups that write to the ledger share one `ledger` lane, which runs one at a time (ADR-0040 point 2) and picks them up in queue order. There are nine kinds of follow-ups in this lane. Fetching new release metadata (ADR-0042 point 6) runs in batches of 24 videos; when a source can't be reached, each video waits out its full metadata budget, and with several batches queued, it takes one to several hours. Cloud download post-processing was queued behind them, so a finished download had to wait for these background batches before the full video was identified, the code written, and the files organized into the library, and that is exactly what the user just did and is waiting on.

## Decision

**1. Follow-up types can declare `jumps_queue`.** Follow-ups with this flag are picked up before other kinds in their own lane, and within the same tier they still run in id order. The one in flight isn't interrupted; jumping the queue only decides which one is picked up next.

**2. For now, only cloud download post-processing jumps the queue.** The criterion is "a person just did something and is waiting for it to finish"; background backlogs such as filling metadata, avatars, and sample images don't jump the queue. Any new kind that jumps the queue must be able to say what the user is waiting for.

## Consequences

- Download post-processing waits at most for the one follow-up in flight on the lane to finish, not for a whole queue of background batches.
- When cloud downloads keep coming in, background batches get pushed back; downloads are started by the user one video at a time, so the volume is bounded and background batches won't starve.
- The lane is still serial, and the ledger write lock constraints don't change.
