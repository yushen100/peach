<!-- translated-from: docs/dev/PARSER_CONTRACT.md sha256:3a6c2ddb74f5 -->

# Writing a source parser

This document is for contributors who add or change a metadata site. It covers the parser's interface shape, what it returns, how failures are classified, who owns rate limiting and bans, where to register a site, which tests guard it, and the fetching notes and common pitfalls of each site already integrated. For which sites the source chain asks, in what order, and when it stops, see [How the source chain works](SCRAPING_INTERNALS.md). For the user-facing source overview, see [Supported sources](../guide/SOURCES.md). For code (release ID) recognition and person identity, see [Names, identity, and codes](IDENTITY.md). For terms, see the [Glossary](GLOSSARY.md).

## Interface shape

Self-written parsers and sites served through the amane bridge share one interface (`src/peach/sources/base.py`, [ADR-0044](../../adr/0044-scraping-stack-converges-to-two.md)). To add a site, follow this shape, with one module and one class per site:

- `fetch(code, session=)` gets the work page for this code. Sites that need a search first run it here. If nothing is found, raise `SourceFailure(NOT_FOUND)`.
- `parse(page, code)` reads one `SiteRecord` from the work page. If the page structure doesn't match, raise `PARSE_ERROR`. If the fetch lands on a login page or an age gate, raise `AUTH_REQUIRED`.
- `query()` chains the two steps. `records()` yields every record this site has for the code; for most sites that is the single record from `query()`. When the same work has several independent pages on the site (for example, the multiple re-uploaders on JavArchive), the subclass yields them one by one.
- If you override `query()` or `records()`, wrap them in `holding(session)` as well.
- Fetch pages with `Session.get()`. For endpoints that accept only POST, use `Session.post()`. Both share retries, budgets, and HTTP classification.

The site name, display name, parser name, primary domain and image hosts, request interval, whether to send cookies, page size limit, and stage are all set in a module-level `SiteConfig`, which is injected through the constructor. When a test needs a different domain or limit, pass in a different config. Configuration is data; site classes don't carry constants.

Tests can cover parsing by feeding `parse` a single page, without a fake transport.

## Records and failure classification

There is only one return type, `SiteRecord`: title, cast, label (`studio`), `label`, series, director, release date, runtime (minutes), tags, cover URL, and confidence. Fields the site doesn't have stay empty. `tags` set to `None` means this site doesn't provide tags; an empty tuple means it provides them but there are none. Keys that only this site has go into `extra` and are merged into the snapshot as is. `payload()` projects the record into the source snapshot dict, so the shape that candidates, source chain settlement, the cover layer, and the database read doesn't depend on the site. `code` holds the code as written on the site, not the code that was asked for; identity checks compare against it.

There is only one failure table, `FailureReason`, with 13 reasons:

| Reason | Meaning | Kind | Site-wide cooldown |
| --- | --- | --- | --- |
| `cloudflare_challenge` | Cloudflare challenge or block page | `auth` | At the 403 tier |
| `ip_banned` | The site banned the exit IP | `auth` | At the 403 tier |
| `geo_restricted` | The site rejects this exit by region | `auth` | One fixed tier, no doubling |
| `account_suspended` | The site temporarily suspended the signed-in account | `auth` | Until the recovery time stated on the page |
| `auth_required` | Login wall, age gate, or 401/403; continuing needs a different cookie | `auth` | No |
| `not_found` | The site doesn't have it (404 or no search hit) | `not_found` | No |
| `gone` | The site had it, but it was taken down (410 or a takedown page) | `not_found` | No |
| `no_usable_metadata` | The request succeeded but no usable metadata was read | `not_found` | No |
| `parse_error` | The page exists but its structure doesn't match (site redesign); not retryable | `unavailable` | No |
| `rate_limited` | 429 or rate limiting the site states explicitly | `unavailable` | At the 429 tier |
| `timeout` | Timeout | `unavailable` | No |
| `server_error` | 5xx | `unavailable` | No |
| `network` | DNS, TLS, or connection reset | `unavailable` | No |

