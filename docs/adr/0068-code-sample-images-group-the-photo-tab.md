<!-- translated-from: docs/zh-CN/adr/0068-code-sample-images-group-the-photo-tab.md sha256:baaceb060d70 -->

# ADR-0068: The actress page photo tab lays out official sample images by code

**English** · [简体中文](../zh-CN/adr/0068-code-sample-images-group-the-photo-tab.md)

- Status: Accepted
- Date: 2026-09-25
- Revised by: [ADR-0084](0084-followups-continue-in-place-until-the-stock-is-done.md) (point 3, "fetching runs as a follow-up")
- Revised by: [ADR-0168](0168-no-single-source-for-outside-works.md) (the source order for fetching on demand: for censored videos, r18.dev is asked after DMM)
- Basis: ADR-0040 "task follow-ups", ADR-0052 "land when evidence is sufficient"

## Context

The "Videos / Photos" switch on an actress profile page only counted local images. Most actresses have none at all, so the photo tab didn't appear.
Studios provide official sample images for every video (DMM's `jp-N`, MGS's `cap_e`), and the processing chain already brought back
the addresses when it asked DMM; they just weren't landed in the ledger. In the user's words: "these are all code preview images, I accept that; you can also see if there's a better source of large gravure photos".

The interaction reference is beeg's `?media=photos`: one set card per group, showing the set cover and image count, opening into a lightbox to page through. The registered evidence is
`beeg-profile-layout` (the image key appears only when there are `tg_photo_sets`); the exact layout of the set card was not obtained, so it isn't made up, and Peach's existing card is used.

## Decision

**1. The ledger stores addresses, not images.** The new table `code_sample_image(code, position, url, site, width, height,
source, fetched_at)` is keyed by normalized code plus sequence number (migration 0037). Addresses are determined by code and land directly:
`source` records `auto:sample-images@<task row id>`, only empty slots are filled, and codes that already have sample images are skipped as a whole group;
`scripts/revert_auto_landing.py --source auto:sample-images` withdraws whole batches by source or batch.
The address's host must belong to a fetching source registered in `scraping_access.SOURCES`; anything else is rejected.

**2. Source priority.** First read the local source snapshot `sources/library-metadata/<code>-<site>.json`, with zero network use;
if the snapshot doesn't have it, ask one site chosen by the code's category:

| Order | Source | Category covered | Field | Notes |
| --- | --- | --- | --- | --- |
| 1 | DMM / FANZA | Censored | `sample_images` | GraphQL gives 120×90 thumbnails; `<cid>jp-N.jpg` in the same directory is the 800×534 original, stored after rewriting |
| 2 | MGS video | Amateur | Product page `a.sample_image` | `cap_e_N` 840×472; the age confirmation only carries the public `adc=1` |
| 3 | Studio official site (amane bridge) | Censored | `screenshot_urls` | Snapshot only, no separate network access |

Images reposted by javdb, JavBus, AVBase, and FC2 archive sites don't count as an official criterion and don't land automatically. FC2 and uncensored categories have no verified
official sample surface, so they aren't asked.

**3. Fetching runs as a follow-up.** When the processing chain settles, `sample_followup.plan` checks once; if there are still codes that "have a cover, have no samples, and can be asked",
it declares one `code-samples:stock` follow-up, placed first among the round's follow-ups so it isn't cut off by the limit of 64. One follow-up asks about at most 30 videos
with 150 seconds of network time, going through `SourceTransport`'s cooldowns and budget, wrapped in an additional 2-second per-host interval. It isn't inserted into the per-row loop:
the loop skips rows where "code, fields, and cover are all present", and those are exactly the rows in the backlog that most need sample images.
When a site says it has none, that's recorded for 7 days; cooldowns and exhausted budgets aren't recorded, since that just means this run didn't get to it.

