<!-- translated-from: docs/zh-CN/dev/FOLLOWS.md sha256:b68a535579e4 -->

# Follow sources

**English** · [简体中文](../zh-CN/dev/FOLLOWS.md)

This document is the contributor overview of the follow feature: which sources follows read updates from, how author names are matched to existing people, and how multiple uploads of the same work are folded and deduplicated. Each item states only the current rule; for background and trade-offs, see the linked ADR. JAV new release subscriptions (subscribing to codes (release IDs) by actress) aren't covered here; see [Supported sources](../guide/SOURCES.md). For terms, see the [Glossary](GLOSSARY.md).

## Where updates come from

- Each site has one connector, registered in `follow_sources._CONNECTOR_CLASSES`: FANBOX, Patreon, SubscribeStar, the kemono / coomer / pawchive archive sites, rule34video, rule34.xxx, rule34.paheal, F95zone, SimpCity, and Iwara. Site-specific selectors stay in their own connectors and aren't pushed into the generic adapter layer ([ADR-0019](../adr/0019-site-follow-connectors-and-variant-grouping.md)).
- Network access happens only on explicit calls: `peach follow check` in the CLI, `POST /api/follow/check` on the web, and scheduled checks of enabled sources. Service startup, health checks, and ordinary browsing don't go online (ADR-0019).
- No bot challenge is ever solved and no fingerprint is changed. Sources that need an account use the user's own credentials or cookies, and credentials go only into request headers or query parameters, never into snapshots, logs, request address records, or the database (ADR-0019).
- Official free channels collect only public free content; they don't sign in or get past paywalls (ADR-0019).
- Checks run in two phases. The list phase writes incomplete rows first, and detail enrichment fills in only new rows and rows not yet complete, within each source's quota; "enriched" is declared by the connector's `ENRICHED_MARK`. When a connector learns a new field, change to a new `ENRICHED_MARK` and start one backward refetch with `backfill_all`, so old rows get filled in.
- Scheduled checks query only sources that are due, slowing down by source activity. Sources not asked because their site is cooling down are recorded as skipped, not failed ([ADR-0134](../adr/0134-feed-and-follow-checks-stagger-by-source.md)).
- Raw responses are saved as immutable evidence, and different cursors with the same body each get their own evidence. When content conflicts with existing evidence, overwriting is refused and the error is kept.
- A failure in one source doesn't affect other sources, and entries already committed are kept. Web and CLI share the same failure result. Failure diagnostics record only the registered source key and technical status, without copying author names or source addresses.
- Image width and height are read only from file headers, only to reserve the aspect ratio for card faces, and only fill in gaps. For multi-image or video posts on archive sites, every media item is listed in the entry, with the delivered file first.

### Iwara

- In **Subscriptions**, paste an Iwara author's profile link or the author's video list link, or register with `provider=iwara` and the author's username. The author's videos are read by publish time, with support for checking for updates and fetching older content. Images, playlists, and site-wide video lists aren't part of this source. Running out of older content is a normal end of history.
- The general tag vocabulary accepts only tags Iwara explicitly marks as `general`. Tags of type `category`, `source`, or an unknown type keep the source's original wording and aren't inferred as genres.
- Public author videos don't require signing in. Videos with access restrictions need an `access_token` from an account with access, entered in the **Feeds** settings and saved only in the local credentials file. Peach doesn't solve browser challenges.
- During playback, the short-lived video address is resolved on demand, at the highest resolution by default. Private or deleted videos, API changes, and rate limiting show specific failures.

## How author names are matched to existing people

- Each group of authors not yet on file becomes one `creator` entity, bound to the sources under it. Automatic writes carry the `auto:follow-creator` batch number and can be withdrawn with `scripts/revert_auto_landing.py` ([ADR-0096](../adr/0096-follow-authors-as-creators.md)).
- When the library already has a creator with the same name or alias, Peach only suggests it and doesn't bind automatically; it binds only after the user confirms they're the same person (ADR-0096).
- When the official profile gives exactly one clear author name, the display name and profile account are written automatically as sourced aliases, without overriding manual decisions (ADR-0019).
- Before grouping, author names are stripped: the spellings of the same author's name on each source are stripped from the title key. This is used only to gather one author's copies, never to collide with other authors ([ADR-0028](../adr/0028-follow-groups-fold-within-an-author.md)).
- When the source account of a booru post matches another artist tag, the card credit switches to that publisher; if it can't be recognized, the followed person is credited as usual ([ADR-0078](../adr/0078-follow-booru-posts-credit-the-source-account.md)).
- Anyone can post links in forum post bodies, so which hosts count as author identity is hard-coded in `follow_sources.profile_link_identity` and not opened up.

