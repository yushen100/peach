<!-- translated-from: docs/zh-CN/adr/0167-less-reliance-on-javdb.md sha256:7eb5ff0677bf -->

# ADR-0167: Less reliance on JavDB: bypass it when there's an alternative, and keep fetched video metadata as local data

**English** · [简体中文](../zh-CN/adr/0167-less-reliance-on-javdb.md)

- Status: Accepted
- Date: 2026-11-16
- Revises: [ADR-0144](0144-javdb-scraping-uses-the-anonymous-api.md) (the snapshot retention period "videos released for more than a month are no longer fetched again": snapshots completed after release are fixed, and those completed before release are kept until the release date)
- Relations: Keeps the anonymous background page fetches and account suspension recognition of [ADR-0166](0166-javdb-background-reads-are-anonymous.md)

## Context

After ADR-0166, background page fetches no longer carry the account, but JavDB is still the shared upstream for subscriptions, scheduled Wanted lookups, magnet link lookups, and new release metadata, so the total number of page fetches hasn't dropped. What only JavDB has is the comment section and metadata for amateur and uncensored videos. For censored videos, filmographies, metadata, and magnet links all have other sources: DMM for actress filmographies, and manko, sukebei, and JavBus for magnet links. Video snapshots used to become fixed only a month after release, and new releases were fetched again every day before that; the new release metadata sidecar stored at most 2048 entries, dropped the oldest beyond that, and dropped entries were fetched again next time.

The user asked not to disable JavDB, but to bypass it when there's an alternative, and to treat metadata fetched for new releases directly as local data that doesn't expire by number of days.

## Decision

**1. Subscriptions: for actresses the DMM filmography can answer for, skip her censored JavDB page.** When the same entity has an enabled DMM actress subscription whose most recent fetch succeeded, her JavDB actress subscription doesn't enter the due queue; JavDB pages marked uncensored are still fetched. The subscription itself isn't disabled, and if the DMM one fails, it goes back to being fetched as usual.

**2. Scheduled Wanted lookups: skip JavDB when manko already has 1080p or higher.** Scheduled lookups use fast mode. If manko returns 1080p/2160p first, JavDB isn't asked, while sukebei and JavBus are still checked. Manual resource lookups aren't affected.

**3. Add JavBus for magnet links.** Read `gid`/`img`/`uc` from the video page, then fetch the site's magnet link table; if the code on the page doesn't match, treat the site as not having it. The "字幕" (subtitles) label records Chinese subtitles; "高清" (HD) doesn't mean 1080p and is only kept as an attribute. When sources are merged, duplicates are removed by infohash.

**4. Video metadata is fixed once fetched.** Public snapshots have three kinds of retention:

| Snapshot | Retention |
| --- | --- |
| Video id recognized from the code | Fixed once fetched |
| Video metadata with complete title, release date, and cover, fetched on or after the release date | Fixed, treated as local data |
| Same as above, fetched before release | Kept until the release date, then fetched once more from that day |
| Incomplete metadata, magnet links, comments, images | Expire by the release date rules as before |

When magnet links are refreshed, only magnet links and comments are fetched again, and video metadata is reused according to the table above. The new release metadata sidecar decides by the same table, no longer limits the number of entries, and only drops the oldest records when the file exceeds 64 MB.

## Rationale

- Bypassing rather than disabling: when an alternative source fails, JavDB can still step in, and the user doesn't need to switch manually.
- Video metadata barely changes after release; before release, actresses are often missing and covers change, so fetching once more on the release date is enough.
- Magnet links and comments keep growing, and fixing them would miss new resources.

## Consequences

- Metadata JavDB changes only after release (a changed title, added actresses) isn't updated automatically; clicking refresh in outside-library details still fetches it again.
- Existing snapshots have no fixed marker; after they next expire and are fetched again, they're fixed under the new rules.
- Videos missing from an actress's DMM filmography (for example compilations listed only on JavDB) are no longer filled in from the JavDB subscription.
