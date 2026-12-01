<!-- translated-from: docs/dev/SCRAPING_INTERNALS.md sha256:6273ccb2ab20 -->

# How the source chain works

This document is for contributors who change the metadata fetching flow. It covers which content type a work is first assigned to, which records never enter scraping, the order in which sources are asked, when asking stops, how to send fewer requests, how the amane bridge is wired in, how to replace a chain manually, and the implementation constraints for rate limiting and bans. Each item states only the rule; for the background of a decision, see the linked ADR. For how to write the parser for a single site, see [Writing a source parser](PARSER_CONTRACT.md). For the user's view, see [Supported sources](../guide/SOURCES.md). For code (release ID) recognition and same-release checks, see [Names, identity, and codes](IDENTITY.md). For terms (candidate, ledger, stage), see the [Glossary](GLOSSARY.md).

## Content types

Which sites to ask, in what order, and when to stop are decided by a single table in `peach.metadata_routes`. This table only governs the **query side**. How returned values are ranked and whose value wins in a disagreement is decided in `peach.metadata_policy` and on the write side; keep the two axes apart. For example, javbus is a fallback source in settlement ([ADR-0035](../../adr/0035-javbus-is-a-fallback-and-official-replaces.md)), yet in querying it's ordered before javdb: javdb meters its quota by exit IP, and asking the two cheaper sites first only changes who hits the rate limit first, not settlement.

`classify()` looks only at the shape of the code and local evidence (path, file name, ledger label). It **doesn't depend on any fetch result**. If you change it to "get metadata first, then decide", codes without metadata never get their turn with the site that should be asked.

