<!-- translated-from: docs/zh-CN/adr/0019-site-follow-connectors-and-variant-grouping.md sha256:8d334a40a08e -->

# ADR-0019: Site follow connectors and variant grouping

**English** · [简体中文](../zh-CN/adr/0019-site-follow-connectors-and-variant-grouping.md)

- Status: Accepted
- Date: 2026-08-25
- Supersedes: [ADR-0007](0007-online-follow-feed-adapter.md) (site connectors replace the implementation choice of `FeedAdapter`; boundary principles such as going online only on explicit calls, conditional requests, and candidates carrying their provenance are inherited by the connectors)
- Revised by: [ADR-0096](0096-follow-authors-as-creators.md) (the author aliases section: followed authors land as creator entities)
- Revised by: [ADR-0046](0046-follow-booru-bursts-fold-into-one-work.md) (relaxes "booru entries merge only through `group_hint`")

## Context

ADR-0007 decided that the first kind of follow connector would reuse RSS/Atom, and set "only discover candidates, never write truth" as a boundary. Of the seven sources we actually want to follow, **not one provides a usable RSS/Atom feed**: f95zone's `/threads/{id}/index.rss` returned `The requested page cannot be represented in this
format.` in testing, and the other sites have no feed entry point at all. Continuing to wait for feeds would mean this capability never lands.

At the same time, just laying out the scraped entries by time isn't enough: in testing, among LazyProcrastinator's 24 entries on rule34video, `Fiona - Paizuri` and `Fiona - Paizuri (Nude)` are two versions of the same work, the 9 replies in an f95 thread are successive updates of the same work, and the same work also appears on both rule34video and rule34.xxx. Without distinguishing these three relationships, the interface is just a pile of duplicate entries.

## Decision

### Source integration

- One connector per site, sharing the `FollowCandidate` DTO and `_BaseConnector`'s timeout, bounded reads, conditional requests, and status decisions. Site-specific selectors stay in their own connectors and **aren't stuffed into the generic feed adapter** (ADR-0007 already rejected that path).
- Going online only happens on explicit calls: the CLI's `peach follow check` and the web's `POST /api/follow/check`. Service startup, health checks, ordinary browsing, and the home page's "Shuffle" never go online.
- **No bot challenges are solved.** The rule34.xxx website sits behind Cloudflare Turnstile, so only the official dapi is used, and it requires the account's own API key. simpcity.cr is fronted by DDoS-Guard; testing on 2026-09-08 showed that it issues no challenge to a standard desktop UA, and the 403 on thread pages is the site's "guests can't read threads" rule, so the connector requires the user's own sign-in cookie, and when the cookie expires it reports the 403 as is, without changing fingerprints or solving challenges. FANBOX's public `post.info` is a narrow exception backed by evidence: plain HTTPX and the address bar get 403 or `general_error`, while the same public request carrying the user's own optional cookie and keeping Firefox's TLS/HTTP2 characteristics gets the raw JSON. It doesn't run browser scripts, solve challenges, or sign in, and it still only collects free posts with `feeRequired=0` and `isRestricted=false`.
- Credentials are read from `peach-data/secrets/follow/<provider>.json` and only go into request headers or query parameters; **they never go into snapshots, logs, `request_url`, or the ledger**. dapi only accepts query parameters, so what gets recorded is a redacted copy.
- Official free channels are first-class sources: FANBOX uses the public `post.listCreator` and only collects posts with `feeRequired=0` and `isRestricted=false`; SubscribeStar and Patreon only read the public creator pages on their official sites, without signing in or getting past the paywall. Patreon's official posts API requires a creator OAuth scope, so it can't be used to read arbitrary external authors; parsing the public page is a deliberate boundary.
- `follow_source.enabled` is maintained by the channel checkbox on the left of the source row; "Check all" only reads enabled sources. Turning off a channel doesn't delete the source or existing entries.

### Author aliases

- When the official home page scraping result has exactly one clear author name, that display name and the home page account are written automatically as aliases with provenance; existing mappings aren't overwritten, especially not manual decisions. Without this official identity chain, platform account names still only get conservative detection: when normalized names contain one another, a suggestion is produced, and it's written to `follow_author_alias` only after the user confirms. Automatic and manual aliases only change author grouping on the follow page; for the rules on authors landing as `creator` entities, see ADR-0096.
- The user can delete an alias, and the source immediately goes back to being its own author group. When a global entity is already bound, the entity id still takes priority.

### Variant grouping

There are only three kinds of relationships between entries, each with its own criterion:

| Relationship | Criterion | Example |
| --- | --- | --- |
| Another version of the same work (alt/WIP) | A variant marker in the title | `Fiona - Paizuri (Nude)` |
| Another update of the same work | The source's semantics is `release` | The 9 replies in an f95 thread |
| The same work across sites | Same normalized title, different sources | rule34video ↔ rule34.xxx |

- `semantics` distinguishes two kinds of sources: `work` (rule34, kemono: each entry is a separate work, and `v2` is judged alt) and `release` (f95, simpcity: each entry is one release of the same work; the version is extracted from the title and excluded from the grouping key).
- Relationships declared by the source itself take priority over title criteria. `group_hint` is a **global string**; entries with the same value form one group, and **this holds across sites**: the `fanbox:12304831` that rule34.xxx normalizes from `source` is exactly the same key as the one for the same post on kemono, so the same work on the two sites merges precisely without guessing from titles. booru parent and child posts also go this way: the parent post uses its own id and the child posts use `parent_id`, which produces the same key.
- **booru has no titles, and a label assembled from tags isn't a name.** These candidates carry `title_is_name=False`, and `release_key` has the `external_id` appended so that each forms its own group and only `group_hint` can merge them; otherwise two works by the same author with similar tags would be merged. Bursts of posts without provenance are grouped by character, time, and tag overlap; see ADR-0046.
- The criteria are conservative and prefer merging too little: brackets are stripped only when they match a known marker, a creator alias, or a version pattern; a bare number at the end of a title counts as the work's sequence number, not a version; under `work` semantics, if the same source has two mains that both lack variant markers, the whole group is split apart by `external_id`.

### Report precision and credentials truthfully

- The rule34video list page only gives "1 week ago". The converted value is written as `published_precision='approximate'` and shown in the interface as "About …"; it **doesn't pose as an exact publication time given by the site**.
- f95zone discovery doesn't need cookies (in testing, `/threads/{id}/latest` returned the full reply text and external links without credentials), but fetching media does: attachments and `masked` redirects both require a session, and the post body says `You must be registered to see the links`. Candidates therefore carry `media_needs_credential`; the download action must check this flag first and can't pass off a 403 attachment as "Saved".

### Write boundary

While a `follow_item`'s `status` stays at `new`/`seen`, it doesn't affect any asset. Only `save_asset(confirm=True)` writes truth, and it only INSERTs one new asset with `location='online'` and back-fills `asset_id`; it doesn't rewrite existing source-of-truth fields or download media. Scraping the same thing again doesn't overwrite judgments the user has already made.

## Site test evidence (2026-08-25)

Registered following `peach-reference-evidence`. All of these are one-off scraping conclusions tested that day; evidence must be gathered again after a site redesign.

| Source | Entry point | Credentials | Conclusion |
| --- | --- | --- | --- |
| kemono.cr / coomer.st / pawchive.pw | `/api/v1/{service}/user/{id}/posts` | None | The default `Accept` returns 403, and the response body states that scraping should send `Accept: text/css`; kemono returns `{"posts": […]}`, pawchive returns a bare list |
| rule34video.com | `/models/{slug}/` | None | The KVS engine has no public API; `.time` is the duration, `.added` is the relative submission time, and `[data-preview]` is the preview clip |
| rule34.xxx | `https://api.rule34.xxx/index.php?page=dapi&s=post&q=index` | user_id + api_key | The website is behind Turnstile; without a key the API returns `Missing authentication`. **Re-checked with a real key on 2026-08-26** (see below) |
| f95zone.to | `/threads/{id}/latest` + `latest_alpha/latest_data.php` | Not needed for discovery, needed for media | The version number in the opening post lags behind the replies; `index.rss` returns "cannot be represented in this format"; the thread title is `h1.p-title-value` with `.label` removed |
| simpcity.cr | `/threads/{id}/` for the page navigation, then read `page-N` | Sign-in cookie required | Tested on 2026-09-08: without a cookie, the home page, forums, and sign-in page return 200, and thread pages return 403 "You don't have access to this page"; with a cookie, thread pages return 200 with `data-logged-in="true"`. Both `/latest` and purely numeric thread URLs 30x-redirect to the canonical URL with a slug, and HTTPX drops the explicit `Cookie` header when following redirects, so the transport layer follows same-origin redirects itself. Images are `img.bbImage` (`data-url` for the original, `src` for the thumbnail), and pagination is in `.pageNav-page a[href]` |
| fanbox.cc | `api.fanbox.cc/post.listCreator` + `post.info` | Optional user cookie for details | Tested on 2026-08-27: the list JSON gives `feeRequired`, `isRestricted`, title, time, and cover; re-checked on 2026-08-28 that details need Firefox transport characteristics; all 10 list samples from InitialA were free and public |
| subscribestar.adult | `/{creator}` | None | Tested on 2026-08-27: the public HTML contains `div.post[data-id]`, post links, titles, and times; InitialA's page explicitly states that the content is public and free |
| patreon.com | `/cw/{creator}` | None | Tested on 2026-08-27: the public page server-renders the latest post cards; the official posts API needs the `campaigns.posts` OAuth scope |

