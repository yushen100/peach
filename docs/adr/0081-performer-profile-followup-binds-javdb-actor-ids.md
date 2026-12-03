<!-- translated-from: docs/zh-CN/adr/0081-performer-profile-followup-binds-javdb-actor-ids.md sha256:31fb4c814152 -->

# ADR-0081: The actress profile follow-up searches javdb by name and binds actor ids

**English** · [简体中文](../zh-CN/adr/0081-performer-profile-followup-binds-javdb-actor-ids.md)

- Status: Accepted
- Date: 2026-09-27

## Context

The JavDB entry on a person page built its address only from `entity_external_ref(provider='javdb')`, and didn't appear without an id (`entry_links`).
This id originally had only two ways in: the video's performer field happened to use the javdb video page (`sources.javdb.actresses`), or
`scripts/backfill_performer_entry_ids.py` did a one-time backfill from the local javdb page cache. The cache can't be guaranteed to stay current, and
newly imported actresses go through the actress profile follow-up (ADR-0067), which only fills in minnano-av and avwikidb.

Each card returned by javdb's actor search `search?f=actor&q=` carries an on-site id and a title field (all the ways this person is written on the site);
the same actress may have several records; the avatar of an uncensored (無碼) record carries a `<span class="info">無碼</span>` marker.

## Decision

**1. javdb joins the actress profile follow-up, after minnano-av and avwikidb.** Those two sites may have just bound a minnano-av id for her,
and only by coming after them can it judge whether she's a JAV actress.

**2. Only for JAV actresses, and only binding ids.** It searches only if she has an identity on a JAV directory site (`entry_links.is_jav_performer`) and doesn't yet have a javdb id;
FC2 amateur creators are outside this site's coverage, and those who already have an id aren't asked again. Profile pages aren't fetched: the entry only needs the id,
and the profile page of the uncensored record often requires signing in.

**3. Cards decide identity, and same-name matches aren't picked from.** It searches at most three spellings from the name chain that are acceptable (`performer_alias_followup.rejection`),
stopping when one finds results. A card's title field must contain her name from the ledger, compared with full-width/half-width, case, and Japanese glyph variants folded (`match_key`).
If the matching cards have at most one card per record type (`javdb.one_person`), they're the same person, and all their ids are bound;
two matching cards of the same record type mean two people with the same name on the site, written as "no hit", with the ids listed in the verdict.

**4. Rate limits and cooldowns respect the source minimum.** This site has its own 5-second interval, the same tier as `SOURCE_INTERVAL` for directory fetching; one follow-up
makes at most three requests. It goes through `SourceTransport`, and on a 403, 429, or bot challenge records it in the `javdb` cooldown, so neither video fetching
nor this follow-up asks again during the cooldown. Search pages are cached for 30 days; sign-in pages returned with 200 aren't cached. Sign-in pages and network failures are both recorded as "not obtained",
and if not a single spelling was searched successfully, it doesn't count as "the site doesn't have her".

**5. Landing and withdrawal follow ADR-0067.** The criterion is definite, so it lands directly under ADR-0052; each id carries
`auto:performer-profile@<task row id>`, and `revert_auto_landing.py --source auto:performer-profile` withdraws the whole batch.
The criterion version `RULE` goes up by one, and actresses in the backlog are each dispatched once more under the new criterion.

**6. Historical gaps are filled by the backfill script.** The backfill script likewise reads cards from the search page cache, using the same criterion as point 3;
name comparison also switches to `match_key`, so `泽村玲子` in the ledger matches `澤村玲子` on the site. Profile page caches and cards use the same
spellings: short single names that `rejection` doesn't accept, and romanizations, aren't used as anchors (in testing, `初美沙希` matched someone else only through the alias `しずく`).
The follow-up only searches people found on JAV directory sites, and the matching threshold for backfill is: if there's no JAV directory site id and all videos with a code are FC2,
it records "FC2 videos only" and doesn't write.

## Consequences

- The backlog gets its turn slowly at a quota of 16 per round; the two hundred or so missing a javdb id each cost two or three more javdb requests.
- When this site is not obtained, the marker is kept for only 24 hours, the same as the other two sites.
- Verdicts are written to `generated/performer-profile-landing.csv`, with `javdb` in the `site` column.

## Open questions

- Record type markers on the site other than `無碼` were not obtained. If a new marker appears, two records for the same person are still judged by at most one per type.
- Determining the id from the video page by code is more certain, but costs two requests per video; it wasn't adopted under the javdb quota.