| Type | Criterion | Chain (`ROUTES`, left to right) | Sites not on the chain and why |
| --- | --- | --- | --- |
| `censored` | Codes of all other labels | prestige / faleno / dahlia (only the one that local evidence recognizes); if none recognizes it, makers → r18dev → dmm → avbase → javbus → javdb | 1pondo (uncensored studio), fc2 (a different product numbering), mgstage (a reseller for censored codes) |
| `amateur` | Three-digit numeric prefix (`is_amateur_code`), plus `SIRO`, `STP`, `STN`; or local evidence shows the same code with a three-digit prefix | mgstage → sougouwiki → av_neme → avbase → javbus → javdb → r18dev | makers and the three studio sites; dmm (amateur codes aren't in its catalog); av_name (label pages list only the newest part of the works). r18dev comes last: it has very few amateur codes |
| `uncensored` | Date-style codes, `HEYZO-1380`, Tokyo-Hot `n0780` | 1pondo (when local evidence points to 一本道) → avbase → javbus → javdb → avsox | r18dev: it has no uncensored codes |
| `fc2` | Starts with `FC2`, or the unnormalized short form `FC-43768` | javdb → fc2 → fc2cmadb → fc2ppvdb → javten → javarchive | r18dev, avbase, and javbus produce nothing useful for FC2; fc2club can still be named by replacing a whole chain |
| `kmib` | Prefixes in `KOREAN_MIB_PREFIXES` | Empty | All: the codes have the same shape as Japanese releases, and what comes back is a different work ([ADR-0133](../../adr/0133-short-serial-and-korean-mib-prefix-provenance.md)) |
| `other` | Censored shape, but the path carries a domestic Chinese marker (`OTHER_SYSTEM_MARKS`), or the file name follows a Western studio site's naming (`_WESTERN_SLUG`) | Empty | All: these systems use different work identities, and covers aren't asked either |
| `unsure` | Censored shape, but local evidence has the letter segment without the full spelling of this code | avbase → javbus → javdb, one pass | Studio sites, r18dev, dmm: the code was most likely misread, and the official stage would only come back empty |
| `unknown` | The code can't be recognized | Empty | — |

Rules:

- **Amateur is recognized only by a three-digit numeric prefix and the three MGS letter prefixes.** `ABF`, `ABW`, and `ABP` are Prestige censored codes. The mgstage home page lists both censored and amateur codes, so classifying by site would mark all of Prestige as amateur.
- **一本道 (1pondo) needs local evidence.** Date-style codes don't carry the studio name, and `_` is shared by 一本道, パコパコママ (Pacopacomama), and カリビアンコムPR (Caribbeancom Premium), so the code alone can't tell whose release it is (see [Names, identity, and codes](IDENTITY.md) for what the separator means). Only when `1pon` or 一本道 appears in the path, file name, or ledger label is the official site asked; otherwise the code goes straight to the aggregate indexes.
- **The three studio sites are asked only about their own codes.** Prestige, FALENO, and DAHLIA send a request for any code, so a site is asked only when the letter prefix is in `MAKER_EVIDENCE`, or the ledger label and path name that studio. Once one of them recognizes the code, `makers` isn't asked. `makers` routes by amane's built-in studio table; when the prefix isn't in the table, the bridge makes zero HTTP requests and costs only one subprocess.
- **Domestic Chinese and Western releases go to `other`.** Western publishers have separate fetching entry points (Vixen Media Group, StashDB, ThePornDB) and don't use this table.
- The chain choices draw on amane's `docs/dev/content-routes.md`, with the evidence registered as `amane-content-routes` in `docs/reference-sources.json`. Each site has exactly one owner ([ADR-0048](../../adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md)); sites in the upstream table that Peach hasn't integrated aren't written in as placeholders.

## Records that never enter scraping

Before library fetching asks JAV sources about a row, the row passes through `catalog_rules.scrapes_as_jav`. It blocks only one case: **a creator work's file name that was read as a code**.

- Examples: `sumwall95 masturbation_1.mp4` reads as `SUMWALL-095`, and `aerith 2412a.mp4` reads as `AERITH-2412`. In shape they're indistinguishable from label codes, and `is_jav_code` accepts them all.
- Criterion: the row belongs to a creator, has no label and no other release evidence, and its spelling doesn't belong to any release system.
- Let through: FC2 product numbers, the three-digit numeric prefixes of amateur platforms, MGStage `STP` / `SIRO`, and date-style codes. Creator file names can't accidentally produce these shapes.

**Don't switch the scraping entry to `is_jav_asset`.** That function decides "is this a confirmed JAV release", requires release evidence to be written first, and decides which category the item is browsed under. Using it as the scraping entry would deadlock: the evidence is exactly what scraping has to bring back. Real amateur codes such as `300MIUM-698` would also be shut out.

Rows that don't pass this gate never reach `classify()`.

## When to stop

Stages are defined in `metadata_routes`: `AMANE_OFFICIAL_STAGE`, `OFFICIAL_STAGE`, `FC2_STAGE`, `WIKI_STAGE`, `COMMUNITY_STAGE`, and `AMANE_STAGE`.

- **Official and publisher sites each form their own stage.** If a stage supplies all the required scalars this row is still missing (`SCALAR_FIELDS`: title, cast, label, release date), the next stage isn't asked. If it supplies only some, asking continues.
- **The aggregate index stage is asked as a whole, without short-circuiting per site.** Skipping review requires two sites to agree on a value ([ADR-0030](../../adr/0030-community-sources-need-cross-checks.md), [ADR-0034](../../adr/0034-lone-community-source-fills-and-javdb-settles.md)), and cover corroboration requires two different image origins ([ADR-0032](../../adr/0032-single-origin-community-covers-and-javbus.md)). `LIST_FIELD_DEPTH` is a floor, not a ceiling.
- **When only tags or the cover are missing, asking stops at the first site that provides them** ([ADR-0033](../../adr/0033-online-sources-only-fill-empty-fields.md)).
- **When an amateur work is missing its cast, the identity wikis are still asked even if MGStage supplied everything** ([ADR-0145](../../adr/0145-amateur-chain-asks-the-name-wikis-for-the-cast.md)). If 素人系総合 Wiki gives the cast, av_neme isn't asked. If neither gives it and MGStage's fields are sufficient, asking stops without falling through to the aggregate indexes. Rows that already have a cast don't ask the wikis. For the cast field, the two wikis rank ahead of the official stage (`FIELD_SOURCE_PRIORITY`); title and date still follow MGStage.
- **FALENO and DAHLIA don't provide genres.** For rows missing tags, r18.dev is asked once more after the studio site answers the scalars; if the next stage is the aggregate indexes, asking still stops. Once r18.dev answers, dmm isn't asked for tags; the two share one catalog.
- **When a censored work is missing content tags**, JavDB genres are still requested separately after scalar settlement, with local NFO taking priority ([ADR-0100](../../adr/0100-censored-javdb-content-tags.md)). Sources already tried, already cached, excluded by the route, or explicitly missing aren't requested again, and a failure keeps the existing scalars. Works that already have tags are refetched by code through `scripts/scrape_codes.py`; routine processing doesn't expand into a library-wide backfill.

### FC2

- FC2 first asks anonymous JavDB, and continues to the dedicated sites only when fields are missing or cast identity is unconfirmed ([ADR-0150](../../adr/0150-fc2-javdb-first-with-confirmed-cast.md)). A JavDB actor id alone, or a single string that looks like a person's name, doesn't count as confirmation. Unconfirmed names stay as candidates and don't create a canonical performer link directly. The FC2 seller isn't treated as the label, and an empty label alone doesn't trigger extra queries.
- For FC2, the aggregate indexes ask only JavDB (`community_catalog.community_sources_for`).
- The five sites (`FC2_STAGE`) call `records()` in turn inside `LibraryMetadataProvider.fc2`: **stop once the metadata is complete, but ask for covers to the end.** The stage that gives a cover URL often can't deliver the image (the site has no product image, or the file in FC2 storage was deleted), and only the cover layer knows after measuring, so covers need every image origin on the chain. Stages already asked during the metadata step aren't asked a second time.
- Covers from the official page, the mirrors, and JAVten all point to the seller's own uploaded file on `storage*.contents.fc2.com`. They're treated as official images and skip the two-origin corroboration for community sources ([ADR-0030](../../adr/0030-community-sources-need-cross-checks.md)).
- Neither the official product page nor JavArchive has a cast field; names in the title are the seller's promotional copy. When the official page answers and the row still lacks a cast, `FC2_CAST_SITES` (fc2cmadb, fc2ppvdb) are asked next. For the cast field, fc2cmadb ranks before FC2PPV-DB, and both rank before javdb (`FIELD_SOURCE_PRIORITY`): on the javdb side the name is often one coined by repost sites, while the mirrors write the original name.
- One site writing `Xちゃん` (X-chan) and another writing `X` counts as agreement, and `X` is written automatically. For the conditions and audit trail, see [ADR-0086](../../adr/0086-fc2-honorific-and-bare-name-agree.md).
- A cast already in the ledger can't be replaced. Disagreements are listed by `scripts/fc2_cast_review.py` in `generated/fc2-cast-candidates.csv` and approved one by one under **Metadata fields** in **Review**. The comment-section track goes through `scripts/fetch_fc2_metadata.py`, with its own equivalence markers and compilation detection.
- Codes with a part suffix (`FC2-PPV-3312576-1`) don't yield a recognizable product number and aren't asked anywhere: a compilation cover would be applied to every part, and parts with different content would all carry the same image.
- freejavbt isn't on the FC2 chain: amane can't recognize its work pages, and its cast field has no data.

## Snapshots and the "asked, not there" memory

- If the raw snapshot saved last time (`<Peach data directory>/sources/library-metadata/<code>-<source>.json`) is still fresh, it's used directly without a request. Snapshot validity and the "asked, not there" memory share the same `MISS_TTL_SECONDS`, so both expire at the same time; otherwise "not there" could expire while "there" still holds an old value. **Retry now** in an error message fills in only unfinished items and forces a fresh query.
- "Asked, not there" is recorded per site (`state/library-metadata-misses.json`, `_MissCache`). Sites in a stage that said "not there" are dropped, and the whole stage is skipped only when every site in it has said so. The file records when each site first appeared; if a site joined a chain later than a "no cover" entry for that chain, the entry doesn't count. Memories for censored codes aren't invalidated when a new site joins the FC2 chain.
- **A field that has only pending candidates still counts as missing.** Skipping review requires two sites to agree, so a field only one site has given is exactly the one to ask the next site about. Sources that have already given candidates for this row aren't asked again (`_answered_sources`), so each site yields candidates for a row at most once. After every site on the chain has either given candidates or said "not there", the row is skipped before reading from disk. Treating pending candidates as settled would shut every later source out entirely.
- **Cooldowns don't enter the memory.** During a cooldown, `SourcePaused` is raised rather than `NotFound`, so not a single "not there" entry is recorded, and the next round asks the same set again from the start.
- **The cover step reuses the metadata step's snapshots.** The work JSON in the r18.dev snapshot gives the original image URL directly, and the community sites' snapshots go straight to image-origin corroboration. When a site already has a successful snapshot, `best_cover` doesn't ask that site again. Failed snapshots don't count as evidence and still allow a network refresh. When r18.dev isn't on this code's chain, the cover step doesn't ask it either.
- **Browser sources** (FC2PPV-DB, JAVten) get a fixed time limit per request, which isn't trimmed by the remaining budget. In window mode, time spent waiting for a person to click the challenge is recorded in `LibraryMetadataProvider.excused` and doesn't count against the work's action budget ([ADR-0065](../../adr/0065-cloudflare-sources-load-in-the-local-browser.md)). Headless mode doesn't wait for a person.

### Failure records and classification

- Problem records for source failures keep the stage, canonical code, source, and redacted exception chain. The full problem log and the scraping diagnostics export share this evidence; the interface shows only a short reason. A source that wasn't obtained isn't written as a normal empty result, and isn't cached as a confirmed missing cover. Local processing faults such as model loading are located separately from source logins and network cooldowns.
- The problem list records items in cooldown as "skipped this run" (`severity: paused`). Failures from self-written sources that carry a `cooldown_action` (challenge pages, bans, regional restrictions, rate limits) also fall into this class. Only when every site that failed in a stage is cooling down does it count as skipped; if any one failed for another reason, it's "not obtained".
- Before switching to the browser after the HTTP client is refused, the pause and stop intents of the current library job are still checked. This control doesn't take over other independent jobs.
- Metadata processing runs one network reachability check (`network_reachability`) before **Fetch metadata and covers** starts. If the network is judged down, the people metadata fill-in is skipped and later tasks are dispatched as usual. When the follow-up task that fills in label websites and logos can't reach any candidate website for a label, it blocks only that label for one day; later dispatches will assign it again.

## Sites through the amane bridge

Some sites aren't answered by Peach's own parsers but by amane, in a subprocess through `tools/amane-bridge/` ([ADR-0043](../../adr/0043-amane-sites-via-thin-bridge-subprocess.md), [ADR-0125](../../adr/0125-packaged-scraping-runtime.md)).

- The pinned version lives only in the bridge's `pyproject.toml` and is changed only by a person. Desktop and Docker use a standalone runtime shipped with the package. Source runs prepare a venv automatically in the tools area of the data directory, which you can also rebuild from the amane card on the **Sources** page. amane counts as installed only when its package metadata can be read in the venv; a half-built environment left by a failed rebuild still shows as not installed. For the runtime in the Docker image, see [Docker deployment](../deploy/DOCKER.md).
- The subprocess goes online according to Peach's proxy settings and each site's **Direct** setting (`direct_sites`).
- The bridge's standard output and error output are fixed to UTF-8, with the same protocol for source runs and standalone builds. The main program decodes strictly. On an encoding mismatch it records `bridge_stdio_decode`, the code, the source, the run mode, the byte position, and the SHA-256, and doesn't treat replacement characters as normal metadata. `collection_diagnostics` in source snapshots is exported with the diagnostics bundle and scraping records. It includes the encoding and fetcher version, but no proxy credentials or response bodies.
- Source text snapshots containing `�` are invalidated in a targeted way by an upgrade repair. The original files are kept for diagnosis, and affected videos are scheduled for refetching; normal caches and manual metadata are kept. Text already in the library follows upgrade repairs and manual review, and isn't restored by deleting characters or guessing the encoding.
- **Community stage `amane`** (`AMANE_STAGE`): avsox, plus fc2club, freejavbt, and airav, which can only be named by replacing a whole chain. On a chain they're combined into one stage and asked concurrently in a single subprocess, and they don't take up `LIST_FIELD_DEPTH` slots of the aggregate indexes. Upstream `rate_limited` is written at the 429 tier, and `cloudflare_*` and `ip_banned` at the 403 tier, into the same cooldown record. Sites currently cooling down aren't passed to the subprocess.
- **Official stage `amane_official`** (`AMANE_OFFICIAL_STAGE`, [ADR-0048](../../adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md)): makers, prestige, faleno, dahlia, and mgstage, the first site of the official stage on the censored and amateur chains. After trimming by `route_for_code`, a censored code has only one studio left in this stage, and an amateur code has only mgstage. In settlement, studio sites rank before dmm and r18.dev.
- Regional restrictions and bare 401/403 responses from the site both count as "blocked": they fall into the `auth` kind, cool the whole site down at the 403 tier, and aren't frozen into the "not there" memory.
- For each site's parsing notes, see [Writing a source parser](PARSER_CONTRACT.md#sites-through-the-amane-bridge).

## Replacing a chain manually

Callers can replace the whole chain for a type: `process_library(route_overrides='censored=r18dev,javdb')`. The text form is `type=source,source`, with multiple entries separated by semicolons; a mapping of the same shape is also accepted. Parsing is in `metadata_routes.parse_route_overrides`, with the same shape as `scrape_codes --sources`. An empty chain is valid and means no site is asked for that type of content. There is no entry point for this in the interface.

- **Replace the whole chain; don't merge item by item.** Item-by-item merging turns into "can't remove a site": to drop javdb, you'd first have to know it's in the built-in table.
- **A misspelled type or source name raises an error immediately.** Silently ignoring it shows up as "I changed the setting and nothing happened", which is much harder to track down than an error.

## Rate limiting, bans, and pacing

### Shared pacing

- The interval between two requests to the same host is in `library_processing.SOURCE_INTERVALS` and is shared across the whole process by `SOURCE_LIMITER`. Want metadata fetch, new release metadata fetch, metadata processing, the actress profile fill-in, video trailers, and feed fetching all wait in one queue when they ask the same host. The `javdb.com` and `jdbstatic.com` hosts must be changed together.
- `javdb.com` shares a pacing file across processes (`state/source-slots/`) through `SHARED_SOURCE_HOSTS`, so maintainer harvest scripts wait in the same queue too.
- The length of one fetching round is roughly the number of javdb requests times the host interval. `HostLimiter` waits for "N seconds since the last request", and round trips to other sites fall inside that window and are absorbed. So skipping a few sites saves quota and Cloudflare hits, not time, and making requests parallel saves no time either.
- The three caps for one scan-and-fetch run, on request count, duration, and download size, are in `SOURCE_BUDGET_CHOICES`, and users pick a level under **Settings → Library → Background tasks**. Whichever cap is reached first stops the run and raises `SourceBudgetExhausted`, which doesn't count as a cooldown for any single source.

### javdb

- Scraping goes through the anonymous API ([ADR-0144](../../adr/0144-javdb-scraping-uses-the-anonymous-api.md)) without cookies, and shares one queue, `javdb_public.PUBLIC_API`, with the new releases page, Discover, and the Wants magnet link search. Intervals, failure cooldowns, and the per-query request budget are all there; snapshots are written to `jav-public` in the generated directory.
- The API has several hosts (`API_HOSTS`, [ADR-0148](../../adr/0148-javdb-api-host-and-signature-fallback.md)), used in order. If a host can't be reached, returns non-200, or returns something that isn't JSON, only that host cools down and the same request goes to the next one; the whole source stops only when all of them are cooling down. When the signature constants can't be read from the web frontend, the app's signature and request parameters are used instead, and the web frontend is read again after a while.
- When the API is cooling down or requires login (`JWTVerificationError`), the scraping query reads the javdb.com search page and detail page instead ([ADR-0160](../../adr/0160-javdb-scraping-falls-back-to-detail-pages.md)), queued at the detail page's host interval. The search page has a separate, longer interval shared across the whole process ([ADR-0166](../../adr/0166-javdb-background-reads-are-anonymous.md)).
- Background fetches are anonymous by default. When an explicit login wall comes back, `with_account()` retries once against the original address with the saved session. Account requests and anonymous requests use separate connection pools, count against the original task's network budget, and respect source cooldowns ([ADR-0176](../../adr/0176-javdb-attended-login-and-account-fallback.md)). Anonymous and account fetches share the single `javdb` cooldown record.
- JavDB is bypassed when an alternative source exists: actresses whose DMM video list can answer skip their JavDB censored page, and work metadata is fixed once obtained ([ADR-0167](../../adr/0167-less-reliance-on-javdb.md)).

### After a 403 or a challenge page

- A source with a registered `blocked_pause` stops entirely when it gets a 403 or a challenge page. The pause doubles with each occurrence: it starts at `FIRST_BLOCKED_PAUSE` and doubles only on consecutive hits, capped at that source's `blocked_pause`; sources with no registered cap use 24 hours (`pause_source`). One successful run clears the record, and the next pause starts again from the shortest tier. **The cap must not be used as the first pause**: for bans metered by exit IP, the actual ban is often much shorter than the cap.
- A 429 pauses according to the site's `Retry-After`, or for 15 minutes if none is given. It's written to a local file, so newly created transports respect it too.
- A regional restriction pauses for a fixed `FIRST_BLOCKED_PAUSE` without doubling: after switching exits, there's no reason to wait a whole day. An account suspension pauses until the recovery time stated on the page (6 hours if it can't be read, at least one first-pause tier and at most 7 days), and doesn't double into the ban tier.
- A 403 with nothing but a status code isn't reported as a login wall: it could be an expired credential or a banned exit. The wording of `metadata.auth_wall_reason` states only the two possibilities and doesn't advise changing credentials. Cookies are listed as a possible cause only if this request actually carried cookies. Only a response carrying a login page address or body says outright to change credentials.
- The cause of that JavBus 403 is not obtained.

