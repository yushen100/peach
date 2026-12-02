<!-- translated-from: docs/zh-CN/adr/0044-scraping-stack-converges-to-two.md sha256:b9b2bf9db4bc -->

# ADR-0044: The scraping stack converges: self-written for official sites, amane for community sites, Javinizer-Go retired

**English** · [简体中文](../zh-CN/adr/0044-scraping-stack-converges-to-two.md)

- Status: Accepted
- Date: 2026-09-23
- Revises: [ADR-0024](0024-mark-manifest-not-bundled-bytes.md) (the "code metadata" row of the reuse table and item 2 of the implementation order: Javinizer-Go is no longer the official foundation)
- Revises: [ADR-0006](0006-external-metadata-batch-boundary.md) (the "default query adapter" and the `REGISTERED_SOURCES` registration slot: registration moves to `SOURCE_SPECS`, and chain membership is decided by `metadata_routes.ROUTES`)
- Revised by: [ADR-0048](0048-each-site-has-one-owner-amane-makers-in-official-stage.md) (ownership criterion: sites that already have a self-written parser are only queried through it, and sites without one can go through the amane bridge, whether official or community)

## Context

As of 2026-09-22, three ways of fetching code metadata coexisted: Peach's self-written parsers (r18.dev, 一本道 (1pondo), FC2 and
two archive sites, AVBase, JavBus, javdb, Seesaa); the amane bridge subprocess (fc2club, freejavbt, airav, avsox,
ADR-0043); and the Javinizer-Go v1.5.x single-source JSON CLI (the `--profile` combinations in `scripts/scrape_codes.py`,
querying dmm, libredmm, mgstage, javlibrary, jav321, tokyohot, aventertainment, caribbeancom, dlgetchu, and
javstash). Each had its own credentials, rate limiting, cooldown, and error levels, and the same code didn't go through the same chain
in the scraping task and in the batch script: the scraping task short-circuits by tier per `metadata_routes`, while the batch script queries every source in a Javinizer scraper combination to the end.
The Javinizer-Go path also required a binary of a specific major version installed on this computer and a separately maintained YAML configuration, and the last batch of provenance
written through it in the ledger stopped in early 2026-09.

On 2026-09-23 the user decided to converge to two: official and semi-official sites are parsed by Peach itself; community sites go through the amane bridge; Javinizer-Go is retired.

## Decision

- **Ownership criterion**: sources that are the publisher or a mirror of the publisher's catalog (r18.dev, 一本道, FC2 product pages, fc2cmadb, JavArchive,
  and other sites responsible for only one release surface) are owned by Peach's self-written parsers, because their fields are direct evidence for the ledger's source-of-truth fields,
  and a change in their shape needs to be known the same day. Reposting, index, and aggregation sites (fc2club, freejavbt, airav, avsox, and their successors) go through the amane bridge;
  Peach only owns the mapping from site names to `SOURCE_SPECS` and the field translation, and no longer writes a second HTML parser for community sites.
- **One chain**: whom a code is asked, in what order, and when to stop are decided only by `metadata_routes`; the scraping task and
  `scripts/scrape_codes.py` use the same `LibraryMetadataProvider` and the same credentials, rate limiting, and cooldown;
  `scrape_codes` only keeps batching, writing snapshots to disk, health statistics, and field candidate ordering. Sources named with `--sources` are limited to members
  that can be queried on the chain, and naming them means every one is asked, without short-circuiting.
- **Javinizer-Go is retired**: delete the subprocess adapter, version detection, binary lookup, `--binary` / `--config`, and all profiles named after its
  scraper combinations. The ten source names it used to query stay in `metadata_policy.HISTORICAL_SOURCES` and
  `SOURCE_SPECS`, only so that settlement (`chain_rank`) and the review page still recognize the level of the more than ten thousand `javinizer:<site>:<field>` provenance rows
  in the ledger; the current chain sends them no requests. The `javinizer:` prefix is the provenance notation for the whole scraping chain and isn't rewritten.