### Discovering sources by name

When looking up follow sources by name, the site's identifier spelling follows the site's API, not an inference from the handle.

- Only two places offer suggestions as you type part of a name, and neither needs credentials: the site-wide creator lists downloaded by `discover` (kemono, pawchive, coomer), and rule34.xxx's public tag autocomplete. Autocomplete returns tags, not an author directory, and the interface must say so; only the one that equals the query after folding case and separators is accepted.
- On rule34.xxx, only the site's tag classification can say who is an author, and the classification API needs credentials, so it can only be asked one exact name at a time. Classification is a fact set by the site, so once asked, it's remembered. The candidate list must come from rule34.xxx itself; other booru sites aren't used as a substitute or a first step.
- F95zone artist threads are visible only through on-site search with a login cookie. Without a cookie, this step is skipped and the external search link is kept; "couldn't find it" isn't written as "the site doesn't have it". On-site search matches whole words. When every spelling comes up empty, one more round of prefix wildcards is run on spellings of four or more characters.
- The author of an F95zone thread title is in the trailing square brackets. Take the first bracket segment from right to left that doesn't look like a version number, a date, or a site tag (`follow_store.f95_author_name`). The first post's poster is the uploader, not the author, and a forum avatar can't serve as the author's avatar.
- If the author has a FANBOX or pixiv numeric id, the avatar comes from FANBOX. Otherwise it comes from the public avatars on X and Patreon: take the largest usable tier from each, compare actual pixels, and keep the larger. For the X avatar size step-down rule, see [Avatars and logos](AVATARS_AND_LOGOS.md).

## How multiple uploads of the same work are folded

All grouping is computed at read time and doesn't rewrite the database.

- Under the same author, entries whose title key is another entry's key plus a short tail, published within 7 days of each other, go into one group. Across different authors, only identical keys and grouping hints given by the source count. Lists are grouped as a whole batch and sorted before paging, and paging counts groups (ADR-0028).
- Video specs written in the title (`4K60fps`, `1080p60fps`) are split into two version markers, resolution and frame rate, projected at read time without refetching.
- Short clips uploaded in a run of consecutive site numbers are grouped into one pack per character, with different characters kept apart ([ADR-0045](../adr/0045-follow-upload-packs-fold-per-character.md)).
- On booru sites, burst posts without a source whose work and character tags are the same, close in time, and sufficiently overlapping in general tags are grouped together ([ADR-0046](../adr/0046-follow-booru-bursts-fold-into-one-work.md)). Groups with a source serve only as anchors, and burst posts attach to the sourced group in the same batch ([ADR-0058](../adr/0058-follow-bursts-anchor-on-declared-origins.md)).
- Next-day re-uploads are grouped by this work's specific millisecond duration ([ADR-0077](../adr/0077-follow-reuploads-join-on-a-work-specific-length.md)).

### Deduplicating card image flipping and counts

- The same address is the same image. The same file content hash is the same media, whether on the same site or across sites: file addresses on archive sites and some booru sites contain the content hash, which is parsed from the stored address without sending a request. Sites whose file names are random ids or signatures don't take part.
- The same `external_id` and media index on the same site is the same media; being collected repeatedly by several follow sources only increases the number of copies collected.
- Card flipping deduplicates by image content, regardless of site: `follow_faces` uses dHash plus 8×8 color blocks (dHash can't tell apart a clothed version and a nude version in the same pose). When both durations are known and differ by ≤ 1 second, the limits are dHash ≤ 6 and maximum block difference ≤ 4; when durations are unknown, dHash ≤ 2 and block difference ≤ 3.
- Cover counts merge the same image across sites into one media, and when only one remains after merging, it reads "N sources". Within the same site, images aren't merged by content, because two 4K / 8K files and partial variants would get mixed in.
- Image signatures are filled into the generated directory by a background thread, not into the database.
