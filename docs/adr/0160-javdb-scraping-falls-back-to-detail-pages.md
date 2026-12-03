<!-- translated-from: docs/zh-CN/adr/0160-javdb-scraping-falls-back-to-detail-pages.md sha256:d21df1c55710 -->

# ADR-0160: When the JavDB API can't answer, scraping and outside-library details fall back to web pages

**English** · [简体中文](../zh-CN/adr/0160-javdb-scraping-falls-back-to-detail-pages.md)

- Status: Accepted
- Date: 2026-11-12
- Revises: [ADR-0144](0144-javdb-scraping-uses-the-anonymous-api.md) (point 1, "detail page parsing is kept only for video previews": when the API is cooling down or nothing is obtained, scraping also reads the detail page)
- Revised by: [ADR-0166](0166-javdb-background-reads-are-anonymous.md) ("web pages carry the JavDB Cookie the user configured in 'Sources'": background page fetches don't use the signed-in account)
- Revised by: [ADR-0169](0169-javdb-resource-page-fallback.md) (the resource API assumption: when the resource API requires sign-in, the video page is read)
- Relations: The API's interval, budget, per-host cooldown ([ADR-0148](0148-javdb-api-host-and-signature-fallback.md)), and snapshot reuse are unchanged

## Context

Since 2026-11-10, all three anonymous API hosts (`jdforrepam.com`, `apidd.czssdgz.com`, `apidd.spthgb.com`) return HTTP 200 with `{"success":0,"action":"JWTVerificationError","message":"請登錄帳號"}` for both search `/v2/search`
and details `/v4/movies/<id>`.
Requests in both forms, web signature and App signature, give the same result. During the same period, the web frontend `catembylegacy.fastcdn.dpdns.org` returned Cloudflare
403 to every exit (data center and home broadband exits in Japan, Taiwan, Hong Kong, Singapore, South Korea, the Netherlands, and the United States, as well as curl_cffi browser fingerprints, were all tried).
In frontend scripts from September–October in the Wayback archive, the signing constants read with `public_signature_parts` are the same as `APP_SIGNATURE`, so the problem isn't the signature.

Scraping only used the API, so once the API stopped, the JavDB tier for every code was recorded as "source temporarily unavailable", and metadata, tags, and cover corroboration on the censored chain were all missing.
During the same period, the javdb.com search and detail pages could still be read without a Cookie, and the detail page gives every panel field `JavDBSource.parse` uses. Tested on one deployment,
IPX-125, SSIS-308, and IPX-259 all got the original title, actresses and actor ids, maker, publisher, series, director, date, duration, categories, and cover;
videos whose code isn't on the site counted as `not_found` as usual.

## Decision

**1. When the API is cooling down or nothing is obtained, read the detail page instead.** `JavDBPublicSource.query` first asks the API per ADR-0144; on `PublicSourceUnavailable`
(including the cooldown `PublicSourcePaused`), the same query goes to `JavDBSource(JAVDB)`: the search page finds the unique `/v/<id>`, then the detail page is read.
The parser name is `javdb-page`, so candidates and ledger evidence can tell the approaches apart.

**2. Conclusions the API gives still count as the API's.** No search hit (`not_found`), several videos with the same code (`identity_ambiguous`), and exceeding the per-query budget
(`timeout`) don't fall back to the detail page: these are conclusions the API has answered, and switching approaches won't make them more accurate, only use more of the javdb.com quota.

**3. The detail page query follows javdb.com's rules.** Host interval, per-exit-IP source cooldown, and sign-in wall detection all keep the existing settings of `JAVDB` and
`JavDBSource` (3 seconds per page, two pages per video). The sign-in page still counts as `auth_required`, and on hitting rate limits or a block, the cooldown is recorded under `javdb`.

**4. Outside-library details and magnet links switch only video identity and metadata to web pages.** Tested endpoint by endpoint on 2026-11-12: only search and video metadata
require sign-in (both the `/v3` and `/v4` versions); comments `/v1/movies/<id>/reviews` and magnet links `/v1/movies/<id>/magnets` still answer anonymously, and the id in the search page's
`/v/<id>` is the same set as the API's video id. So when `PublicAPI` recognizes `JWTVerificationError`, it doesn't cool down the whole source; it only switches search and
video metadata to the web page reader the caller provides (`PublicAPI.page_reader`) for 6 hours, while comments, magnet links, and images still use the API. Web pages are read by
`sources.javdb.page_reader`: it carries the user's JavDB Cookie and shares `SOURCE_LIMITER`'s host interval with metadata processing and video previews.
The detail page is projected into fields with the same names as the API (`page_movie`); web images are on `c0.jdbstatic.com`, which counts against the same exit quota as javdb.com, so covers,
sample images, and avatars are rewritten to the same paths on the API CDN `tp.spfcas.com`, and image validation still only allows that host. The scraping query isn't given the web page reader
and still uses its own detail page parsing per point 1.

## Impact

- Once the API recovers, behavior is the same as ADR-0144, and the detail page is only asked when the API can't answer.
- While the API is down, each video takes two more javdb.com page requests; at 3 seconds per page, a batch of 100 takes about 10 minutes, still below the block line of 40–50 pages per minute recorded in ADR-0144.
- The detail page title takes `origin-title`, or `current-title` when that's absent, and the latter may carry a code prefix (IPX-259 did in testing); when it differs from the original title the API gives, it's settled by source policy.
- Covers given by the detail page are on `jdbstatic.com`, a different host from the API's `tp.spfcas.com`; both serve only as corroborating evidence and aren't used directly as covers.
- The first time outside-library details are opened for a video, it takes two more javdb.com page requests, and snapshots are reused after that; web pages have no video preview address, so trailers are still read by the video preview path.
- The `rhe951l4q` segment in API CDN paths is taken from addresses the API has always given; if it changes, images from the web source will report not obtained, while metadata isn't affected.
