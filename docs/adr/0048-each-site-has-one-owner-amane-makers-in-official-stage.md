<!-- translated-from: docs/zh-CN/adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md sha256:5348dd1c07e9 -->

# ADR-0048: Each site has one owner: amane studio-level parsers join the official tier

**English** · [简体中文](../zh-CN/adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md)

- Status: Accepted
- Date: 2026-09-23
- Revises: [ADR-0044](0044-scraping-stack-converges-to-two.md) (ownership criterion: sites that already have a self-written parser are only queried through it, and sites without one can go through the amane bridge, whether official or community)
- Revised by: [ADR-0059](0059-dmm-graphql-backs-up-r18dev-on-the-censored-chain.md) (the dmm row under "Excluded sites": "what's excluded is amane's HTML crawler, not DMM as a source")

## Context

ADR-0044 assigns ownership by the nature of a site: official and semi-official sites are written by Peach itself, and community sites go through the amane bridge. Under that criterion, the
studio official site parsers already in amane (the `official` module that routes by series prefix to twenty-nine studios, plus separate parsers for Prestige, FALENO, DAHLIA, and MGStage)
could only wait for Peach to rewrite them one studio at a time; until then, the official tier of the censored and amateur chains has only r18.dev, which is a mirror of DMM's digital edition
catalog: the release date it gives follows the distribution-start convention, and its performers and tags are only DMM's.

On 2026-09-23 the user decided to open amane's studio-level parsers into the official tier and change the ownership criterion to "each site has one owner".

## Decision

### Ownership criterion

Each site is queried through only one path: sites for which Peach already has a self-written parser are only queried through it, and sites without one can go through the amane bridge, whether they're official or
community sites. The four sites where self-written parsers and amane overlap (r18dev, fc2, javbus, javdb) continue to be queried only through the self-written parsers, without duplicate queries through the bridge; with two paths answering for
the same site, nobody would look at their disagreements. Source levels are still registered by the nature of the site in `metadata_policy.SOURCE_SPECS`: studio official sites through the bridge are
`official`, reposting sites through the bridge are `community`, and the level decides the settlement tier, independent of the fetching path.

### Sites added to the chain

| Site name (Peach source name) | amane module | Level | Role |
| --- | --- | --- | --- |
| `makers` | `official` | official | Routes by series prefix to video pages on twenty-nine studio official sites; sends no request when the prefix isn't in its table |
| `prestige` | `prestige` | official | Prestige's video API |
| `faleno` | `faleno` | official | FALENO's own REST interface |
| `dahlia` | `dahlia` | official | DAHLIA's own REST interface |
| `mgstage` | `mgstage` | official | The release channel for MGS amateur titles |

amane's `official` module is called `makers` in Peach: `official` is already the name of a source level, and one word isn't also used as a site name.
The reason for choosing these sites is "studio official site > official mirror": the studio's own page is the publisher's version, while r18.dev relays DMM's digital edition catalog.
A test on 2026-09-23 (`build/agent-verification/amane-official-stage.md`) got each of the five sites' own codes through a proxy, and
the release dates given by the S1, MOODYZ, and IDEA POCKET official sites and by FALENO and DAHLIA matched the current r18.dev snapshots.

### Official tier order per chain

- Censored: `prestige`, `faleno`, `dahlia`, `makers`, `r18dev`, then AVBase, JavBus, javdb.
- Amateur: `mgstage`, `r18dev`, then the three aggregate indexes. mgstage isn't in the censored chain: for censored codes it's a reseller, and its titles carry store bonus suffixes.
- Uncensored and FC2 are unchanged.

In the scraping task, the official sites going through the bridge are combined into one `amane_official` tier, asked concurrently in a single subprocess. Prestige, FALENO, and DAHLIA send requests for any code,
so `metadata_routes.route_for_code` trims them using local evidence: a studio is asked only when the code's letter prefix is in the `MAKER_EVIDENCE` table (taken from
a read-only count of the ledger on 2026-09-23), or the ledger's label, path, or file name names that studio; a code belongs to only one studio, so once one of the three recognizes it,
`makers` isn't asked. Codes none of them recognize go to `makers`; when the prefix isn't in amane's studio table, the bridge makes zero HTTP requests and only costs one subprocess (0.8 seconds measured).
So within the official tier, a censored code queries at most one studio, and an amateur code only queries mgstage.

### Short-circuiting and field conventions

- Once the official tier has the required scalars this row still lacks (title, performers, label, release date), the next tier isn't asked, the same criterion as for r18.dev.
- FALENO and DAHLIA video data has no categories. For rows missing tags, one more source is asked within the official tier: when the next tier is still official (r18.dev on the censored chain)
  and the studio site gave no tags, it's asked next; when the next tier is an aggregate index or reposting site, it stops as usual, and javdb, which counts quota by exit IP, isn't asked just for tags.
