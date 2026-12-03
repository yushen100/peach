<!-- translated-from: docs/zh-CN/adr/0059-dmm-graphql-backs-up-r18dev-on-the-censored-chain.md sha256:d08240c777c3 -->

# ADR-0059: DMM's GraphQL catalog backs up r18.dev on the censored chain

**English** · [简体中文](../zh-CN/adr/0059-dmm-graphql-backs-up-r18dev-on-the-censored-chain.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0048](0048-each-site-has-one-owner-amane-makers-in-official-stage.md) (the dmm row under "Excluded sites": "what's excluded is amane's HTML crawler, not DMM as a source")

## Context

The official tier of the censored chain is the studio official sites plus r18.dev. r18.dev is a mirror of DMM's digital edition catalog, and its catalog coverage and update timing may differ; entries the mirror doesn't list need to be queried directly from the publisher.

ADR-0048 excluded dmm from amane's official tier because that crawler goes through `mono/dvd` pages: it answers with the BOD edition, the release date is the
distribution start date, and each query takes 3–14 seconds. Those are problems of the page crawler, not of DMM as a source. DMM's new product pages
(video.dmm.co.jp) are backed by a GraphQL interface, `https://api.video.dmm.co.jp/graphql`, which OpenAver
(`core/scrapers/dmm.py`) already uses as its main source.

The user's criterion was "a direct DMM connection can be added, but first determine whether it needs a Japanese exit; if it does, make it a fallback".

## Measurements

| Item | Result |
| --- | --- |
| Method | POST only; GET returns `transport not supported` |
| Details | `ppvContent(id)`: title, description, makerContentId, makerReleasedAt, duration (seconds), maker / label / series, actresses, directors, genres, packageImage.largeUrl, sampleImages.imageUrl |
| Search | `legacySearchPPV(limit, sort: RELEASE_DATE, queryWord: "SSIS 057")`; results contain only ids, and `makerContentId` isn't on the search type |
| Release date | `makerReleasedAt` is the release date, written in UTC as midnight Japan time: SSIS-057 answers `2021-05-06T15:00:00Z`, while r18.dev has 2021-05-07 |
| Label | Japanese name (`エスワン ナンバーワンスタイル`), while r18.dev has the brand's English name (`S1 NO.1 STYLE`) |
| Not listed | Prestige (searching `ABW 032` gives zero results; it's been removed from FANZA), MGS amateur codes (`MIUM 1239` and `LUXU 1475` give zero results) |

## Decision

**1. A self-written parser fitted to the site contract.** `sources/dmm.py`, keeping the source name `dmm` (the historical `javinizer:dmm:*`
provenance in the ledger belongs to the same name, and it was already `official` in `SOURCE_SPECS`), with the parser name `dmm-graphql`. It doesn't go through the amane bridge:
ADR-0048's criterion is that each site has one owner, and DMM belongs to Peach.

**2. Only on the censored chain, after r18.dev.** One r18.dev request gives both English and Japanese spellings and romanized performer names, while DMM
only has Japanese; if r18.dev answers, DMM isn't asked. It's not added to the amateur chain: the catalog doesn't have MGS amateur codes, so asking would only add two wasted requests.
`OFFICIAL_STAGE` gains a `dmm` tier; the exception of asking one more source for missing tags (ADR-0048) doesn't extend to it: the two are the same catalog,
so if r18.dev answered the scalars without tags, asking DMM would bring back the same set of genres. When a studio site gave no tags and r18.dev comes up empty,
the chain proceeds to DMM as usual, and DMM fills in the tags.

**3. The cid is derived from the code, and identity is checked twice.** First guess `{letters}{five-digit zero-padded number}`; if that misses, search for "letters number", and from the search results
only accept cids whose letter segment and number both match (searching `SSIS 057` ranks `ssis00570` first, and searching `ERK 116` brings up `gerk116`);
cids with a studio numeric prefix (`h_1721fkos00006`, `1fns00061`) can only be found by search; once the details are fetched, check once more with `makerContentId`.
AI-remastered editions (`48midv00012ai`) rank after the original, and at most two are checked. OpenAver's `dmm_prefix_table` isn't brought in:
search can handle cids with a studio numeric prefix, which avoids maintaining a separate prefix table.

**4. `Session` gains `post`.** The contract's transport originally only had `get`; `_fetch` gains two parameters, `method` and `body`,
and retries, the action budget, and the 404 and 403 levels follow the same path. `HttpRequest` already had these two fields, and both transport layers pass them through.

**5. Labels aren't translated.** DMM gives Japanese label names, and the ledger's label entities are unified through `entity_alias` (ADR-0038); in the settlement order,
dmm already came before r18.dev (`FIELD_SOURCE_ORDER`), not changed for this. The only case where both answer at once is "r18.dev answered
the scalars but gave no tags", and then any disagreement in label names is handled by settlement and review.

## Consequences

- The censored chain gains a tier that only sends requests when r18.dev comes up empty, one to three per video.
- The interface is non-public, and field names will change: when it's out of date, the interface returns `errors` without `data`, which is classified as `parse_error` with the site's message included in the wording,
  and isn't read as "none" and frozen into the seven-day memory.
- Under regional restrictions, `legacySearchPPV` returns 200 with an empty list, which looks the same as "not listed"; when the deployment's exit is restricted,
  codes whose cid can't be guessed may be wrongly reported as "none"; the criterion is written in `search` in `sources/dmm.py`.
- The exclusion in that row of ADR-0048 still holds, only narrowed to amane's HTML crawler.
