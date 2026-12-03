<!-- translated-from: docs/zh-CN/adr/0168-no-single-source-for-outside-works.md sha256:cc172e869049 -->

# ADR-0168: Metadata, resources, and covers for outside-library videos don't rely on a single source

**English** · [简体中文](../zh-CN/adr/0168-no-single-source-for-outside-works.md)

- Status: Accepted
- Date: 2026-11-16
- Revises: [ADR-0068](0068-code-sample-images-group-the-photo-tab.md) (source order for online fetching: for censored videos, ask r18.dev after DMM)
- Relations: Keeps "bypass JavDB when there's an alternative" from [ADR-0167](0167-less-reliance-on-javdb.md); JavDB images are still only review evidence ([ADR-0107](0107-cover-quality-and-javdb-evidence.md))

## Context

Scraping inside the library follows a multi-source chain by content type, and magnet link lookup has four sources plus fallback indexers. On 2026-11-16, an item-by-item survey of the features that fetch data for outside-library videos found several places that actually had only one source:

| Feature | Original source | Gap |
| --- | --- | --- |
| Resource panel in outside-library details | Only JavDB (magnet link section and comment links) | The existing magnet link chain wasn't wired in |
| FC2 new release placeholder records, wanted list metadata | The general index tier, which for FC2 was down to JavDB alone | The five-site FC2 chain wasn't wired in |
| New release covers | Only official channels were asked | None at all for FC2 and uncensored; only MGS for amateur |
| Official sample images for censored videos | Only DMM | r18.dev has the same set of original images |
| Metadata completion on the discovery page, outside-library detail metadata | Only JavDB | DMM and r18.dev have most fields |

The same day, the JavDB account was temporarily suspended, and all of these returned nothing at once.

## Decision

**1. The resource panel and the wanted list share one query.** `/api/jav/resources` switches to `wants_magnets.MagnetSearch`: four magnet link sources, manko, JavDB, sukebei, and JavBus, plus ed2k and web links from JavDB comments. Only one video is queried at a time; the rest return busy, and the interface fetches again every 3 seconds.

**2. FC2 new release placeholders ask FC2 itself and archive sites first.** FC2, fc2cmadb, and JavArchive are asked in turn, and JavDB isn't asked once the record is complete. FC2PPV-DB and JAVten need the local browser to pass verification; background placeholder fetches don't open a verification window, so they aren't asked.

**3. New release covers add two more places for FC2, uncensored, amateur, and codes that can't be read reliably.** Images from the publisher and from archive sites take part in choosing the best one; when official sources still come up empty, the image on which two of AVBase, JavBus, and JavDB agree is taken. JavDB images only take part in comparison and aren't installed as covers. Censored videos already have several official channels, such as r18.dev, DMM, and Prestige, so nothing is added there.

**4. For censored sample images, ask r18.dev after DMM.** Read `gallery[].image_full` from the r18.dev combined page, which is the same set of `pics.dmm.co.jp` original images as DMM; the gallery in local r18.dev snapshots also lands directly. Once both sites have said they don't have it, they aren't asked again for a week.

**5. When JavDB doesn't answer, metadata for censored videos is requested from DMM and r18.dev instead.** Metadata completion on the discovery page and outside-library details use the fallback metadata to fill the title, release date, label, series, duration, genres, and actresses; there are no ratings, comments, sample images, or trailers. Fallback metadata doesn't count as JavDB having answered, and is queued for completion again after a day; completion batches no longer stop when JavDB is cooling down.

## Rationale

- The alternative sources for these five places were all already integrated, just not wired to these features; the change only reuses existing chains.
- Fallback metadata isn't treated as fixed data, so ratings and precise genres are still filled in once JavDB recovers.

## Consequences

- The resource panel and the wanted list share one cache, so the same video shows the same resources in both places.
- Comment links in the resource panel only check the first 4 pages (previously 8).
- Uncensored, FC2, and amateur videos have no fallback for metadata: DMM and r18.dev don't list these videos.
- Steps that still have only one source: comments (only JavDB), finding actresses by name and uncensored actress subscriptions (only JavDB), outside-library actress avatars (only JavDB, with a local cache for ones already viewed), creator identity checks (seesaawiki), agency rosters (minnano-av), and subtitle search (SubtitleCat). K-MIB, Babepedia, and each follow-update source have only one source by design.