### Quotas and bot detection are handled separately

A javdb 403 means "this exit is sending too fast": it's a quota metered by exit IP, not fingerprinting. So Peach doesn't give it a curl_cffi fingerprint; switching exits just starts the quota over on a different route, which is allowed. Cloudflare and challenge walls decide "are you a bot", and getting past them would mean posing as a different kind of client, so that is always abandoned in favor of the local browser only ([ADR-0065](../../adr/0065-cloudflare-sources-load-in-the-local-browser.md)). The quota itself is still respected: source minimums must not be lowered, a 403 ends work on the whole source, and Peach doesn't keep hammering it by rotating nodes during a ban.

- When maintainer scripts go online through `via_proxy` of `page_cache.Site`, HTTPX reads only environment proxies and isn't guaranteed to read the system proxy or PAC. Verify application routing and the actual exit separately.
- For javdb rate limits and stop-on-wall rules in maintainer catalog harvests, see [Maintainer harvest scripts](../../maintain/HARVESTS.md).

### minnano-av

The alias fill-in, the actress profile fill-in (`MinnanoPages`), and the maintainer scripts for actress links and agency rosters all fetch minnano-av through `SourceTransport`, sharing one cooldown and one "always use the browser" state (written in the source settings as `transport: browser`; deleting that key goes back to asking the HTTP client first). Profile gaps are filled from AVBase talent pages ([ADR-0136](../../adr/0136-avbase-talent-page-backs-up-performer-profiles.md)), written only when minnano-av doesn't have her, without replacing minnano-av: it's the only path from a name to an agency roster.