### Real rule34.xxx responses (2026-08-26, tested with the account's API key)

This section overturns two judgments previously written from the public documentation. The documentation only listed the parameters, not the responses, so they were marked **not obtained** at the time. After getting a key, every item was checked: the field names all matched (the top level is a bare list, not `{"post": […]}`), but the content wasn't what the documentation suggested:

| Observed | What the original implementation got wrong |
| --- | --- |
| `image` **is a 32-character hexadecimal hash in 15/15** | Used the file name as the title → the titles were garbage, and every `release_key` was unique, so nothing could ever be grouped |
| `parent_id` **is 0 in 15/15** | Relied on it for variant grouping → no signal at all for this creator |
| `source` **has a value in 13/15**, 6 of which point to the same fanbox post | Only stored in `extra` and never used |

So the implementation changed: hash file names fall back to a readable label assembled from tags and declare `title_is_name=False`; the grouping key first takes the cross-site key normalized from `source`, and only falls back to the on-site parent post chain when that isn't available. The same fanbox post is written two ways in `source` (`lazyprocrast.fanbox.cc/posts/12304831` and `www.fanbox.cc/@lazyprocrast/posts/12304831`), and both must normalize to the same key; that number is exactly the post id of the same post on kemono, so both sides land in the same namespace. In testing, 6 of 12 candidates converged on `fanbox:12304831`: one fanbox post had been cut into 6 parts on rule34.xxx.

