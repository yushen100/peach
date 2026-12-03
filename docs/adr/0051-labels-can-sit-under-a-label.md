<!-- translated-from: docs/zh-CN/adr/0051-labels-can-sit-under-a-label.md sha256:b274bd6f3922 -->

# ADR-0051: A label can sit under another label

**English** · [简体中文](../zh-CN/adr/0051-labels-can-sit-under-a-label.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0049](0049-labels-belong-to-a-maker-without-becoming-one.md) ("only one level": a label can sit under another label; the other points are unchanged)

## Context

ADR-0049 only allows one level: a label sits under a studio, and a label can't sit under another label. The actual structure of the 素人ホイホイ (Shiroto Hoihoi) family has three levels:

- `妄想族` is a studio, and its official site's `/makers/` lists `素人ホイホイ/妄想族` as one of its companies (maker 379, which releases physical discs);
- `素人ホイホイ` runs more than a dozen separate brands on FANZA素人 (FANZA Amateur): power (POW), sweet！, Z (HOI), LOVER, tower, and others,
  each with its own code prefix, similar in nature to ラグジュTV (LUXU) under Prestige;
- videos from these brands are also collected into physical disc compilations of `素人ホイホイ/妄想族`.

With only one level, the ledger had to pick one of two: attach sweet！ directly to 妄想族, skipping 素人ホイホイ; or treat 素人ホイホイ
as a top-level studio, losing its relationship with 妄想族. Both mistakes have appeared in the ledger: `素人ホイホイsweet！/妄想族`
sits directly under 妄想族, while `Amateur Hey-hey Power` has no ownership at all.

The user's request on 2026-09-24 was to write a new ADR so that all three levels can be recorded in the ledger.

## Decision

The table structure of `label_maker` is unchanged. A label's parent can be another label.

- **No cycles**: the install script walks up the parents and refuses if it arrives back at itself, counting both the relationships already in the ledger and the rows
  in the same batch of this review table. When merging entities, if `merge_entity` creates a cycle, the merge target's own parent row is deleted:
  what it absorbed was the original top level.
- **No depth limit**: no company needs more than three levels, but no limit is set specifically for that either. Reading a chain on a page has a depth guard,
  which protects against bad data rather than being a business rule.
- **A single review table can build an entire chain at once**: when a name has no entity in the ledger yet but appears in the same table as both a label
  and a parent, `--create-makers` creates it first, then writes its own row.
- **Video details list the whole chain**: the "Studio" group lists every level of parent of the video's label, from nearest to farthest.
  Videos from 素人ホイホイpower show "素人ホイホイ, 妄想族", and videos from ラグジュTV still show only "Prestige".
- **Profile pages only link the direct parent**: the ownership cell on a label page only links one level up; the parent's page then links its own parent,
  and still uses "Labels" to list the level below. Each page only covers two adjacent levels and doesn't mix different levels in the same row.

Video counts are still computed separately; no level counts its children's videos under its own name.

## Consequences

- When an intermediate level has no videos of its own, it's a `studio` entity with no videos, just like 妄想族.
- The `/妄想族` in names is how 妄想族's official site writes its subsidiary companies, meaning "belongs to 妄想族". Once the relationship is recorded,
  this ownership is expressed by `label_maker`. When a brand mainly releases elsewhere under its own name (such as
  `素人ホイホイsweet！` on FANZA素人), the canonical name uses its own name, the form with `/妄想族` is demoted to an alias, and code sites can still
  find it by the old name. Companies that only appear under 妄想族 (`ABC/妄想族`) are unaffected.

## Amendment: everything under a studio counts toward it (2026-09-24)

"Computed separately" made studios like 妄想族, whose videos are all under their labels, show 0 videos and be missing from the label index page. The user's
request that day was "everything under it belongs to it", the same way an agency handles its performers. This section supersedes that sentence above and the clause of the same name in ADR-0049:

- **Totals**: a studio's scope is itself plus every level below it in `label_maker`. The profile page's video count, highlights, tags,
  co-stars, and photo wall, as well as the video list from `/api/items?studio=`, are all computed over this scope. There's only one criterion,
  the `studio` branch of `web_entity.scope_predicate`; the video list path writes the same recursion again separately because of a circular import.
- **Roster**: a studio page's labels are laid out below the filter bar, in the same position and with the same view keys as performers on an agency page.
  Each cell is the label's square logo cell, and the number is the total for that label together with its own children. The header only reads "N videos · M labels".
- **Index page**: only top-level studios are listed, sorted by total; labels with a parent are reached through the studio page's roster. When searching by name,
  all labels are listed as usual, so finding a label doesn't require knowing whom it belongs to first.
- The row of labels on the home page is drawn randomly by video, and this section doesn't cover it.
