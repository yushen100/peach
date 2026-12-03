<!-- translated-from: docs/zh-CN/adr/0077-follow-reuploads-join-on-a-work-specific-length.md sha256:63a810e112a7 -->

# ADR-0077: Next-day reuploads are grouped by a work-specific millisecond duration

**English** · [简体中文](../zh-CN/adr/0077-follow-reuploads-join-on-a-work-specific-length.md)

- Status: Accepted
- Date: 2026-09-26
- Revises: [ADR-0058](0058-follow-bursts-anchor-on-declared-origins.md) (next-day reuploads kept apart under "Consequences": grouped by a work-specific millisecond duration)

## Context

Memz's Grace Ashcroft animation on rule34.xxx was split into two cards: 18148361 was uploaded on 07-18,
and 18193355 and 18193376 on 07-23. The three posts are the same 60.054-second animation, but the burst criterion couldn't connect them:

- They're more than 4 days apart, beyond the 3-hour burst window.
- The last two posts have an extra `resident_evil_9:_requiem`, so their sets of identity tags differ.

The only usable evidence left was the duration. On 2026-09-26, two other approaches were checked read-only against the real ledger:

| Criterion | Result |
| --- | --- |
| File MD5 (`content_hash`) | All three posts differ; they were re-encoded on reupload |
| Thumbnail image signature | The two pairs differ by 12 and 14 in dHash and 55 and 67 in color blocks: the site took different frames when generating thumbnails |

## Decision

`follow_store._align_reuploads` runs after the burst criterion, and merges the groups of two posts only when all four conditions hold:

1. Same source, the same duration to the millisecond, and this duration appears in this source on only one combination of characters. Durations in whole
   seconds don't count.
2. The same set of character tags; work tags aren't considered.
3. Jaccard overlap of general tags of at least 0.5, the same threshold as the burst criterion.
4. Posting times at least 3 hours apart; several posts in the same time window are handled by the burst criterion.

What's merged are the keys of whole groups. Groups with a declared source or a shared `group_hint` only act as anchors, and one merge can have only one anchor. Fixed export lengths in condition 1
are determined from all entries before filtering (the `population` of `FollowStore.group`), not from the current page.

## Basis

A read-only trial run on 16649 visible entries in 11957 groups:

| Criterion | Newly merged groups | Spot check |
| --- | --- | --- |
| Same source, same characters, same millisecond duration, overlap ≥ 0.5 | 60 | 43 Raven posts by LazyProcrastinator within an hour strung into one card |
| Also requiring at least 3 hours apart | 38 | Groups at 20.02, 31.232, and 45.045 seconds make up half, with mostly different images |
| **Also requiring the duration to belong to only one character combination (adopted)** | 14 | Each group checked by contact image, including Memz; no existing group was split |

The distribution of fixed export lengths has no middle ground: the durations of merged groups appear in the same source on either 55 to 98 character
combinations (LazyProcrastinator's 20.02 seconds is 600 frames at 29.97 fps), or only 1 to 3.

Overlap threshold: three pairs of reuploads with identical thumbnails had overlaps of 0.96, 0.69, and 0.47; among different animations from the same source
with the same duration found in spot checks, the highest was 0.40.

## Rejected alternatives

- Merging by thumbnail image. Reuploaded thumbnails use different frames, so even the Memz pair can't be detected.
- Merging by file hash. Reuploads are all re-encoded; of the 293 files with the same hash split across two cards, most are the same banner image shared by pawchive's
  monthly posts.
- Adding a tolerance to duration. 60.054 and 60.075 differ by only 0.021 seconds, yet they're two export lengths from two different authors.

## Consequences

- The pair with an overlap of 0.47 (InitialA's 7657264 and 7664287) stays apart.
- Reuploads with a fixed export length stay apart: LazyProcrastinator's 17799100 and 17809026 have identical thumbnails,
  with a duration of 20.02 seconds.
- Reuploads where each post states a different source stay apart, for example two tweets Pantsushi3D posted 392 days apart.
- When an author uses only one character combination, their fixed export length is also taken as a work-specific duration; two videos of the same character a few days apart
  with durations identical to the millisecond and more than half their tags overlapping will be merged.