- **Acceptance conditions for retiring self-written community parsers site by site**: the self-written parsers for AVBase, JavBus, and javdb stay for now; before any of them switches to
  the amane bridge, three pieces of evidence must be obtained on the same batch of codes: the set of fields the bridge gives covers the fields the self-written parser currently gives; the hit rate
  is no lower than the self-written one's (by `succeeded` / `attempted` in `metadata-source-health-*.csv`); and behavior when rate-limited or blocked
  is no worse than the self-written one's (cooldown is written back to the same `scraping_access` record, and authentication walls still fall into the `auth` level). Once all three are in place, write them into
  [docs/SOURCING.md](../dev/PARSER_CONTRACT.md#registered-sites) and then delete the code; if any is missing, write "not obtained" and keep the parser.
- **The cover layer is independent of metadata sources**: `jav_cover_fetch`, `best_cover`, `verified_cover`, and their image source summaries don't change with
  the metadata chain; old snapshots under `sources/metadata/javinizer-go/**` continue to be read only as offline evidence (`cover_url`,
  `content_id`, label), and no path writes new Javinizer-shaped snapshots there anymore—new snapshots `scrape_codes` writes into the same directory
  record the parser name in `provider` and the Peach version in `provider_version`, and the `result` shape is unchanged.
- **Nothing is deleted from disk**: old snapshots and the binaries under `peach-data/tools/javinizer/**` aren't deleted; history is kept by Git and the disk respectively.

## Rejected alternatives

- Keep Javinizer-Go as "a third fallback for official sites": of the ten sources it queries, dmm and libredmm are already covered by r18.dev,
  and mgstage and caribbeancom don't yet have Peach parsers—but the cost of "not yet" is maintaining another binary, another YAML, and another set of
  error levels, and its hits on these sites over the past year all depended on a logged-in state; when needed, write a parser by this ADR's ownership criterion rather than keeping it on life support.
- Delete the self-written AVBase, JavBus, and javdb parsers along with Javinizer-Go: these three are now the community tier of the censored and amateur chains,
  and the amane bridge's fields and hit rates for these three sites haven't been measured against the acceptance conditions above; deleting them would replace evidence with guesses.
- Let `scrape_codes` keep its own set of source combinations (profiles) running in parallel with the scraping task: the same code would get two answers from two chains,
  and the review page couldn't explain "why the batch gave something different from the task".

## Consequences

- Affected surfaces: `src/peach/metadata.py`, `metadata_policy.py`, `metadata_routes.py`, `metadata_seesaa.py`,
  `scripts/scrape_codes.py`, the corresponding tests, and [docs/REUSE.md](../dev/DEPENDENCY_POLICY.md) and [docs/SOURCING.md](../dev/SCRAPING_INTERNALS.md). The settings page has no Javinizer-Go
  card or API, so there are no frontend changes.
- ADR-0006 made Javinizer-Go the default query adapter and `REGISTERED_SOURCES` the registration slot, and ADR-0024's reuse table
  listed it as the official foundation for code metadata; both are superseded by this ADR: the registration slot becomes `SOURCE_SPECS`, and chain membership is decided by
  `metadata_routes.ROUTES`.
- By default, `scrape_codes` follows the chain by the code's content type and short-circuits tier by tier, using the same criterion as the scraping task; once the official tier has all required scalars,
  no more requests go to community sites, so the batch's community site request count drops, at the cost that codes fully answered by official sources no longer get community candidates for side-by-side comparison—
  when comparison is needed, name the sources with `--sources`.

## Implementation: parser contract

On 2026-09-23 the user decided that self-written parsers switch to a uniform shape, and amane bridge sites fit the same shape: one class per site, fetching separated from parsing,
per-site configuration as data, one return model, and one table of failure reasons. The contract lives in `src/peach/sources/base.py`:

- `SiteSource`: `fetch(code, *, session) -> Page` and `parse(page, code) -> SiteRecord` are separate, and `query()` chains them and translates
  `_fetch`'s HTTP levels into `SourceFailure`; configuration is injected through the constructor, and tests can cover parsing by feeding `parse` a single page.
- `SiteConfig`: site name, interface name, parser name (provenance), main domain and image hosts, request interval, whether it carries a cookie, page limit, and tier.
  It matches, item by item, the rows for the same site in `SOURCE_SPECS`, `SOURCE_LABELS`, `PROVIDER_NAMES`, `scraping_access.SOURCES`, and `SOURCE_INTERVALS`,
  guarded by tests; these tables are still the truth for their respective consumers, and the contract doesn't replace them.
- `SiteRecord`: `source`, `provenance`, `code`, `source_url`, `title`, `performers`, `studio`, `label`, `series`,
  `director`, `release_date`, `runtime`, `tags`, `cover_urls`, `confidence`, `extra`; `payload()` projects it into the source snapshot
  dict (`id`, `maker`, `actresses[].japanese_name`, `genres`…), so what candidates, source chain settlement, the cover layer, and the ledger read is unchanged.
- `FailureReason`: of amane's sixteen levels, takes the twelve Peach can use (`cloudflare_challenge`, `ip_banned`, `geo_restricted`,
  `auth_required`, `not_found`, `gone`, `parse_error`, `no_usable_metadata`, `rate_limited`, `timeout`, `server_error`,
  `network`). `REASON_KINDS` maps them to the three existing levels of `MetadataProviderError`, `COOLDOWN_ACTIONS` decides which levels write the whole site into
  `scraping_access`'s cooldown record, and `PERMANENT_REASONS` decides which levels aren't retried. The transport layer's own signals (`SourcePaused`,
  `DeadlineExceeded`, `httpx.TransportError`) don't go through this table; `query()` passes them through as is, and cooldown behavior is decided in one place by the transport layer.