lazyp's cross-site identity chain has been verified: ledger `entity` 6405 `LazyProcrast` ← pixiv user 30917150 ← kemono `fanbox/30917150` `LazyProcrastinator`; rule34video `/models/lazyprocrastinator/`; f95zone thread 50685, with the `creator` field written as `LazyProcrastinator/LazyProcrast`. The same person has three spellings on rule34video alone: `[Lazyprocrastinator]`, `(Lazyprocastinator)`, and `[LazyProcrast]`, so alias stripping must use fuzzy matching.

### Site table addendum (2026-08-29)

The table above is the initial testing from 2026-08-25; content integrated afterwards is filled in according to "Settled product behavior" in the current [docs/REUSE.md](../dev/FOLLOWS.md#where-updates-come-from), and connector details follow the registrations in `follow_sources.py`/`follow_providers.py`:

| Source | Entry point | Credentials | Conclusion |
| --- | --- | --- | --- |
| rule34.paheal.net | Tag pages `/post/list/{tag}/{page}`, details `/post/view/{id}` | None | Tag pages are parsed as a thumbnail grid, and the detail page fills in the original source for exact cross-site deduplication; the ref is a single tag, and deep links look like `/post/view/7428820#search=InitialA`. Video covers are generated by frame sampling on demand, without probing in advance (0.7.9) |

Gofile isn't a follow source but a media source (`source_url=None` in `follow_providers`; it only appears in the interface): `gofile.io` folder links in FANBOX and f95zone post bodies are expanded into media items through `api.gofile.io/contents/{id}` using the user's own GoFile Premium API token (`secrets/follow/gofile.json`); the token only goes into the Bearer header, never into URLs, candidates, or snapshots.

## Rejected alternatives

- Solving Turnstile / DDoS-Guard challenges, or running verification scripts in a headless browser.
- Stuffing site-specific HTML rules into `FeedAdapter`.
- Writing scraping results directly into ledger source-of-truth fields or automatically promoting them to `approved`.
- Fuzzy matching on title similarity for cross-site merging: two works merged into one card is much worse than one extra card, so two entries are judged the same work only when their normalized titles are **exactly the same**. For the limited relaxation under the same author, see ADR-0028.
- Passing off values converted from relative times as exact publication times.

## Consequences

Of the seven sources, five are usable, one needs the user's API key, and one is blocked by bot verification and marked as such. Follow updates go from "there's an adapter but no sources" to an interface that can be used day to day. The cost is that each site's HTML/JSON structure becomes part of Peach's maintenance surface: when a connector can't parse any entries it always reports an error rather than "no updates this time", so a site redesign is exposed immediately instead of silently turning into a follow page that never has anything new.

## Revision: the command-line entry point is retired (2026-09-08)

The `peach follow` subcommand is deleted. The web's `/follow-manage` and `POST /api/follow/check` already cover all the actions of registering, checking, reviewing, and saving, and the user confirmed they no longer use it from the terminal; the CLI's `--semantics` could also write rows that contradicted the connectors. The boundary "going online only happens on explicit calls" is unchanged; only the web entry point remains.