`REASON_KINDS` maps each reason to one of the three `MetadataProviderError` kinds: `auth`, `unavailable`, and `not_found`. `COOLDOWN_ACTIONS` defines which reasons write the whole site into the cooldown record. `parse_error` is the only reason in `PERMANENT_REASONS`. Upstream amane reasons are translated one-to-one into reasons in this table through `metadata_amane.AMANE_REASONS`; the original upstream wording stays in `detail` so cooldowns and snapshots can be traced back.

Classification rules when you write a parser:

- A 404, no search hit, or a code on the site that differs from the one asked for and can be identified as another work: `not_found`.
- One code that matches several different works, or a site identifier (`content_id`, `sku`, `MovieID`) that doesn't match the page: `parse_error`. Don't guess one work.
- A challenge page or refusal page that the site returns with status 200: recognize it in the parser and raise the matching reason. Don't read it as "nothing can be parsed from this page" or "the site doesn't have it", because that freezes the work into the "not there" memory.

## Cooldown and the transport layer

Each site's rate limiting and ban behavior is decided in exactly one place, the transport layer (`scraping_access.SourceTransport`). Parsers don't sleep and don't record cooldowns on their own:

- `holding()` translates the HTTP classes raised by `_fetch` into `SourceFailure`. Reasons in `COOLDOWN_ACTIONS` are handed to `SourceTransport.hold` on the session's transport chain, which writes the cooldown record. The amane bridge writes the same record through `metadata_amane.cooldown_action`.
- The transport layer raises cooldowns (`SourcePaused`), action budgets (`DeadlineExceeded`), and connection failures, and `holding()` lets them through unchanged. Parsers must not catch them or rewrite them as `not_found`.
- The transport layer directly recognizes refusal pages returned with status 200 (`sources.base.refusal_page`, `account_suspension`). A regional restriction pauses for one fixed tier without doubling; an exit ban doubles at the 403 tier; an account suspension pauses until the recovery time stated on the page. The criteria match amane's, plus JavDB's copyright notice page for Japanese exits.
- Cooldown records carry `via`. Cooldowns accumulated by the HTTP client are discarded when the site switches to the browser, and the other way around ([ADR-0065](../../adr/0065-cloudflare-sources-load-in-the-local-browser.md)).
- Cooldown durations, first pauses, and caps are defined in `scraping_access` (`FIRST_BLOCKED_PAUSE`, `SOURCES[...]['blocked_pause']`) and are not repeated in the docs.

### Browser fetching

Sites behind a Cloudflare JS challenge are fetched by the local browser (`peach.browser_transport`, [ADR-0065](../../adr/0065-cloudflare-sources-load-in-the-local-browser.md), [ADR-0171](../../adr/0171-scraping-browser-window-or-headless.md)). Register them in `scraping_access.SOURCES`:

- `browser`: use the browser from the start (FC2PPV-DB, JAVten). Both httpx and curl_cffi with an emulated Chrome fingerprint get 403. `cf_clearance` is tied to the User-Agent and exit of the browser that solved the challenge, and it expires quickly, so cookies are only a fallback when there's no browser.
- `browser_fallback`: start with the HTTP client. When it gets a 403, a 429, or a challenge page, the browser fetches the same page to verify. Once the browser gets a normal page, this site always uses the browser on this computer, and the cooldowns accumulated by the HTTP client are cleared (minnano-av).
- `browser_gate`: when the browser lands on an age confirmation page, it clicks the button for the user (FC2PPV-DB).

Rules for browser fetching:

1. When the browser lands on a challenge page, it first waits for the challenge to pass on its own. If it still hasn't passed after a while, it clears the site's cookies, reloads once, and waits for the automatic time limit again.
2. In window mode, if the challenge still hasn't passed, the site is registered in the browser notice of `/healthz` and the browser waits for a person to click. The window stays off screen and doesn't take focus. If a site has waited once and nobody clicked, it doesn't wait again until a page opens normally. Headless mode has no such step.
3. If the challenge still hasn't passed, the challenge page is cleared, the whole site cools down at the 403 tier, and the source chain moves on as usual.
4. A page that isn't a challenge page but doesn't open within the timeout is retried as a connection failure.
5. In window mode, time spent waiting for a person to click the challenge doesn't count against the work's action budget.
6. When there's no browser to drive (`find_browser` returns `None`, including Linux without a display), fetching uses HTTP. The whole site's UA must match the user's Chrome, and the cookies the user pasted are used. The HTTP layer upgrades plaintext redirects on the same host back to https before sending cookies.

