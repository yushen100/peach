<!-- translated-from: docs/zh-CN/adr/0042-feeds-discover-codes-not-files.md sha256:b4cb7fa53fc2 -->

# ADR-0042: Feeds only discover codes, and new releases not in the library stay out of the asset table

**English** · [简体中文](../zh-CN/adr/0042-feeds-discover-codes-not-files.md)

- Status: Accepted
- Date: 2026-09-22
- Revised by: [ADR-0047](0047-feed-subscriptions-enter-from-the-performer-page.md) (narrows "only two kinds are usable: sukebei's native RSS and JavDB actor pages as pseudo-feeds" under "Consequences"; the other points are unchanged)

## Context

For "an actress I follow has a new release", Peach currently relies on the person going outside to check. The scraping chain is passive: first there's a file,
then a code, then metadata. The follow system (`follow_*`) watches creators' image and video posts and doesn't recognize codes.
As a result, the same person gets followed once in each of two places, and the code side has no concept of a "new release" at all.

The reference implementation amane turns this into Feeds: subscribe to a number of RSS/Atom feeds, pull them at each source's interval, only extract codes from the entries,
and produce a by-number scraping task, **without downloading enclosures or writing to the media library** (for the design criteria, see
[docs/reference-snapshots/amane-feed.md](../reference-snapshots/amane-feed.md)). That shape fits: what Peach wants is also just the code.

