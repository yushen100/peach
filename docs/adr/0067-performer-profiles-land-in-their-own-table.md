<!-- translated-from: docs/zh-CN/adr/0067-performer-profiles-land-in-their-own-table.md sha256:f987288b9693 -->

# ADR-0067: Actress profiles land in a single `performer_profile` table, and avwikidb is only used for IDs and cross-checks

**English** · [简体中文](../zh-CN/adr/0067-performer-profiles-land-in-their-own-table.md)

- Status: Accepted
- Date: 2026-09-25
- Revised by: [ADR-0074](0074-offsite-single-works-vouch-for-a-cover-face.md) (the scope of point 6, "images from the two sites aren't used as avatars")

## Context

The actress profile page on minnano-av is a table: 別名, 生年月日, サイズ, 血液型, 出身地, 所属事務所,
趣味・特技, AV出演期間, デビュー作品, ブログ, 公式サイト, and タグ. The ledger used only two of these cells:
別名 goes into `entity_alias` (ADR-0055), and the agency goes into `entity.metadata_json.agency`. Nothing else was stored,
and the rest of the profile needs separate storage before you can filter by birth year, height, or activity status.

avwikidb.com has another actress database: an actress page `/actor/<id>/` carries a JSON-LD `Person` (reading, romanization,
height, date of birth, a small DMM image), and the JSON-LD `Movie` on a video page `/work/<code>/` lists the performing actresses and their ids.
The site search is a popup on a Next.js page, and the shape of its address was not obtained. Images on both sites are 125×125.

The user hasn't decided how to display these yet; this ADR only covers the data layer and the follow-up.

## Decision

**1. Profiles land in a single table, not in `metadata_json`.** The new table `performer_profile` (migration `0036`) has one row per person,
with `entity_id` as the primary key. Date of birth, height and measurements, cup size, blood type, birthplace, hobbies and skills, debut year, year activity ended,
debut video and date, and blog and official site each get a column; site tags go into one JSON value, and the raw profile table into another. Values you'd filter or
sort by column, if stored in JSON, can only be pulled out whole and split apart in Python, and the columns have no types. Aliases and agency keep their original destinations,
and this table doesn't store them again.

**2. What can't be parsed is NULL, with no guessing.** A date is written as ISO only when year, month, and day are all present and valid; sizes are integers in centimeters,
and a dash means not filled in; if the second half of `AV出演期間` is blank, she's active and `active_until` is NULL. The normalization rules live only in
`minnano_av.profile`, and the raw text is stored separately, so when the rules change the values can be recomputed in place.

**3. The code criterion is definite, so it lands directly (ADR-0052).** The actress profile follow-up `performer-profile` is dispatched per ADR-0053:
newly registered actresses go first, and at most 16 from the backlog per round. The minnano-av entry point is the same as the alias follow-up's (straight in with an id,
otherwise a search by name with a unique hit), and it's written only if the primary name or 別名 field on the profile page has her name from the ledger; ids found through search are registered along the way.
Each row records the batch id `auto:performer-profile@<task row id>`, which `revert_auto_landing.py` uses to withdraw the whole batch together with the registered ids.
A row whose `source` doesn't start with `auto:` was written by a person and isn't overwritten.

**4. Profiles go stale after 30 days.** After a profile is written, the marker is kept for 30 days and dispatched again when it expires; profile pages are refetched only once 30 days have passed since they were fetched.
A marker for a site that was "not obtained" is kept for only 24 hours.

**5. avwikidb is only an id source and a cross-check.** Ids are taken only from the cast list of her own videos: the name equals one of her names in the ledger
after folding, or the romanization equals her romanization on minnano-av word for word, and it's bound only when exactly one person matches. No match,
two matches, or no non-FC2 videos are all written as "no hit", and ids aren't guessed by name. If the id already belongs to another entity, only a "held" entry is recorded.
When the date of birth or height on the actress page disagrees with `performer_profile`, the profile table isn't changed; both values are recorded in this external id's
`metadata_json.conflicts`, and the follow-up summary gives the count.

**6. Images from the two sites aren't used as avatars.** minnano-av's `/p_actress_125_125/` and the DMM
`actjpgs` that avwikidb references are both 125×125, below the avatar threshold; the address is only recorded in the external id's `metadata_json.image`, and isn't downloaded.

**7. Rate limits aren't circumvented.** Both sites use a 3-second interval, sharing the same in-process rate limiter and minnano-av page cache with the alias follow-up;
avwikidb is registered as a `scraping_access` source and goes through `SourceTransport`, stopping on 429, 403, and bot challenges according to
the cooldown records.

## Consequences

- Until migration `0036` is applied, every item of this follow-up fails because the table is missing; scheduling doesn't read this table, so the other follow-ups are dispatched as usual.
- `merge_entity` includes this table: if the kept side already has a profile, it keeps its own; only if it has none does it take the absorbed side's.
- Verdicts are written to `generated/performer-profile-landing.csv`.
- The interface doesn't show these profiles yet.

## Open questions

- The address of avwikidb's site search was not obtained. For actresses with only FC2 videos, or whose videos aren't on the site, this site can't bind an id.
- avwikidb actress ids appear to match DMM actress ids; this hasn't been verified and isn't used as a criterion.