- The `release` Prestige returns is the MGS distribution start date, a month earlier than the release date (three cases: ABW-032, ABF-246, ABF-335); it's only recorded in
  the metadata's `extra['delivery_date']`, isn't a release date candidate, and isn't in the `release_date` row of `FIELD_SOURCE_ORDER`.
- In settlement, studio sites come first for every field (`metadata_policy.MAKER_SOURCES`); they belong to the same official tier and come before dmm and r18.dev.

### Failures and cooldown

amane's failure reasons enter the contract through `metadata_amane.AMANE_REASONS`. `geo_restricted` and blocking both map to cooldown `blocked`: for sites that only accept Japanese exits,
asking about a different video gives the same result; only changing the exit changes it. amane only recognizes regional restrictions from the response body; sites whose body isn't recognized and that only return 401 or 403 are classified upstream as `http_error`
(Prestige returns a CloudFront 403 on non-Japanese exits), and `metadata_amane.contract_reason` classifies that as `auth_required`, with cooldown as
`blocked`. Both are "blocked", belong to the `auth` level, and aren't frozen into the seven-day "none" memory; only `not_found` means "none". Age verification is classified as
`auth_required` and doesn't stop the whole site.

## Excluded sites

| Site | Reason |
| --- | --- |
| dmm (amane's HTML crawler) | The same catalog as r18.dev, and the release date it gives is the distribution start date (SSIS-057 answers 2021-05-01, while the ledger has 2021-05-07); for ABW-032 it answers with the Blu-ray BOD edition, and each query takes 3–14 seconds; asking again only adds a request, not another convention. DMM's own GraphQL interface is connected separately by a parser Peach writes itself (ADR-0059), not through the bridge |
| giga | Two tests of on-site search `/top/search?keyword=` both returned HTTP 404; not obtained |
| kin8 | The crawler takes 8 from `KIN8-3500` and builds `/moviepages/8/`; switching to the plain number 3500 still returns none; not obtained |
| r18dev, fc2, javbus, javdb | Self-written parsers already exist; only one owner |
| theporndb | Requires an API token, and the bridge deliberately carries no configuration |
| xcity, getchu, jav321, javlibrary, iqqtv | Not studio official sites, so outside the scope of this official tier; connecting them is a separate discussion under the ownership criterion |

giga and kin8 stay in the bridge's site table (`SITES` in `tools/amane-bridge/bridge.py`) as candidates for the official tier: once upstream fixes them, test them with the same small sample,
and add them to the chain once they work.

## Rejected alternatives

- Write studio parsers one by one under ADR-0044's original criterion: amane already maintains the routing and page parsing for twenty-nine studio official sites, and Peach writing another copy would mean
  two implementations of the same thing, while the source-of-truth fields of official sites are exactly what most needs someone continuously watching for upstream redesigns.
- Put studio sites after r18.dev as a supplement: then the studio page would only be asked when the mirror comes up empty, and the publisher's version would always rank behind the mirror's,
  the opposite of "studio official site > official mirror".
- Ask Prestige, FALENO, and DAHLIA about every code and see who answers: these three send requests even for codes they don't recognize, so each video would waste three requests.
- Copy the prefix table from amane's `MANUFACTURER_SERIES` into Peach to decide whether to ask `makers`: that copies upstream data, and when a prefix isn't recognized the bridge already
  makes zero HTTP requests, so all it would save is one subprocess.

## Consequences

- Affected surfaces: `tools/amane-bridge/bridge.py`, `src/peach/metadata_amane.py`, `metadata_routes.py`, `metadata_policy.py`,
  `library_processing.py`, `sources/base.py`, `scripts/scrape_codes.py`, the corresponding tests, and [docs/SOURCING.md](../dev/SCRAPING_INTERNALS.md#sites-through-the-amane-bridge) and [docs/REUSE.md](../dev/DEPENDENCY_POLICY.md).
  The fetch settings page reads site names from `metadata_amane.describe`, so there are no frontend changes.
- `POLICY_VERSION` is bumped to `metadata-source-policy-v5`; `SOURCE_SPECS` gains four source names, and `sources_fingerprint` changes with them,
  so previously recorded "none" results are invalidated under the new fingerprint and asked again in the next round.
- mgstage moves out of `HISTORICAL_SOURCES`: the nearly 800 `javinizer:mgstage:tag` provenance rows in the ledger are still settled at the official level.
- Each video on the censored chain costs one more subprocess (about 1–7 seconds), in exchange for the publisher's version of the title, performers, release date, and tags; once the official tier is complete, aggregate indexes aren't asked.
- Studio sites belong to the official tier, so under the boundaries of ADR-0035 and ADR-0038, their candidates can replace the ledger's current value during automatic landing. In testing, what gets changed are release dates written by old
  Javinizer snapshots: IPX-895 has 2022-07-08 in the ledger, while both the official site and the current r18.dev snapshot say 2022-07-12.