## Local cover jobs

The **HD cover** card on the **Sources** page and `scripts/fetch_jav_covers.py` share `peach.jav_cover_fetch`.

- Each GUI cover job accepts only one code that matches the collection. It has caps on request count, bytes, and deadline, and checks the deadline before each request is sent.
- The cover is replaced atomically only when the full image matches the probed dimensions, decodes completely, and is larger in area. Original bytes aren't downsampled. A success sidecar records the original image and the installation digest; while the digest matches, the image isn't downloaded again for a while.
- Label evidence obtained on the spot from r18.dev uses the same source routing as local snapshots, and both Prestige and MGS take part in the comparison.
- When every candidate fails at the connection and no site responded at all, `best_cover` raises `CoverConnectError`. It describes the route, resumed runs retry as usual, and the interface points to the DMM / FANZA connection method instead of reporting that the official site has no image.
- Old JavBus and javdb snapshots under `DEFAULT_METADATA_ROOT` are used only to pick the official channel by label; their covers aren't official candidates. When JavBus can't find the original code, it returns a different work.
- Restarting the program doesn't automatically replay write jobs, and a failure doesn't delete an existing cover.
- This connection configuration covers cover HTTP and the FC2 command line. Other fetching scripts and the curl_cffi connectors each use their own configuration.

