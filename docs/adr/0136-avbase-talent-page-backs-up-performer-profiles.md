<!-- translated-from: docs/zh-CN/adr/0136-avbase-talent-page-backs-up-performer-profiles.md sha256:12ce88f0d667 -->

# ADR-0136: avbase actress pages back up the actress profile follow-up

**English** · [简体中文](../zh-CN/adr/0136-avbase-talent-page-backs-up-performer-profiles.md)

- Status: Accepted
- Date: 2026-11-04
- Relations: Extends the source chain of [ADR-0067](0067-performer-profiles-land-in-their-own-table.md); landing follows [ADR-0052](0052-entity-results-land-when-evidence-is-sufficient.md)

## Context

The actress profile follow-up (ADR-0067) gets its data only from minnano-av. Of the 939 actresses in the ledger who have a JAV directory site ID, 104
have videos but no profile row, and most of them can't be found on minnano-av, so the birthday and body measurement fields in the page header stay empty.

OpenAver 0.17.13 ([ae7fc235](https://github.com/slive777/OpenAver/commit/ae7fc235), MIT) uses avbase
actress pages as a backup for actress profiles. Tested on 2026-11-04:

- `https://www.avbase.net/talents/<name>` is reached by name and is a Next.js page. In `props.pageProps.talent` of `__NEXT_DATA__`,
  `actors[]` holds every stage name the site files under this person, and `meta.basic_info` is the community-edited profile (birthday, height, measurements, cup size,
  birthplace, hobbies, blood type). When the site doesn't have the name, it returns HTTP 404.
- Peach's existing `SourceTransport` (Chrome UA, httpx) gets 200 directly; OpenAver's approach of switching to curl_cffi to get around 403 isn't needed here.
  At one page every 4 seconds, 32 pages in total, no 403, 429, or challenge page appeared.
- A page is 650–750 KB, most of it an embedded video table.
- A read-only sample of 30 actresses from the real ledger: 13 of the 20 without a profile were found (3 of them through an alias), and 9 of the 10 that already had a minnano-av profile were found.
  The 13 found all had values for birthday, height, measurements, and cup size. Of the 9 with existing profiles, 8 had a birthday matching minnano-av.

## Decision

**1. avbase comes after minnano-av and before avwikidb.** Profiles written by avbase are still cross-checked by avwikidb.

**2. Identity is checked by name, and namesakes aren't chosen between.** Up to three spellings that the name chain accepts (`performer_alias_followup.search_keys`) are tried,
and a 404 moves on to the next spelling. The stage names in the page's `actors[]` must include her name in the ledger (equal after `match_key` folding; spellings rejected by `rejection`
aren't used as anchors), and `pageProps.talents` must contain only one person. When both conditions hold, the talent ID is bound as
`entity_external_ref(provider='avbase', external_kind='performer')`. If the ID already belongs to another entity, only "taken" is recorded, and no profile is written.

**3. Only empty fields are filled.** `performer_profile` is written as a whole row from this page only when the profile table has no row for her, or the existing row was written by avbase;
`source_url` records the actress page address. Rows written by minnano-av and rows written by a person aren't touched. When the birthday or height differs from avbase, both values are recorded in this ID's
`metadata_json.conflicts`.

**4. minnano-av isn't blocked.** A row written by avbase doesn't count as minnano-av being "not expired": the next round still asks minnano-av, and replaces the whole row if it gets one.
avbase counts its own 30 days from the ID's `last_synced_at`.

**5. Only `basic_info` is used.** The same page has another official profile in `actors[].meta.fanza`, and the two may disagree (三上悠亜: `basic_info` says
B90/H, while FANZA has the old value B84/F). That one isn't used to fill empty fields and is kept as is in `raw`. The site has no debut year, active period, debut video, blog, or official website,
so those columns stay empty. `primary.image_url` is DMM's `actjpgs` at 125×125, the same image as avwikidb, and isn't an avatar candidate (point 6 of ADR-0067).

**6. The cache is trimmed, and rate limiting is shared with video scraping.** This site has its own 3-second interval, and one follow-up sends at most three requests. Cooldown is recorded under `avbase` and
shared with video scraping: on a 403, 429, or challenge page, neither side asks again during the cooldown. A 200 page is first trimmed by `avbase.compact_talent_page` to two items,
`talent` and the namesake list, before entering the cache, which cuts a single page from about 750 KB to about 2 KB. A 200 page whose structure isn't recognized doesn't enter the cache and doesn't count as answered;
when no spelling gets an answer, "not obtained" is recorded and retried after 24 hours.

**7. The criterion version goes up by one.** `RULE` goes up to 3, and the avbase ID also enters the fingerprint, so each existing actress is asked once more, at a quota of 16 per round. Landing and rollback follow
ADR-0067: the batch ID is still `auto:performer-profile@<task row id>`, and `revert_auto_landing.py --source auto:performer-profile`
rolls back the profile rows together with the avbase IDs.

## Consequences

- An actress bound to an avbase ID counts as a JAV actress (`entry_links.JAV_DIRECTORIES` already lists `avbase`). For those who previously had no ID on any JAV directory site,
  the person page gains a MISSAV link once the ID is bound, and the same follow-up round also searches javdb for her, adding a JavDB link only if she's found.
- Each existing actress gets one to three extra avbase requests when redispatched.
- Verdicts are written to `generated/performer-profile-landing.csv`, with `avbase` in the `site` column.

## Open questions

- The `actors[]` stage names and `meta.sns` (X, Instagram, and TikTok accounts, given for 12 of the 13 found) stay only in `raw` and the ID's
  `metadata_json`, and aren't yet connected to aliases (ADR-0055 requires confirmation from two sites) or the person's own links.
- The meaning of `talent.frozen` was not obtained, and it isn't used as a criterion for now.
- The actress page's video table only gives the first page of 30 videos and isn't used as identity evidence.