The `PEACH_BROWSER` environment variable can point to a browser executable.

### Outbound clients

`tests/test_outbound_proxy_policy.py` scans every client construction in `src/peach`. Each one must either expand Peach's proxy settings or state `trust_env=False` (loopback, LAN services, and injected transports). Bare `urlopen`, `build_opener` without `ProxyHandler`, and clients imported by bare name are all rejected. The scanner can't tell whether a `trust_env=False` target is really local or on the LAN; reviewers check that.

## Registration and guard tests

- Self-written sites are registered in `SITE_SOURCES` in `src/peach/sources/__init__.py`. Bridged sites are registered in `OFFICIAL_SITES` or `COMMUNITY_SITES` in `metadata_amane`. Each site has exactly one owner; a site that a self-written parser already answers isn't asked again through the bridge ([ADR-0048](../../adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md)).
- A site's rows in `SiteConfig`, `metadata_policy.SOURCE_SPECS`, `library_processing.SOURCE_LABELS`, `PROVIDER_NAMES`, `SOURCE_INTERVALS`, and `scraping_access.SOURCES` must agree. `tests/test_metadata_sources.py` guards this.
- Which source chain a site joins and its position are set in `metadata_routes.ROUTES`; see [How the source chain works](SCRAPING_INTERNALS.md). `tests/test_metadata_routes.py` guards this.
- Cooldown and transport behavior are guarded by `tests/test_scraping_access.py` and `tests/test_browser_transport.py`. The amane bridge is guarded by `tests/test_metadata_amane.py` and `tests/test_metadata_amane_bridge.py`.
- Groups on the **Manage → Sources** page are defined in `SOURCE_GROUPS` in `frontend/src/react/scraping/scraping-page.tsx`. Sources not listed in any group fall into **Other sources**.

### Registered sites

| Site | Module | Stage |
| --- | --- | --- |
| r18.dev | `sources/r18dev.py` | `official_mirror` |
| DMM / FANZA | `sources/dmm.py` | `official` |
| 一本道 (1pondo) | `sources/onepondo.py` | `official` |
| FC2 | `sources/fc2.py` | `official` |
| FC2CMADB | `sources/fc2cmadb.py` | `community` |
| FC2PPV-DB | `sources/fc2ppvdb.py` | `community` |
| JAVten | `sources/javten.py` | `community` |
| JavArchive | `sources/javarchive.py` | `community` |
| AVBase | `sources/avbase.py` | `community` |
| JavBus | `sources/javbus.py` | `community` |
| javdb | `sources/javdb.py` | `community` |
| 素人系総合 Wiki, av_neme, av_name | `sources/seesaa.py` | `community` |
| makers, Prestige, FALENO, DAHLIA, MGStage | `metadata_amane.py` (bridged) | `official` |
| FC2Club, FreeJavBT, AIRAV, AVSOX | `metadata_amane.py` (bridged) | `amane` |

`SiteConfig.stage` and `SOURCE_SPECS` are authoritative for stages; the table above is only an index.

## Site notes

### JavBus

- The age gate is `auth_required`. A 404 or a mismatched code is `not_found`.
- The shared source transport sends `Accept-Language: zh-CN,zh;q=0.9`; connection checks, work metadata, and cover requests all share this language preference. The request header doesn't replace age confirmation.

### javdb

