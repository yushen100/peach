<!-- translated-from: docs/zh-CN/adr/0064-name-columns-listing-two-entities-merge-them.md sha256:59c894701ce1 -->

# ADR-0064: Merge two actress entities automatically when a name column lists them as the same person

**English** · [简体中文](../zh-CN/adr/0064-name-columns-listing-two-entities-merge-them.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0055](0055-performer-aliases-land-from-two-name-sites.md) (point 6, "spellings already held only go into the review artifact", and the first point under "Consequences": when a name column lists two entities as the same person, they merge automatically)
- Revises: [ADR-0063](0063-alias-followups-enter-av-neme-by-page-name-and-retry-unfetched.md) (the first point under "Consequences")
- Basis: ADR-0052 (the entity layer lands results when evidence is sufficient), "Entity merges" in `peach-ledger-write`

## Context

Entities 9128 "雪代一鳳" and 9129 "雪代美鳳" each have 4 videos, and on javdb they are two actor pages. On av_neme,
`雪代一鳳` is a rename page that leads to the `雪代美鳳` person page, whose name column lists both names. Under point 6 of ADR-0055,
the alias follow-up only recorded "雪代一鳳 is already used by entity 9128" in `performer-alias-landing.csv`, and the two entities still
each had their own page, avatar, and video count. An actress who changed stage names with both names registered as entities is something the alias follow-up
runs into every round; these rows in the review artifact have no entry point in the interface, and waiting for someone to go through the file and merge by hand amounts to not merging.

On 2026-09-24 the user decided: merge these cases automatically.

## Decision

**1. Merge criterion.** After the alias follow-up reaches her person page through the two-way check in ADR-0055, if the spellings on the page that are already held
(`TAKEN`) all point to the same other actress entity, and come only from the name columns of minnano-av or av_neme
(`MERGE_SITES`), the two entities are merged into one. If the held spellings point to two or more entities, or one spelling has two or more
holders, the page has more people than the ledger, so there's no merge, and a "held" entry is recorded as before. fc2cmadb's former name column mixes in product names made up by sellers
(point 4 of ADR-0061), so the "held" entries it gives don't count as merge evidence.

**2. Which side is kept.** The side with more videos stays; when they're equal, the one whose name is the page's primary name (the first cell of the name column) stays;
if that's also equal, the one registered first stays (the one this follow-up is currently processing). The absorbed side's canonical name and all its aliases, video relations, external references,
links, search terms, and attributions move over through `peach.entities.merge_entity`; new spellings that this round already landed on the absorbed side
move over too.

**3. Backup and checks.** Before merging, `sqlite_backup` backs up the ledger to the database directory, with the file name
`ledger.pre-alias-merge-<time>-<absorbed entity id>.db`; when the tray starts, these are cleaned up by the retention rules of `ledger_backups`.
The merge is done in a single write transaction, immediately followed by `PRAGMA foreign_key_check`; if it isn't 0, an error is raised, the transaction rolls back,
and this follow-up is judged failed.

**4. Leave a trail.** The absorbed names are written to `entity_alias` with `merge:auto:performer-alias@<task row id>` as the source;
the "held" rows in the review artifact change to "merged", with the verdict stating who was merged into whom and how many videos moved; the follow-up summary
carries `merged` (the kept and absorbed entity ids, names, video counts, and backup file name), and the conclusion on that row of the activity page reads
"Merged X into Y". `scripts/revert_auto_landing.py` can't undo a merge; to roll back, you can only restore from that backup.

## Consequences

- A merge is an irreversible ledger write and previously always required authorization at the time; this ADR hands one case with a definite criterion, "the name columns of two sites list two entities as the same person",
  to the follow-up to do directly. Other merges still require authorization under `peach-ledger-write`.
- The kept side's name chain gains aliases with a `merge:*` source, so its fingerprint changes; the next round of backlog dispatch asks both sites again
  and fills in the remaining pages with the new spellings.
- When a page lists three or more entities, there's no merge. That means either this person was split into three in the ledger, or the page put two people together;
  both need a person to look.