**4. Images are downloaded the first time they're viewed.** `/sample-thumb?code=&n=` and `/sample-image?code=&n=` only accept a code and sequence number;
the server looks up the address in the ledger. Without a cache, it downloads once using that site's connection method, stores it at `generated/sample-cache/<code>/<n>.jpg`,
and also makes a 640-wide `<n>.thumb.jpg`; if it can't be fetched, it returns 404 and records an `<n>.miss`, not trying again within a day.
DMM's image hosts are unreachable from some exits in mainland China, so the page never connects to the upstream directly.

**5. Interface.** In `/api/photos`, `sets` puts code sets first (`kind: code`, id `code:<code>`, the cover is the video cover,
the count is the number of sample images, and the title is the code plus the video title), followed by directory albums (`kind: dir`); `sample_total` counts sample images, and `total` counts only local images.
The photo tab appears when there are "local images or code sample images". Sample images are grouped into sections by video without an extra layer: one section per video, from newest to oldest release date,
with a header line reading "code title · source samples · release date · count", followed by that video's sample images; after the sections come local images (with a "Local images" section header when there are sample images).
The whole page shares one Swiper lightbox that pages continuously across sections, and page counts only count local images. `?media=photos&set=<id>` only accepts the integer id of a directory album;
an address with a code set id lands on the photo tab's full content.

**Revision (2026-09-27).** After comparing three previews, the user chose to lay out the stills as soon as the photo tab opens, rather than adding a layer of code set cards; they then pointed out that on a continuous wall
only the first image of each video carried the code and the rest gave no clue where they belonged, while labeling every image would be too noisy, so images are grouped into sections by video, labeled once per video.
Code sets in `sets` are still given per video, and the frontend uses them for sections, ordering, and counts.

## Verification of large gravure photo sources

Measured 2026-09-25, at most 3 requests per site with at least 3 seconds between them, going through `scraping_access`'s transport and cooldowns; sample SSIS-057.

| Source | Size | Hotlinkable | Category covered | Limits and conclusion |
| --- | --- | --- | --- | --- |
| DMM / FANZA `jp-N` | 800×534, about 83 KB | Yes, unsigned | Censored | The image host is unreachable from some exits in mainland China, so it goes through the server cache; the live GraphQL sample list was not obtained on this connection, and the address shape was verified with the local snapshot and test fixtures. Adopted |
| MGS `cap_e_N` | 840×472 | Yes | Amateur | Connection not obtained on the first request; obtained on retry. Adopted |
| avwikidb | Same as FANZA `jp-N` | Yes | Censored | The images are the same as FANZA's; the only addition is `sampleImageActors` (actress labels per image), plus several sample video addresses; for SSIS-057, 2160p returns 404 and the highest available is 576p. Sample images aren't integrated; the labels are left as a to-do |
| javdb | Same bytes as the DMM original | Not verified | Censored | Reposted, not an official criterion |
| JavBus | Links point directly to DMM `jp-N` | Yes | Censored | Reposted, not an official criterion |
| R18.dev | Not obtained | — | Censored | The detail JSON has no gallery field |
| FC2 product page | Not obtained | — | FC2 | The page has no sample image section |
| Gfriends | Cached images median 500×600, largest 5374×8057 | Yes (GitHub raw) | Per person | Avatars and profile photos, median 1 per person, not grouped by video, not photo sets. The `gfriends.py` index could be reused to make a set of "profile photos"; not done this time |

Conclusion: no photo source larger than official sample images and grouped by video was found; sample images are the best images available at this level.

## Consequences

- The photo tab now appears for most censored and amateur actresses, with the official sample images of every video under her name laid out on the wall.
- The ledger gains a table. The backlog no longer waits through dozens of runs at 30 videos per round: when a round makes progress without finishing, another follow-up continues in place, and items already in snapshots don't use network quota (ADR-0084).
- The cache grows on demand, about 80–150 KB per original image plus one thumbnail.
- Withdrawal only deletes ledger rows; images in the cache directory stay, and a code that no longer has sample images won't be requested again the next time it's viewed.
