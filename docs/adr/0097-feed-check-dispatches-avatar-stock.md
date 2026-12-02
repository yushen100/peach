<!-- translated-from: docs/zh-CN/adr/0097-feed-check-dispatches-avatar-stock.md sha256:70783b69be44 -->

# ADR-0097: Each scheduled subscription pull dispatches the avatar backlog

**English** · [简体中文](../zh-CN/adr/0097-feed-check-dispatches-avatar-stock.md)

- Status: Accepted
- Date: 2026-10-09
- Revises: [ADR-0053](0053-followups-dispatch-when-a-run-settles.md) (point 2, "the entry point for backlog dispatch": each scheduled subscription pull dispatches the avatar backlog)

## Context

Existing entities missing avatars depend on backlog dispatch. Backlog dispatch only happens when metadata processing wraps up (ADR-0053 point 2). When no new files enter the library and metadata processing doesn't run for a long time, no avatar tasks are created, even if the gallery already has usable candidates.

## Decision

**`feed-check` also dispatches the avatar backlog when it settles.** The subscription's own follow-ups come first, and all the slots left in `MAX_FOLLOWUPS` go to `avatar_followup.stock`. The ordering and "items tried without change aren't dispatched again" (ADR-0053 point 3) are the same as in the metadata processing wrap-up. Both places dispatch the same backlog with the same fingerprint markers, so the same entity isn't tried twice just because there are two entry points.

Avatar filling doesn't write to the ledger and runs in its own lane, so it doesn't compete with the ledger-writing lane used for fetching metadata and filling aliases. The other three backlogs, filling aliases, filling actress profiles, and filling labels, are still dispatched only when metadata processing wraps up: they write to the ledger, each item asks two or three sites, and their quotas are set by ADR-0053.

## Consequences

- On days without metadata processing, the avatar backlog is also advanced by the scheduled pull; each round is limited by the remaining quota of `MAX_FOLLOWUPS`.
- The criteria haven't changed at all: the unique gallery hit, face matching, gallery corroboration, cropping faces from covers, covers outside the library, and the small-image fallback all work as before. Items tried but not installed aren't dispatched again as long as their fingerprint doesn't change.
