<!-- translated-from: docs/zh-CN/adr/0084-followups-continue-in-place-until-the-stock-is-done.md sha256:1c36bf00e232 -->

# ADR-0084: A backlog follow-up that made progress but isn't done continues in place

**English** · [简体中文](../zh-CN/adr/0084-followups-continue-in-place-until-the-stock-is-done.md)

- Status: Accepted
- Date: 2026-09-28
- Revises: [ADR-0040](0040-tasks-declare-followups-at-the-end.md) (point 1: when a backlog follow-up makes progress but isn't finished, another one is queued in place)
- Revises: [ADR-0068](0068-code-sample-images-group-the-photo-tab.md) (point 3, "fetching runs as a follow-up")

## Context

Filling in code sample images (ADR-0068) dispatched only one follow-up when the processing chain settled, and one follow-up asked about at most 30 videos. The processing chain is triggered manually,
and it stopped after 7 rounds in three days live: of 1692 codes, 70 had sample images, and of 845 actresses with coded videos, 763 had an empty photo tab.
The 760-plus videos queued, at 30 per round, would take dozens of processing runs to fill in.

Dispatching another level further down doesn't work either: each level `enqueue_followups` dispatches adds one to the depth, `MAX_FOLLOWUP_DEPTH` is 2,
and the backlog needs dozens of rounds.

## Decision

**1. A follow-up can say "not done yet" when it settles.** The handler's summary carries `continue: true`, and after this follow-up settles, the scheduler
calls `TaskRunStore.continue_followup`, which queues another `pending` under the same parent task, at the same level, with the same key.
This is still "declared by the task result" (point 1 of ADR-0040); it just doesn't go deeper. The new row has the largest id, so other follow-ups already queued
in the same channel run first, and the channel that writes the ledger isn't monopolized by it.

**2. The handler guarantees that it stops.** It only says to continue when "this round made progress and there's still more to fill in".
Progress for sample images means one video landed, a site said it has none (recorded for 7 days), or a snapshot was checked for the first time and had no sample images (recorded for 7 days, with the next round asking over the network instead);
each unit of progress removes one video from the queue or moves it down to the network tier, so continuation always stops. Checking a snapshot counts only once: if it counted every round,
then while that site was in cooldown every round would "make progress", and continuation would never stop. If a round is entirely blocked by cooldowns and makes no progress,
it doesn't continue, and waits for the next processing chain settlement to dispatch again.

**3. Items already in snapshots don't use network quota.** One sample image follow-up looks at up to 500 videos (`SCAN`), of which at most 30 are asked over the network (`BATCH`),
within 150 seconds; the videos left when quota or time runs out are recorded as "left for the next round", and the ones further on that are already in snapshots still land.

## Consequences

- After the next processing chain settlement, sample image follow-ups run round after round until the backlog is filled. Measured on 2026-09-28: the first round took about a minute and filled in 32 videos;
  of the 762 videos queued, snapshots could directly give sample images for only 3, and 565 snapshots were r18dev metadata without a sample image field,
  so the backlog depends mainly on the network, about twenty-odd rounds at 30 videos per round. Each round's summary on the activity page reads "N videos still to fill in; queuing the next round" or "waiting for the next processing run".
- FC2, KMIB, and uncensored categories have no official sample image site (point 2 of ADR-0068), so they aren't queued, and continuation doesn't spin idly on them.
- Other follow-ups that want continuation should follow these two points: the summary carries `continue`, and only when there was real progress.