On the source side, evidence was gathered first ([docs/SOURCING.md](../dev/SCRAPING_INTERNALS.md#feeds), "Code discovery sources (Feed)"). The conclusion is that native RSS has
all but vanished in this domain: FANZA, MGStage, 一本道 (1pondo), カリビアンコム (Caribbeancom), Tokyo-Hot, AVBase, and javtrailers have none,
javlibrary and public RSSHub instances sit behind Cloudflare, and JavBus has a human verification check. **Only two kinds are usable**:
sukebei.nyaa.si's native RSS (50 of 75 entries carry codes), and JavDB actor pages scraped as pseudo-feeds (39 of 40 entries).
DUGA's RSS, which looks the most proper, is actually unusable: its entries only carry the site's own product numbers, which parse into
fake codes like `PARADISETV-5258` that don't exist on any source.

So the hard part isn't RSS parsing; it's "what identity should a newly discovered code have inside Peach".

## Decision

**1. Feeds only discover codes.** Everything one pull produces is: a record that "this source has seen this entry",
and a record that "this code isn't in the library yet". No torrents or enclosures are downloaded, no directories are created, and no media files are touched.
Entry bodies, attachments, and cover images are never stored: a Feed isn't a reader, and keeping the body would only make someone want to render it.

**2. New releases not in the library don't go into the `asset` table; they get a separate `feed_discovery` table.** The meaning of `asset` is "this
file exists on the drive", and the whole system reads it that way: `scan` expresses a vanished file by a lagging `last_seen`, `web_resource_sync`
runs `stat` on the spot and clears rows that are really gone, `organize` moves files by `asset.path`, frame sampling opens FFmpeg by path,
and collection statistics count `asset` rows. Inserting a row with no file would mean adding an exception in each of these five places,
each with a different criterion. **No status column is added** (neither `missing` nor `offline` nor `placeholder`):
once one exists, "does this row count as part of the collection" becomes a question each caller interprets on its own, whereas now it needs no interpretation.

The cost is that queries span two tables; the benefit is that the boundary is guaranteed by the table structure rather than by discipline: `feed_discovery` doesn't enter organizing,
frame sampling, or collection statistics, because it isn't in the table that code looks at. It's also **not registered in
`web_batch.ASSET_REFERENCE_TABLES`**: that table lists "references to clear when an asset is physically deleted", and discovery records don't reference assets.

**3. Whether a code is in the library is computed on the fly, not stored in a column.** Whether a discovery record counts as "in the library" depends on
whether `asset` has a row with the same code, obtained by a JOIN at query time. No `in_library` boolean is stored on `feed_discovery`:
storing one would mean keeping it in sync in five places (scanning, importing, deleting, Trash restore), none of which has any obligation to know Feeds exist.
There's only one copy of the truth, and the projection is computed on the fly.

**4. Deduplication has two layers, each with its own job.**

- **Within a source**: `UNIQUE(source_id, item_key)`, with `item_key` falling back from `guid` → `link` → `title`.
  Entries from which no code can be parsed still get a row (with an empty `code`); otherwise every round would retry the same junk title.
  This layer only answers "have I seen this entry from this source".
- **Global**: `feed_discovery.code` is unique across the table, and `asset` is checked before creation, so codes already in the library don't get a shell.
  This layer answers "does this code need a shell". When two sources report the same code at once, there's only one shell,
  but both `feed_item` rows stay, because each is the deduplication truth for its own source.

The whole-document layer (`ETag` / `Last-Modified` → 304) is also implemented, but **it can't be relied on**:
sukebei sends neither response header (measured on 2026-09-22). A 304 only saves one parse; it isn't a deduplication criterion.

**5. Read and ignored are two columns, orthogonal to each other, and neither changes deduplication.** `read_at` means the user has seen it, and `ignored_at`
means the user doesn't want to see it again. Ignoring keeps the record and the deduplication relationship: later pulls won't recreate the shell, which is the whole point of ignoring.
Un-ignoring only restores visibility and doesn't automatically dispatch scraping. Neither column takes part in any unique constraint.

**6. Scraping goes through the existing source chain and is dispatched by the follow-up mechanism.** Per ADR-0040, one pull declares one follow-up
(`feed-scrape:<code>,<code>,…`), with 24 videos per batch: shells newly created this round and shells whose metadata hasn't been fetched yet come first,
old shells that didn't get metadata and whose last attempt was more than 12 hours ago come after, and at least 6 slots are reserved for the latter (a round triggered by manually clicking **Check**
doesn't wait the 12 hours). Each video is queried for at most 90 seconds, the same budget as media library metadata processing. Old shells whose metadata is complete but which lack only a local cover
form a separate `feed-cover:<code>,…`, ordered from the oldest last image fetch to the most recent; it only fetches images, doesn't write the ledger, and goes through its own follow-up lane;
codes already queued or running don't enter the next batch; so on the activity page, the previous subscription round
is one line, not one line per video. Internally, the follow-up uses
`metadata_routes.route_for_code` to compute the chain and `library_processing.LibraryMetadataProvider` to send requests,
and the fetched title, actresses, label, release date, and cover URL are written back into the shell's own columns. **`process_library` isn't reused**:
that path works per `asset` row, writes candidate CSVs, and settles by the field priority chain, while a shell has no source-of-truth fields to write:
every value on a shell is only "some source says so", and the user reviews when the file is actually in hand and has become an `asset`.

Covers go the same way as for the collection: `jav_cover_fetch.best_cover` fetches the image from official channels, and `cover_artwork.install_cover`
installs it, together with the spine-and-front-cover frame and the face sidecar, into the local cover directory; new release cards and asset cards frame it with the same sidecar, and after import it's
the video's cover as is. What point 1 doesn't store is the image that comes with the Feed entry, which is unrelated to this.

The follow-up's idempotency is required by ADR-0040: rerunning it only writes the same values again, and covers already on this computer aren't fetched again.

**7. Code parsing tokenizes first.** `catalog_rules.release_code_from_text` judges the whole text at once,
and for titles like `HMN-071 新人 帶來超稀有妹子…[有碼高清中文字幕]` it recognized only 3 of 75 entries;
splitting by whitespace and brackets into tokens first and trying each recognizes 50. So the Feed side has a `scan_code`,
which is only an outer wrapper around `release_code_from_text`; **no separate code regex is written**, because two drifting implementations would produce
two cover cache keys, an old wound recorded in `catalog_rules`'s own comments.

**8. Pull rate limiting follows the existing source budgets; being a background task doesn't earn a separate set.** All HTTP goes through
`peach.http`'s transport, host intervals reuse `library_processing.SOURCE_INTERVALS`
(3 seconds for javdb), a 403 stops the whole source, and the cooldown criterion lives in `scraping_access`. Scheduling reuses
the single APScheduler implementation from `follow_scheduler` (parameterized for job id and state file name),
without starting a second set of intervals, backoff, and status reporting.

## Rejected alternatives

**Add a `missing` status column to `asset`.** The easiest, and the most expensive: five places written on the assumption that "a row exists means the file exists"
would each need an exception, and they belong to five domains: scanning, sync, organizing, media, and statistics. Worse, the column would grow a second
use (real files that are temporarily offline), so the same value would express two things.

**Make the shell a row in `asset`, with a placeholder string as the path.** Resource sync would treat the placeholder string under `UNIQUE(location, path)`
as "not on the drive" and clear it, then the next Feed round would create it again, forming a loop nobody notices.

**Build a full RSS reader** (body rendering, grouped pseudo-paths, OPML import, keyboard navigation). Upstream has all of this;
Peach doesn't want it: the goal here is "see new releases", not "read subscriptions". Once the body is stored, someone will want to render it,
and the body carries off-site images and tracking links.

**Reuse `process_library` to scrape shells.** It works per `asset` row, writes candidate CSVs, and settles to source-of-truth fields by the field priority chain.
Shells have no source-of-truth fields, so reusing it would first require giving the shell an `asset` row, circling back to the rejected alternative above.

## Consequences

- Three new tables and one migration: `feed_source` (subscriptions), `feed_item` (entries seen within a source), and
  `feed_discovery` (shells for codes not in the library). The association between shells and entities gets its own `feed_discovery_entity` table.
- "Not in library" is a **clearly labeled** kind of thing in the interface, not something that looks like an asset. The
  "New releases · Not in library" blocks on the home page and person pages use the same shape as catalog cards, but clicking one opens the off-site video page, not the player.
- The definitions for collection statistics, organizing, frame sampling, resource sync, and the Trash are all unchanged, because the tables they read haven't changed.
- The sources the user can subscribe to are limited by reality: only two kinds are usable, sukebei's native RSS and JavDB actor pages as pseudo-feeds.
  This list will change as the sites change, and the criterion ("is the string in the entry really a code") is written in [docs/SOURCING.md](../dev/SCRAPING_INTERNALS.md#feeds).
- Before a source is connected, someone must first look at its code samples. A source like DUGA, where "the RSS is very proper but the codes are fake",
  can only be identified by a person looking at it; there's no automatic criterion.

## Open questions

**When should a shell disappear.** The current criterion is "stop showing it once an `asset` with the same code appears", but the shell itself isn't deleted, because
deleting it would lose the memory that "this code has already been discovered", and the next round would recreate it. The cost of keeping it is that this table only grows.
Periodic cleanup by volume (for example, items already in the library and read more than a year ago) requires first knowing the real growth rate, and isn't decided this time.

**Multi-source evidence for the same code.** When two sources report the same code, the second source's entry is recorded, but the shell only records the first source.
If "several sources reported it" is later to serve as confidence, a many-to-many relationship between shells and entries would be needed. Not done this time:
only two kinds of sources are usable now, one of which is bound to a person, so the overlap is small.