- Scraping registers `JavDBPublicSource`: two hops, search and detail, through the anonymous API, with the parser name `javdb-api` ([ADR-0144](../../adr/0144-javdb-scraping-uses-the-anonymous-api.md)). Genres are mapped back by id to the detail page's original wording through `javdb_genres`. No search hit is `not_found`; several works for the same code is `parse_error`.
- When the API is cooling down or not obtained, the parser reads the detail page instead, with the parser name `javdb-page` ([ADR-0160](../../adr/0160-javdb-scraping-falls-back-to-detail-pages.md)). Missing results, ambiguity, and budgets still follow the API's conclusion.
- The detail page parser `JavDBSource` also serves video previews: a login page is `auth_required`, and a detail page code that differs from the search result is `parse_error`.
- Background fetches don't send login cookies by default. Only when an explicit login wall comes back does it retry once inside `with_account()` with the saved session ([ADR-0166](../../adr/0166-javdb-background-reads-are-anonymous.md), [ADR-0176](../../adr/0176-javdb-attended-login-and-account-fallback.md)). Don't add cookies yourself in the parser.
- API hosts, signatures, and per-host cooldowns are in `javdb_public` ([ADR-0148](../../adr/0148-javdb-api-host-and-signature-fallback.md)).

### AVBase

- One hop to the search page, picking this work and its own product entries out of `__NEXT_DATA__`.
- No search hit is `not_found`. A Cloudflare challenge page returned with status 200 is `cloudflare_challenge` and cools the whole site down through `holding()`. Any other structural mismatch is `parse_error`.
- It doesn't provide runtime, so `runtime` stays empty.

### r18.dev

- Two hops, the work JSON and the combined page. Japanese spellings, the actress avatar template, and the original Japanese genre wording all come from this site.
- A `content_id` mismatch is `parse_error`.
- `gallery[].image_full` on the combined page is the second source for censored sample images ([ADR-0168](../../adr/0168-no-single-source-for-outside-works.md)).

### DMM / FANZA

DMM's own GraphQL catalog ([ADR-0059](../../adr/0059-dmm-graphql-backs-up-r18dev-on-the-censored-chain.md)) fills in what r18.dev misses; new releases of the current month are often on DMM but not yet on r18.dev.

- The API accepts only POST and goes through `Session.post`. It doesn't need a Japanese exit and has no age gate.
- One to three hops: first guess the cid as `{letters}{five digits}`; if that misses, search. Only search results whose letter segment and number both match are accepted, and identity is then checked with `makerContentId`.
- A null `ppvContent` and no search hit are `not_found`. A response that isn't JSON, or an API that refuses the query (only `errors`), is `parse_error`.
- `makerReleasedAt` is the release date, written in UTC as midnight Japan time. Convert it to Japan time before taking the date.
- Labels come as Japanese names and are normalized to existing labels through the alias table.
- Prestige isn't on FANZA, and MGStage amateur codes aren't in this catalog, so it's only on the censored chain.

### 一本道 (1pondo)

- The 一本道 frontend reads a public JSON file (`www.1pondo.tv/dyn/phpauto/movie_details/movie_id/<id>.json`). No HTML parsing and no credentials. One hop gives the title, description, actresses (Japanese and romanized), series, release date, runtime, and site tags.
- An unrecognized work number, a 404, or a `MovieID` mismatch is `not_found`. A response that isn't JSON is `parse_error`. Removed works return a 404 directly.
- The only cover is the site's own 16:9 still; `thum_b.jpg` is the list thumbnail. Neither is a portrait jacket. Take the larger one and treat it as an official image.
- Whether to ask is decided by the source chain from local evidence, not by the parser. See [How the source chain works](SCRAPING_INTERNALS.md).

### FC2 product pages

- `adult.contents.fc2.com/article/<video_id>/`, no credentials. The metadata is in the Product object in `ld+json`. One hop gives the title, description, seller, product tags, runtime, 販売日 (sale date), and original cover image.
- **Check `sku`**: the site reuses product numbers for other uploads. A takedown page still returns 200, just without a Product; it is `not_found`, not a fetch failure.
- The functions shared by the FC2 sites for codes, runtime, original file URLs, and placeholder image detection live in this module.

### FC2CMADB