## Feeds

Feeds (`peach.feeds`) answer only "which codes came out recently". Their output is codes plus work page addresses; scraping still goes through the source chain.

- **The criterion for adding a feed isn't "does it have RSS" but "is the string in each entry really a code".** Before adding a source, look at what its codes look like, not just at the parse success rate. The counterexample is DUGA: its RSS is well formed with complete `pubDate`, but entry titles carry no code, and the site product numbers in its links (`ppv/doc-2376`) look exactly like label codes, producing fake codes that exist on no scraping source.
- Subscriptions attach to people ([ADR-0047](../../adr/0047-feed-subscriptions-enter-from-the-performer-page.md), [ADR-0083](../../adr/0083-feed-subscriptions-by-name-create-performers.md), [ADR-0177](../../adr/0177-select-jav-subscription-pages.md)); site-wide feeds not bound to a person aren't added. FANZA / DMM, MGStage, the 一本道 family, Tokyo-Hot, AVBase, javtrailers, and OneJAV have no usable feed address. Public RSSHub instances and javlibrary are behind Cloudflare and aren't worked around.
- Scheduled fetches are staggered by source id (`feeds.next_fetch`). When a cooldown is hit, the whole round records only one failure, and the remaining sources are postponed until the cooldown ends ([ADR-0134](../../adr/0134-feed-and-follow-checks-stagger-by-source.md)). Rate limiting follows library fetching and the cooldown criteria are in `scraping_access`; don't build a separate set just because subscriptions are background jobs.
- **JavDB actor pages**: `/v/<id>` is the entry identity, and the code is inside `<strong>`. The ledger already has the `javdb` id in `entity_external_ref`, so users don't need to copy the address by hand. Always use actor page addresses without a query string: the page you get with `?sort_type=4` yields no parsable works. The title bar often joins several spellings with commas. Only a page that reports 0 works counts as a quiet source; a nonzero count with nothing parsable is reported as a fetch failure.
- **DMM actress video lists** (`legacySearchPPV` with `filter.actressIds`, [ADR-0135](../../adr/0135-dmm-actress-catalogue-as-second-feed-source.md)): the ids come from the `dmm` and `r18dev` performer ids already scraped, and no source is created for people without an id. Sorted by release date descending, with preorders first; `deliveryStartAt` is the scheduled date. The list form has no `makerContentId`, and asking for it returns 422. Official codes are queried from `ppvContent` in batches by cid using aliases, then passed through `release_code_from_product`. **Don't derive codes from cids**: multi-volume releases and letter segments containing digits derive a normal-looking but different code. Volumes whose code can't be recognized are recorded only as entries. Compilations are folded by the compilation criteria, without creating a shell. Paging stops at the first page that contains an entry already seen, and the first round has an entry cap (`feeds.MAX_ENTRIES`). It goes through `SourceTransport` and host rate limiting, with the same cooldowns and failure classification as DMM on the scraping chain.

