<!-- translated-from: docs/zh-CN/adr/0058-follow-bursts-anchor-on-declared-origins.md sha256:2c501bbe361f -->

# ADR-0058: Burst posts attach to the group in the same batch that has a declared source, and bursts and consecutive numbers both use site ids

**English** · [简体中文](../zh-CN/adr/0058-follow-bursts-anchor-on-declared-origins.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0046](0046-follow-booru-bursts-fold-into-one-work.md) (the decision's "only handle entries without an origin, with identity judged only by work and character tags")
- Revises: [ADR-0045](0045-follow-upload-packs-fold-per-character.md) (the "id gap" in point 3 of the decision)
- Revised by: [ADR-0077](0077-follow-reuploads-join-on-a-work-specific-length.md) (the next-day reuploads kept separate under "Consequences": grouped by the work's own millisecond duration)

## Context

On the follow page, there were three places where cards by the same author from the same day weren't combined into one; the ledger was checked item by item:

| Sample | Which condition blocked it | Actual values |
| --- | --- | --- |
| InitialA's Lily Artemis II on rule34.paheal | The burst criterion only accepts posts without an origin; paheal gives no tag categories, so the identity set is empty | 9 posts in the same batch, 8 with the origin subscribestar 2685233; the last one didn't state it and came 25 seconds later |
| LazyProcrastinator's Barney's Mom on rule34video | The consecutive-id gap exceeds 30 | `Riding` 4608531 and the next one, 4608595, differ by 64; both are 20 seconds long |
| Two posts by Rekin3D on rule34.xxx | The identity has an extra `horseguy`; one post has an origin | Uploaded on the site on 05-01 and 05-20, with ids differing by 198043 |

The third sample isn't a missed merge. Both posts were recorded at 09-14 03:0x, which is dapi's `change` (last modified time):
on 09-14 someone edited the tags of both posts together. Rows recorded before the fix that takes the upload time from the details page's Posted field (a6ff2138),
and whose categories have already been filled, won't go through the second stage again, so their `published_at` stays at the moment the tags were edited.

This also shows that ADR-0046 looking only at time isn't enough: when a batch of old posts has its tags edited together, posts uploaded separately months ago become
"bursts within a few minutes".

## Decision

Burst criterion (`follow_store._align_tag_bursts`):

1. Posts that have an origin or share a `group_hint` with other entries take part in the judgment, but only as anchors, and their keys don't change. When a run of posts without an origin
   matches, within 3 hours before and after and by the same identity and overlap, anchors that are all in the same group, the run is put into that group;
   if it matches two or more groups, the posts are only grouped among themselves within the run.
2. This step comes after `_align_by_group_hint`, so the group containing the anchor already shares one key.
3. The site ids of adjacent posts differ by no more than 3000, and the same holds between an anchor and a post. Sites whose ids aren't purely numeric only look at time.
4. For sites where everything in `tag_types` is general (rule34.paheal), the identity is the whole set of tags (lowercased), and it only counts when the whole set is identical.

Consecutive-number criterion (`follow_store._align_upload_packs`): the id gap between adjacent entries is widened from 30 to 100; the other
conditions are unchanged.

## Evidence

A read-only trial calculation on the real ledger on 2026-09-24, with 16019 visible entries and 11745 groups:

| Criterion | New groups merged | Entries merged in | Old groups split | Spot-check conclusion |
| --- | --- | --- | --- | --- |
| Bursts attach to anchors, time only | 16 | 23 | 0 | 8 groups had id differences of 20,000 to 970,000; all 7 groups with upload times obtained were 4 days to 3 months apart |
| **Bursts attach to anchors, plus an id cap of 3000 (adopted)** | 8 | 14 | 1 | All 8 groups were the same batch; the split group had an id difference of 776581, uploaded on the site on 02-14 and 04-24 |
| **Plus widening the consecutive-number gap to 100 (adopted)** | 2 more | 2 more | 0 | One Barney's Mom pack, and three subtitle versions of the same video by Taka84 |

The final group count is 11730; by source: 5 groups on rule34.xxx, 2 on rule34.paheal, 2 on rule34video, and
1 mixed group (with the main entry on pawchive). The per-group records, thumbnail URLs, and judgments are in the main checkout at
`build/fgm-audit.csv`.

The value of the id cap: of the 349 adjacent pairs in existing burst runs, 347 have id differences of no more than 1000, one is 1383 (the same batch of images within 3 minutes),
and one is 776581 (the group split above). rule34.xxx measures at about 10,000 new ids per day, so 3000 is roughly
7 hours, wider than the 3-hour time window, and only blocks false bursts caused by tag edits.

The value of the consecutive-number gap: among adjacent pairs that satisfy every condition except the id, those with id differences of 44, 48, and 64 are all on the same day; the next
pair up is 263, which already crosses a day (`Ashley (black, full ver.)` and `(white, full ver.)`), and further up,
`Lavinia-cowgirl` and `Lavinia-doggystyle` differ by 300 and are a day apart, being two new clips of the same character.

## Rejected alternatives

- Correct the tag-edit time back to the upload time before judging. That would mean re-requesting the details page of every old post, which is a backfill on the fetching side
  and can't be done with a read-time criterion; the read-time criterion blocks it with ids first, and backfilling is a separate discussion.
- When an anchor matches two or more groups, attach to the nearest one. The source itself split them into several works, so any choice would be a guess.
- Widen the consecutive-number gap to 300 or more. New clips of the same character from a different day would be merged in, and the user decided that new works a few days apart aren't merged.

## Consequences

A post in the same batch that didn't state its origin follows the group that has one, and bursts on paheal can be recognized too. What's still missed is the same
clip reuploaded a few days later (InitialA's 11127566 and 11176396 have identical durations down to the millisecond and were uploaded 6 days apart on the site),
which stays separate under the boundary of not merging across days. For old rows whose recorded time is `change`, the date on the card is still the day the tags were edited.
