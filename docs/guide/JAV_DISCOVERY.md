<!-- translated-from: docs/zh-CN/guide/JAV_DISCOVERY.md sha256:e9b620697712 -->

# JAV discovery and Wanted

**English** · [简体中文](../zh-CN/guide/JAV_DISCOVERY.md)

This document is for people who use Peach. It covers the **Discover** and **Wanted** tabs in the JAV section: Discover recommends videos you might like based on your taste, and Wanted keeps track of videos you want to find and searches for resources on a schedule.

Not covered here: where taste data comes from (see [Taste](TASTE.md)), adding with one click on a site (see [Add JAV from browser](JAV_BROWSER.md)), how to configure indexers for resource search (see [Resource search configuration](RESOURCE_SEARCH.md)), and which sites metadata for each content type comes from (see [Supported sources](SOURCES.md)).

## Discover

Discover has two scopes:

| Scope | Which videos are listed | Opens |
| --- | --- | --- |
| Not in collection | Videos Peach knows about that aren't imported yet and haven't been ignored, regardless of release date | The release details page |
| In collection | JAV in your collection that you haven't watched, or watched only once without reaching halfway. Videos marked "Watched" or "Dislike" and removed videos are excluded | The video details page |

Videos not in your collection come from codes (release IDs) already found through new-release subscriptions, not from the entire release catalog. Each round ranks up to 4,000 videos and shows at most 100. This is a count limit, not a release date limit. Each code is shown as only one card.

### How recommendations are calculated

- **Evidence**: Play count and watch time, ratings, likes, and climax records are strong evidence. The number of videos in your collection is weaker, cumulative evidence. Browsing history and active follows are each weighted separately. Videos marked "Dislike" or removed don't provide positive evidence.
- **Dimensions**: Preference strength is calculated separately for performers, creators, content tags, labels, series, release era in five-year bands, and duration ranges. People are matched by canonical name or unique alias. Release era and duration are only small-weight references and don't restrict how old or new a video is.
- **Matching**: Each video is scored against your preferences using its own features, so your other preferences don't dilute its match score. Dimensions whose metadata hasn't been fetched yet add no points.
- **Diversity**: Similar videos are kept from clustering together when the set is chosen.
- If you have no taste records at all, no recommendation reasons are made up.

The recommendation tier is shown before the content tags:

| Recommendation score | Tier |
| --- | --- |
| 75 and above | Highly recommended |
| 50 and above | Recommended |
| 25 and above | Worth a look |
| Everything else | Discover |
| Not enough metadata to calculate | Metadata not found |

The recommendation score is the preference relevance multiplied by 100. It isn't the "probability you'll like it", and it isn't scaled to the list. Hover over the tier or focus it with the keyboard to see the recommendation score, the source rating, and the evidence for each dimension.

You can sort by taste, release date, source rating, duration, and code, each ascending or descending. Sorting by taste uses the same recommendation score. When you sort by another field, videos missing that value go last.

### How video metadata is filled in

Discover reads metadata in the background for the current set of up to 100 videos. Tags update as it progresses, so you don't need to open each video's details.

- The refresh icon in the filter bar reads metadata again. While it is reading, the same spot lets you stop it, and progress is shown below the filter bar. When it finishes, the next batch doesn't start automatically. After stopping or a failure, you need to start reading again manually.
- JavDB is asked first. If JavDB doesn't answer, censored videos fall back to DMM and r18.dev. Metadata from the fallback has no rating, so JavDB is queued again a day later. Uncensored, FC2, and amateur videos have no fallback.
- Background requests run one at a time, with limits on the number of requests and on time. If a source returns 403 or 429, requests stop and the source cools down.
- Metadata is stored in a local cache and remains available after the service restarts. The cache stores only catalog fields. It doesn't store signed playback URLs, resource links, or viewing behavior, and it isn't written to the collection database.

How each kind of external content is stored:

