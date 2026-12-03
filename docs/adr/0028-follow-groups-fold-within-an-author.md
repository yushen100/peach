<!-- translated-from: docs/zh-CN/adr/0028-follow-groups-fold-within-an-author.md sha256:b837bdc604bb -->

# ADR-0028: Follow groups fold similar titles under the same author, and the list paginates by group

**English** · [简体中文](../zh-CN/adr/0028-follow-groups-fold-within-an-author.md)

- Status: Accepted
- Date: 2026-09-14

## Context

ADR-0019 only judges two entries to be the same work when their normalized titles are exactly the same, and lists "fuzzy matching on title similarity for cross-site merging" as a rejected option, on the grounds that two works merged into one card is much worse than one extra card. This criterion leaves three kinds of duplicate cards on the follow page:

1. Creators split posts by resolution. Pantsushi's three posts `2B Love at Sunset - 720p`, `- 1080p`, and `- 4K Ultra HD Unwatermarked`: the trailing words of the last post aren't in the variant word list, so the keys don't match.
2. When the same work is uploaded on another site, the title includes the author's name. The source of rule34video's `2B Love at Sunset [pantsushi] 4K` isn't bound to an entity, so there's no alias to strip when it's stored.
3. The list paginates by entry before grouping. When other entries come between several copies of the same work, they fall on two adjacent pages and show up as two cards.

The goal is to reduce duplicates on the page as much as possible, not just for one particular site.

## Decision

**1. Strip the author's name before grouping.** `FollowStore.group` receives each source's author key (computed the same way as `author_key`) and the ways this author's name is written across all sources. Adjacent words in `release_key` that together equal a name are stripped, but the stripped key must satisfy two conditions: at least two words remain, and it matches this author's other entries (identical, or their beginning). Name stripping only groups copies by the same author together; it isn't used to collide with other authors' keys.

**2. Similar-title grouping covers all sources of the same author.** When one entry's key equals another entry's key plus a trailing segment, it's grouped under that entry, but only when four conditions all hold: the entry with the trailing segment carries its own variant marker; the key being extended has at least two words; the trailing segment has at most 4 words and contains no numbers or sequel words such as `part` and `episode`; and the two were published no more than 7 days apart.

**3. Across different authors, only identical keys and `group_hint` count.**

**4. The list groups and sorts the whole batch first, then paginates.** `limit` and `offset` count groups; going straight to a detail view fetches the whole group that the entry belongs to.

All of this is computed at read time and doesn't rewrite the ledger.

## Basis

On 2026-09-14, a read-only trial calculation on the real ledger, with 14030 visible entries:

| Option | Groups | Spot-check conclusion |
| --- | --- | --- |
| ADR-0019 criterion | 10654 | — |
| Strip author names only | 10 fewer groups | Basically correct |
| Name stripping + same author, 7-day window | 15 fewer groups again | 1 wrong group: `Tifa [Miwo3x]` merged into `Tifa Lifeguard`, blocked by "the key being extended has at least two words" |
| Name stripping + same author, 30-day window | 71 fewer groups again | Different WIPs by the same author, such as `Panam Car Stuff` and `Panam Drink`, were merged; not adopted |
| This decision | 10627 | 20 groups changed membership; spot checks found no two works merged into one; the number of cross-author groups is unchanged |

Cut into pages of 60, 427 groups had members spanning pages. Grouping all 14030 entries at once takes 0.08 seconds.

## Rejected alternatives

- Merging similar titles across authors. Different authors often draw the same character; `Kyrie Canaan` and `Tifa x Aerith` each have one work under two different authors, and similar titles don't mean the same work.
- Widening the time window to more than 30 days. One author's WIPs over consecutive weeks have similar titles, and a wider window merges them.
- Maintaining a keyword list for cross-site copies. Every site writes things differently (`[NO WM] [Miwo] [4K] [60FPS]`, `- 4K Ultra HD Unwatermarked`), so a word list can't keep up; keywords only serve as supporting evidence for "the entry with the trailing segment carries its own variant marker".

## Consequences

Posts split by version of the same work and the same author's uploads on other sites merge into one card. The cost of a wrong merge is that a card mixes in versions of another work by the same author, which the conditions above keep in check; when a wrong merge is found, add conditions rather than going back to paginating by entry. The number of entries on a page varies with group size, and the frontend's "Load more" continues fetching by group.