- `fc2cmadb.com/articles/<video_id>`, Laravel + Inertia, with the props tree in `application/json`. It keeps the same fields and original images for removed works. Titles and tags are maintained by site users, so it's registered as a community source.
- The 女優 (actress) field is an Inertia deferred prop and isn't in the first-screen HTML. After the work page, `query()` makes one more hop that names `actresses` and carries the handshake version this page reports. If that hop fails, the result is returned with no actresses. The response also includes a list of former names; only the main name is taken.
- In the browser, the 女優 field is shown only to signed-in users, so fetching sends the login cookie the user configured.
- Sometimes the site gives an address wrapped as `contents-thumbnail*.fc2.com/w276/`; strip the wrapper to get the original. Entries without a product image carry a `no-image.jpg` placeholder at a relative site address, which parsing already treats as no image.
- Parsing of cast, equivalence, and compilations from the comment section is also here; `scripts/fetch_fc2_metadata.py` takes it from here.

### FC2PPV-DB

- `fc2ppv-db.com/ja/videos/<video_id>`, Next.js server rendering, one hop. Pages are fetched through the local browser; the age confirmation page on first entry is handled by `browser_gate`.
- A code that can't be recognized in `<h1>` (including the site's 404 page returned with status 200) is `not_found`. A Cloudflare challenge page is `cloudflare_challenge`.
- Actresses are taken only from the 出演女優 (featured actresses) block, organized by who appears in the video and written with their original Japanese names. Runtime appears only at the end of `<meta name="description">`. The 流出 (leaked) marker goes into `extra['leaked']`.
- It doesn't provide a cover: the image on the site is a 360×360 thumbnail.

### JAVten

- The work address can't be constructed, so first ask `/search?kw=<video_id>`. With a single hit, the site redirects straight to the work page; with several hits, pick the `id<video_id>` one. Pages are fetched through the local browser.
- The Chinese on the site is machine translation, so only the original Japanese page is accepted. If a fetch lands on a translated page such as `/tw/`, the parser recognizes it and fetches the original Japanese page. An `og:url` containing `/tw/`, `/en/`, or `/ko/` is `parse_error`. An `h1.fc2-id` mismatch is `not_found`.
- It gives the Japanese title, tags, seller name, runtime (description), and 販売日 (sale date, `videos:published_time`). The cover is the original FC2 storage file referenced in both `og:image` and fancybox; it's the same file as on the publisher's product page and may have been deleted after a takedown. Only the cover layer knows after measuring it.

### JavArchive

- The work address contains the site's article number and the title, so it can't be constructed. First ask `/search?q=<code>`, then fetch the work page. Product numbers are compared on digit boundaries: `4137487` must not match `41374870`. Titles in the address are sometimes encoded and sometimes raw; encode them consistently before building the address.
- Search results have only a title and a thumbnail. Tags, release date, runtime, and cover are only on the work page, so this hop can't be skipped. The site has no seller, product description, or cast field. Cloud storage links reposted in the body are never taken.
- The same product often has one post from each of several re-uploaders, and their order says nothing about quality. `records()` yields one record for each search hit and skips any that 404 or don't match.
- Covers are on `img.javstore.net`. **Identify them by position, not file name**: the image inside `div.fisrst_sc` comes first and the schema.org `image` comes after it. Images ending in `_s.jpg` are multi-frame contact sheets and are excluded. File names are only used to rule images out: if no standalone five-to-seven-digit number in the name is this code's number, the image belongs to another work (`is_cross_product_cover`). GIFs are mostly preview animations and are always rejected after download.
- `robots.txt` allows the whole site.

### The three Seesaa wikis

素人系総合 Wiki (general amateur wiki), av_neme, and av_name share `sources/seesaa.py`, and the two identity wikis share `NameWikiSource`. The first two are on the amateur chain ([ADR-0145](../../adr/0145-amateur-chain-asks-the-name-wikis-for-the-cast.md)); av_name is only named by `scripts/scrape_codes.py --sources`.