| External content | How it is stored |
| --- | --- |
| Video metadata (title, release date, and cover all present) | Fetched on or after the release date: stored permanently and used as local metadata. Fetched before release: kept until the release date, then fetched once more from that day |
| Videos with incomplete metadata, comments, magnet links, and resources | Updated daily on demand during the release period. Fetched once more and stored permanently one full calendar month after release. Updated daily if the release date is unknown |
| Images and video previews | Stored in the media cache, separately from metadata. Expired playback URLs don't affect content already cached |
| Prestige official trailers | Public MP4 read by the official product ID. Stored permanently once fetched and a full month has passed since release; checked again daily if not yet available |
| Tag classification, person identities, Wanted status, watch history | Always shown from the current local state, never frozen by a source's permanent snapshot |
| Manual re-query | Reads the source as usual, still following the source's rate limits and failure cooldowns |

If a refresh fails, the last successful content and its time are kept. Partial or malformed results are never stored permanently.

### View video details

- Details for videos not in your collection show actresses, performers whose gender isn't confirmed, labels, and series. A label that already has a profile opens its profile page.
- Content tags are classified by the Peach vocabulary. For the rules, see [Manage tags](TAG_MANAGEMENT.md#how-source-tags-are-classified).
- **View on site** opens the source page in a new tab. Click the titles of comments and resources to expand them. You can refresh the comments section manually; it shows as many comments as the source returns.
- When a video is selected, the Left and Right Arrow keys rewind and fast-forward according to the playback settings. When an image is selected, the arrow keys page through images.
- After you close the details, the scope, search, tags, sort, cards, and scroll position are all kept.

## Wanted

The Wanted list keeps track of videos you want to find but haven't imported yet. You can add to it by entering a code manually, by clicking **Want** in the details, or automatically when adding from the browser finds no resources (see [Add JAV from browser](JAV_BROWSER.md#no-resource-found-and-automatic-magnet-switching)).

The list is divided into stages such as **Searching**, **Unreleased**, and **On hold**, and videos are marked **Imported** automatically once imported. In Searching, you can filter by **All**, **Has magnet link**, and **No magnet link**. Filters only look at saved results and don't trigger a search.

### Scheduled resource search

Videos in Searching that have a code are searched for resources in the background on a schedule. Progress appears in Tasks as **Wanted resource search**:

- New videos released within 90 days are searched once a day. Older videos are searched once a week by default. If the last search failed because of a source error, it is tried again after 6 hours.
- Each round searches up to 48 videos and shares the same queries, request intervals, and cache as the list cards.
- A magnet link that matches the code and isn't a trailer counts as found and is listed in the card's resource area. You still add the download yourself on the card. If nothing is found or the search fails, the card notes the date.
- By default, an older video moves to **On hold** after 3 consecutive searches with no resources; you can search again from the list. You can adjust the search interval for older videos and the number of attempts before giving up (or choose **Never** to keep searching) in **Settings → Feeds → Wants search**. New videos stay in Searching even if nothing is found.
- If a source fails for 3 videos in a row or asks to try again later, the round stops, and the next search waits at least 1 hour.
- For a Wanted entry added because adding from the browser found nothing, that search counts as one search attempt, and the scheduled interval starts from then.

### Where resources come from

The resource area in the Wanted list and in details for videos not in your collection uses the same query: it searches four magnet sources directly, manko.fun, JavDB, sukebei, and JavBus, plus magnet links, ED2K links, and web links from the magnet section of the JavDB video page and its first 4 pages of comments. Results are sorted by quality and version, and each resource is listed only once.

- During scheduled searches, if manko.fun already has a 1080p or 2160p resource, JavDB isn't asked; sukebei and JavBus are still searched. Manual searches aren't affected.
- If **Preferred download editions** is set in **Settings → Downloads → Cloud download**, resources are shown in that order (see [Resource search configuration](RESOURCE_SEARCH.md#set-preferred-download-versions)).
- Long resource titles are truncated to one line; hover to see the full name. If the source didn't provide a size, **Unknown size** is shown. Copy and download use the original link.
- If reading comments fails, the magnet section results are kept, and a message says which part wasn't fetched. **Refresh** refreshes both the magnet links and the comments.

Found resources are cached locally: for 7 days for videos released less than three months ago, and for 1 year for older ones, for up to 128 videos. The expiry keeps counting after the service restarts. The source is contacted again only when the cache expires or you click **Refresh**. If a query fails, the last successful resources are kept. The cache isn't written to the collection database.
