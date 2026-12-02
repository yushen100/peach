<!-- translated-from: docs/zh-CN/adr/0046-follow-booru-bursts-fold-into-one-work.md sha256:9da34110f06b -->

# ADR-0046: The follow page folds burst posts of the same work on a booru into one group

**English** · [简体中文](../zh-CN/adr/0046-follow-booru-bursts-fold-into-one-work.md)

- Status: Accepted
- Date: 2026-09-23
- Revises: [ADR-0019](0019-site-follow-connectors-and-variant-grouping.md) (relaxes "booru entries are merged only by `group_hint`")
- Revised by: [ADR-0058](0058-follow-bursts-anchor-on-declared-origins.md) (the decision's "only handle entries without an origin, with identity judged only by work and character tags")
- Relations: like [ADR-0028](0028-follow-groups-fold-within-an-author.md), computed at read time

## Context

Booru posts have no title; the "title" on the card is assembled from tags. So ADR-0019 specifies that such entries
(`title_is_name=False`) each form their own group, and only a `group_hint` declared by the source can link them: the posts'
`source` points to the same fanbox post, or they share the same on-site parent post.

In practice, often neither signal is present. On rule34.xxx, LazyProcrastinator's Angel (KOF) animation is split into 6 posts by landscape,
portrait, and several camera angles, and a Code Vein 2 piece is split into 4 posts, each uploaded back to back within a few minutes, with an empty `source`
and a `parent_id` of 0. On the follow page they're 6 and 4 nearly identical cards. In the real
ledger on 2026-09-23, 1829 of rule34.xxx's 4541 entries had no `source`.

## Decision

Booru entries without an origin are put into the same group when all four conditions hold:

1. The same source.
2. Exactly the same set of work and character tags (`copyright` and `character` in `tag_types`). The viewer `you` in POV
   doesn't count as an identity; nearly every entry has it.
3. Ordered by publish time, adjacent entries are no more than 3 hours apart.
4. The Jaccard overlap of general tags with some entry in the group is at least 0.5.

Only entries whose titles are assembled from tags (`title_from='tags'`), have no `source`, and don't share a `group_hint` with other entries
are handled. Origins and parent-post relationships given by the source itself are more reliable than inference, and inference isn't used to change them. Tag categories have to wait for the details page to fill them in,
so entries without `tag_types` yet don't take part for now.

The implementation is `follow_store._align_tag_bursts`, computed at read time without rewriting the ledger.

## Evidence

A read-only trial calculation on the real ledger on 2026-09-23, with 16321 visible entries:

| Criterion | Groups merged | Cards removed |
| --- | --- | --- |
| 1-hour window, overlap 0.7 | 101 | 172 |
| 3-hour window, overlap 0.7 | 101 | 174 |
| **3-hour window, overlap 0.5 (adopted)** | 147 | 328 |
| 24-hour window, overlap 0.5 | 150 | 337 |

Widening the window from 1 hour to 24 hours barely changes the result, which shows that burst posts really are concentrated within a few minutes. 3 hours covers
the Angel (KOF) group: one of its 6 posts has a timestamp 2.7 hours later (dapi gives `change`, which moves later whenever the post's tags
are edited). The overall group count drops from 12243 to 11914.

With overlap at 0.5, about a third of the groups have fairly different tags within the group, for example 5 posts of the same character within 6 minutes, each with
a different action. This is the same situation ADR-0019 recorded, "one fanbox post is cut into 6 segments on rule34.xxx";
merging them into one card with the badge reading "N videos" is the result the user confirmed.

## Rejected alternatives

- Group only by title similarity. Titles assembled from tags aren't names, and ADR-0019's reasoning still holds.
- Group bursts across sources and authors. Different authors draw the same character on the same day.
- Judge bursts by consecutive post ids. Ids only show order, not how much time passed in between.

## Consequences

Burst posts of the same work are combined into one card. The cost of a wrong merge is that two works by the same author on the same day, under the same character, end up in
one card; this is contained by "exactly the same character set" and the tag overlap. When a wrong merge is found, tighten the overlap rather than going back to one card per post.
