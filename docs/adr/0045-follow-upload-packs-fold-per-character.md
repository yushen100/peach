<!-- translated-from: docs/zh-CN/adr/0045-follow-upload-packs-fold-per-character.md sha256:0655cfaf8e03 -->

# ADR-0045: The follow page folds batches of short clips uploaded together into one pack per character

**English** · [简体中文](../zh-CN/adr/0045-follow-upload-packs-fold-per-character.md)

- Status: Accepted
- Date: 2026-09-23
- Revised by: [ADR-0058](0058-follow-bursts-anchor-on-declared-origins.md) (the "id gap" in point 3 of the decision)
- Relations: like [ADR-0028](0028-follow-groups-fold-within-an-author.md) and
  [ADR-0046](0046-follow-booru-bursts-fold-into-one-work.md), computed at read time

## Context

On rule34video, one kind of work is a "pack": one project exports several short clips of the same length, uploaded back to back.
A KOF beach animation by LazyProcrastinator is seven 20-second clips: `Angel-handjob`,
`Angel-missionary`, `Mai-blowjob`, `Mai-doggy`, and so on. The titles all differ, the site gives no origin,
and the publish time only has day-level precision like "1 week ago", so none of the existing criteria can link them.

What they share is the on-site video id: it's an upload sequence number that increases across the whole site, and the ids of these 7 clips differ by only 4 to 20.

## Decision

For sites registered with `sequential_upload_ids=True` (currently only rule34video), entries for which all five conditions hold
are grouped together:

1. The same source.
2. The same character name at the start of the title: take the part before the first separator (` - `, `-`, `[`, `(`, and so on), up to 3 words;
   if there's no separator, take the first word, skipping articles and words containing digits (dates, sequence numbers).
3. Ordered by on-site id, adjacent entries differ by no more than 30.
4. Durations differ by no more than 1 second.
5. The work categories (`copyright`) overlap.

When both entries carry general tags of the form `name (work)` but none of them match, they're split apart. This is what separates titles that start with a series name
and put the characters afterward (`Summer Fantasy – Cindy & Lunafreya` and `– Tifa & Aerith`).
`Chloeangelva (VA)`, of the same form in the artist category, is a voice actor and doesn't count as a character.

**Keeping different characters apart is a boundary the user set.** Angel and Mai in the same pack are two groups, not one.

Grouping merges by key: when one entry is merged in, the copies from other sites with the same key come along with it. The implementation is
`follow_store._align_upload_packs`.

In the same change, `origin_group_key` adds https to origins missing a protocol before parsing, and `group_hint` is recomputed from
the origin at read time. In practice, for the same tweet on rule34.xxx, one post wrote `https://x.com/…` and another wrote only `x.com/…`;
without adding the protocol, the latter post's origin wasn't recognized, and the two posts were split into two cards.

## Evidence

A read-only trial calculation on the real ledger on 2026-09-23: with 16324 visible entries, the number of groups dropped from 11916 to 11765, with 84 newly merged
groups.

| Criterion | rule34video merged groups | Cards removed | Spot-check conclusion |
| --- | --- | --- | --- |
| Consecutive ids only (differing by no more than 100) | 139 | 487 | Not adopted: when dozens of old works are back-filled at once, the ids are also consecutive, and one group of 23 spans months |
| Consecutive ids + same duration + overlapping categories | 123 | 277 | Not adopted: different characters in the same pack were merged (Madam M, Jihl, Rinoa) |
| **Plus character name and character tags (adopted)** | 84 | about 150 | A spot check of 28 groups found no different characters merged |

## Rejected alternatives

- Group by consecutive ids alone. When an uploader back-fills old works, the ids are also consecutive.
- Merge different characters in the same pack into one card. The user explicitly asked for them to be separate.
- Guess characters from general tags. rule34video doesn't distinguish character tags from action tags; only the `name (work)`
  form can be recognized, and it's used only as grounds for splitting, not for merging.

## Consequences

A pack of short clips of the same character becomes one card, with the badge reading "N videos". The cost of a wrong merge is that two works of the same character, from the same day,
with the same length end up in one card; when a wrong merge is found, tighten the id gap or the duration tolerance.