The first step migrated JavBus and javdb (`sources/javbus.py`, `sources/javdb.py`); `community_catalog.javbus_work` /
`javdb_work` were left with only projection and exception translation, the shape of `COMMUNITY_SOURCES` was unchanged, and AVBase stayed where it was for now, coexisting with them; amane bridge sites
were fitted into `SiteRecord` through `metadata_amane.to_record`, the sixteen reason levels were translated one to one into the contract's fine levels through `AMANE_REASONS`,
and upstream's original reason was still kept in `detail`. Zero external change: provenance strings, candidate shape, the source chain and settlement, the cover layer, and the ledger were all untouched;
the only added key was `cover_urls` in the bridge payload (amane's whole `thumb_urls` column), with `cover_url` still the first image.
The second step migrated AVBase and r18.dev (`sources/avbase.py`, `sources/r18dev.py`): `SITE_SOURCES` became the only entry point for fetching these four sites,
`LibraryMetadataProvider.site` and `scrape_codes` both query sites through it, `COMMUNITY_SOURCES` was left with only the order of source names,
and the fetching functions in `community_catalog` and the `SourceFailure.legacy()` translation layer were deleted along with it; the `not_found` level is recognized by both
`library_processing.is_missing` and the transport layer's `NotFound`, and the wording of other levels is handed over as is through `describe_failure`.
The only payload differences are the keys the contract adds uniformly: AVBase gains an empty `runtime`, r18.dev gains a `cover_urls` column, and scalars the site doesn't give
are empty strings instead of `None`—the candidate path treats both forms the same way.
The third step migrated 一本道 and the three FC2 sites (`sources/onepondo.py`, `sources/fc2.py`, `sources/fc2cmadb.py`, `sources/javarchive.py`);
the `metadata_1pondo` and `metadata_fc2` modules were deleted, and `ONE_PONDO_LIMIT` and `FC2_PAGE_LIMIT` moved into each site's `SiteConfig.page_limit`.
What the multi-site relay tier needs was added to the contract: `SiteSource.records()` hands over all of a site's records for one code, defaulting to the single one from `query()`,
and JavArchive hands over one for each archived copy its search hits; `Session.get` can specify a `referer` and extra request headers for a single request, which the hop where fc2cmadb names
`actresses` relies on; `SiteRecord.runtime` is recorded in minutes, allowing two decimal places. The flow of asking in order, stopping once metadata is complete, and querying covers to the end still lives in
`LibraryMetadataProvider.fc2`, which calls `records()` site by site following `metadata_routes.FC2_STAGE`. Parsing of performers, equivalents, and compilations in the comment section lives in
`sources/fc2cmadb.py`, and `scripts/fetch_fc2_metadata.py` takes it from there. Payload differences: the three FC2 sites gain the empty-string
`series` and `director` keys the contract adds uniformly, and 一本道 gains `label` and `director`; fc2cmadb writes actresses as `{japanese_name}`, the same shape as other sites, so the candidate path
reads performers from it; a non-JSON response from 一本道 falls under `parse_error`.
The fourth step migrated the Seesaa video tables (`sources/seesaa.py`); the `metadata_seesaa` module was deleted, and `RoutedMetadataProvider`, which had no callers, was deleted with it,
completing the contract migration: all nine self-written sites are registered in `SITE_SOURCES`, and the four bridge sites are in `metadata_amane`. This site's shape differs from the others: one video table page
has dozens to over a hundred rows, `rows()` reads each row into its own record, and the instance remembers the tables it has read; later codes are looked up there first, and only if not found does it go to on-site search, person pages, and label pages;
`fetch` hands over the page that contains the row, `parse` takes that row from the page, and when several tables disagree about the same code it reports `ambiguous`. The page-fetching layer `WikiPages` is its
`Session.transport`: page cache keys, the per-batch request limit, and stopping network access when hitting a wall are all in this layer, not going through `SourceTransport`, so it isn't in `scraping_access.SOURCES`,
and the fetch settings page has no card for it. Failures keep the existing levels such as `budget`, `blocked`, `size_limit`, `redirect`, `ambiguous`, and `incomplete_search`,
rather than being folded into the three levels of `FailureReason`: these levels land in `scrape_codes`'s error and health tables, and `budget` and 403/429 also decide whether this batch stops network access; not found within
the search scope is the retryable `incomplete_search`, and freezing it into a final verdict as `not_found` would violate "not obtained doesn't freeze". The provenance is still `sougouwiki`,
and `SOURCE_LABELS` and `PROVIDER_NAMES` gain this row. The only payload differences are the empty-string `maker`, `label`, `series`, and `director` keys,
the empty `runtime`, and `cover_urls` the contract adds uniformly, and tables without a title or date column hand those over as empty strings; when conflict detection compares titles, performers, and dates, a table lacking a column is compared as an empty string, the same as an empty cell.
The migration status table is in [docs/SOURCING.md](../dev/PARSER_CONTRACT.md#registered-sites), "Site parser contract".

The ownership criterion is revised by ADR-0048. <!-- copy-lint-disable-line -->
