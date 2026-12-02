<!-- translated-from: docs/zh-CN/adr/0053-followups-dispatch-when-a-run-settles.md sha256:7362aa042752 -->

# ADR-0053: Dispatch follow-ups once a run settles, and dispatch a slice of the backlog missing images each round

**English** · [简体中文](../zh-CN/adr/0053-followups-dispatch-when-a-run-settles.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0040](0040-tasks-declare-followups-at-the-end.md) (points 4 and 7: declared follow-ups are dispatched regardless of the parent task's status; a portion of the backlog missing images is dispatched each round)
- Revised by: [ADR-0056](0056-gallery-avatars-are-matched-by-cover-faces.md) (point 3, "the actress fingerprint")
- Revised by: [ADR-0063](0063-alias-followups-enter-av-neme-by-page-name-and-retry-unfetched.md) (point 3, "items tried without change aren't dispatched again": "not obtained" can be redispatched)
- Revised by: [ADR-0071](0071-stock-studios-take-their-share-before-avatars.md) (the order within the backlog in point 2, "quotas go to new entities first, and the rest to the backlog": backlog labels take a small share first)
- Revised by: [ADR-0074](0074-offsite-single-works-vouch-for-a-cover-face.md) (the fingerprint for the avatar backlog)
- Revised by: [ADR-0097](0097-feed-check-dispatches-avatar-stock.md) (point 2, "the entry point for backlog dispatch": each scheduled subscription pull dispatches the avatar backlog)

## Context

After the avatar follow-up (ADR-0040) and the label follow-up (ADR-0052) went live, `task_run` had not a single `entity-avatar`
row. Of the six processing runs after launch, three were `failed`, three were `interrupted`, and none succeeded; the reason for those three
`failed` runs was only pending items left for a person, like "256 items need processing, 27 of which hit source rate limits".
At settlement, `process_library` writes `status='failed' if issue_count else 'complete'`, and point 4 of ADR-0040
says that when the parent task fails, no follow-ups are dispatched, so the two follow-ups never ran.

The second gap is the dispatch scope: follow-ups were only dispatched for "entities newly registered this round" and "actresses on videos whose cover changed
this round". Of the 211 actresses in the whole library without avatars, 175 were registered before follow-ups went live, so even if every future round succeeded,
their turn would never come. For 76 of them, a face can be cropped from the cover of a solo video.

## Decision

**1. Declared follow-ups are dispatched regardless of the parent task's status.** A processing task only declares follow-ups at the moment it settles;
runs that throw an exception midway never reach that step, and `BackgroundJob` also clears midway declarations on the exception path. So
"were follow-ups declared" is itself the criterion for "did this round run to completion". A round that leaves pending items is still recorded as
`failed`, the conclusion of that line on the activity page is unchanged, and follow-ups are still dispatched. The other half of point 4 of ADR-0040 is unchanged: a failed follow-up
doesn't change the parent task's verdict.

**2. Quotas go to new entities first, and the rest to the backlog.** Each round has at most `MAX_FOLLOWUPS` (64): newly registered entities come first,
then actresses in the library still missing images (no avatar, or an installed cover crop or whole cover), in descending order of video count,
and finally labels with no logo on disk. The backlog advances a slice each round, with no need for a separate one-off batch job.

**3. Items tried without change aren't dispatched again.** Backlog entities for which no image can be found still lack images every round, so judging only "is it missing" would have the same batch
fill the quota every round. When a follow-up finishes, it records the entity's fingerprint at the time: for actresses, the video count; for labels, the video count and the number of official site and catalog
links. If the fingerprint hasn't changed, it isn't dispatched again; one more video or one more link means one more try. The marker lives in
`generated/provider-cache/followup-attempts/`, one file per item; task records keep only 20 rows per kind,
which can't hold these markers.

## Consequences

- When the next processing run settles, 64 follow-ups covering new entities plus the backlog start running: first actresses with many videos and missing images, then labels.
- Neither criterion, cover face cropping nor a unique gallery hit, has changed a word; those with several gallery images under the same name, or with unconsolidated aliases, still can't be installed,
  and need their own criteria (alias import, face comparison), which are outside this ADR.
- Deleting the files under `followup-attempts/` is the same as putting those entities back in the queue for the next round.