- One page holds a works table of dozens to hundreds of rows, and `rows()` reads each row as its own record. The instance remembers the tables it has read; later codes are looked up there first, and only if they aren't found does it use site search, person pages, and label pages.
- The fetching layer is `WikiPages` (page cache, request quota for this batch, stopping the network on hitting the wall). It doesn't go through `SourceTransport`, so it isn't in `scraping_access.SOURCES` and has no card on the **Sources** page.
- Failures keep their own classes (`budget`, `blocked`, `size_limit`, `redirect`, `ambiguous`, `incomplete_search`) and aren't folded into `FailureReason`. Not finding a code within the search scope is the retryable `incomplete_search`: not having asked doesn't mean the site doesn't have it, so it must not be frozen as `not_found`.
- Codes are matched back exactly against the `NO` column of the works table. Site search on the two identity wikis is a full-text substring match, so `AR-101` brings back `GAR-101` and `STAR-101`; exact matching filters those out.
- The display names of `ACTRESS` links are cast candidates, and link targets are only clues for verifying identity. EUC-JP pages are decoded with the source encoding. If the list contains `？`, `▲`, `--`, names without a person page, or broken empty links, only the original text is kept as evidence for the whole list. If several tables disagree, it reports `ambiguous`.
- `TITLE` and `RELEASE` produce title and date candidates; `SUBTITLE` doesn't pose as the full title. The two identity wikis produce only cast candidates; titles, dates, and amateur aliases go only into `wiki_evidence`.
- Cover URLs, person page links, notes, and cross-platform numbers stay only in raw snapshots and candidate evidence. Images aren't downloaded, and people and works aren't merged automatically.
- Page structure details are in the module docstring. The wikis on Seesaa are edited by different maintainers, so being on the same platform doesn't make them independent corroboration of each other. For parameters maintainers use for bulk evidence gathering, see [Maintainer harvest scripts](../../maintain/HARVESTS.md).

### Sites through the amane bridge

- Official stage (`OFFICIAL_SITES`, stage `official`): `makers` (amane's table of studio websites), Prestige, FALENO, DAHLIA, and MGStage. An `http_error` with 401/403 is classified as `auth_required` through `contract_reason`. Regional restrictions also fall into the `auth` kind and cool the whole site down at the 403 tier, without being frozen into the "not there" memory.
- The date Prestige returns is the MGS distribution start date, not the release date. It's recorded only in `extra['delivery_date']`; the release date is left to r18.dev.
- Community stage (`COMMUNITY_SITES`, stage `amane`): AVSOX, plus FC2Club, FreeJavBT, and AIRAV, which can only be named by replacing a whole chain. Date-style codes on AVSOX and FreeJavBT must match including the separator. AVSOX underscore date codes also require the local label to match the source label; with insufficient evidence, identity is recorded as unconfirmed.
- `SITE_CONFIGS` holds only the site name, display name, and stage; amane manages primary domains and cookies. For the bridge protocol and runtime environment, see [How the source chain works](SCRAPING_INTERNALS.md#sites-through-the-amane-bridge).
- dmm, giga, and kin8 aren't in the official stage ([ADR-0048](../../adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md)). The old fc2ppvdb.com domain has shut down; fc2ppv-db.com is handled again by a self-written parser ([ADR-0060](../../adr/0060-fc2-archives-behind-cloudflare-take-the-browser-cookie.md)) and doesn't go through the bridge.

## Parser fixtures and the harvest script page cache

- **Parser fixtures must come from real pages.** A fixture redrawn from memory only proves that the code agrees with your memory: one immediately following `</b>` in the page can make a regex pass every test while extracting no field at all in production. If you change how a page is fetched or what parsing returns, re-record with `scripts/record_source_fixtures.py` as described in [Source recording and replay](TESTING.md#source-recording-and-replay), and replay offline with `tests/test_metadata_replay.py`.
- Whole-page caching and rate limiting for maintainer harvest scripts go through `peach.page_cache.Site` (stored on disk by URL hash; `cookies` is used to get past age gates). Changing one line of a criterion means rerunning, and only with the cache in hand can you work from offline data without hitting outside sites again.
- `Site` itself backs off and retries transport errors (TLS interruptions, connection resets), so harvest scripts don't each have to implement it; one blip must not kill a whole batch. HTTP status codes aren't retried: retrying a 404 a few times still gives a 404 and only wastes traffic.
