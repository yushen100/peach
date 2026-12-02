<!-- translated-from: docs/zh-CN/adr/0071-stock-studios-take-their-share-before-avatars.md sha256:c1eb9677c4ee -->

# ADR-0071: Backlog labels take a small share before actress avatars

**English** · [简体中文](../zh-CN/adr/0071-stock-studios-take-their-share-before-avatars.md)

- Status: Accepted
- Date: 2026-09-25
- Revises: [ADR-0053](0053-followups-dispatch-when-a-run-settles.md) (the backlog order in point 2, "quotas go to new entities first, and the rest to the backlog": backlog labels take a small share first)

## Context

Under ADR-0053, of the `MAX_FOLLOWUPS` (64) follow-ups each round, the backlog went first to actresses missing images and only last to labels without a logo.
After the alias and actress profile follow-ups each reserve their quotas, avatars take the remaining slots; when the backlog of missing avatars stays large, the label tasks at the end of the line starve.

## Decision

**1. Labels go first, at most 8.** The backlog is now taken as follows: the alias and actress profile follow-ups first compute their own shares, then labels take at most `studio_followup.STOCK_SHARE` (8)
before actress avatars, and avatars take the rest. Slots labels don't use still go to avatars.

**2. The share is kept small.** Items tried without change aren't dispatched again (point 3 of ADR-0053), so labels that have been processed don't keep taking slots.

## Consequences

- When processing tasks settle, tasks are dispatched first to labels missing a logo, prioritized by video count.
- Avatars get at most 8 fewer slots per round; the backlog advances a little more slowly, at the same order of magnitude.