## Sample images

Code sample images ([ADR-0068](../../adr/0068-code-sample-images-group-the-photo-tab.md)) are read, written, and fetched in `peach.sample_images`, and filled in by `peach.sample_followup` (**Sample image fetch** in **Tasks**).

- Only publishers are trusted. Censored works ask DMM first, then `gallery[].image_full` on the r18.dev combined page ([ADR-0168](../../adr/0168-no-single-source-for-outside-works.md), `FETCHERS`). Amateur works ask `a.sample_image` on the MGS product page. `screenshot_urls` delivered by the amane bridge are read only from snapshots. FC2 and uncensored works have no verified official sample surface and aren't asked.
- The `<cid>-N.jpg` images from DMM GraphQL are small; `<cid>jp-N.jpg` in the same directory is the original, and the URL is rewritten before writing.
- Sample images on javdb, JavBus, and avwikidb are all reposts of or direct links to the FANZA image and don't count as official.
- Source snapshots are read first, with zero network; only if there are none is the site asked. A site saying "none" is recorded in `generated/provider-cache/sample-images/misses.json` and isn't asked again for a while; exhausted cooldowns and budgets aren't recorded.
- Addresses are written to the ledger; images aren't. The first time someone views one, `/sample-thumb` fetches a copy using that site's connection method and stores it in `generated/sample-cache/`. A failed download records a failure marker, isn't retried for one day, and the page shows a placeholder. The page never connects to upstream directly, because DMM image hosts are unreachable from some exits in mainland China.
- Gfriends provides avatars and profile photos, isn't grouped by work, and isn't used for sample images.
