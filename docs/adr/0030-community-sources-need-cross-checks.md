<!-- translated-from: docs/zh-CN/adr/0030-community-sources-need-cross-checks.md sha256:123bc5f18dd4 -->

# ADR-0030: When official channels come up empty, fill from AVBase and javdb; community sources skip review only when they corroborate each other

**English** · [简体中文](../zh-CN/adr/0030-community-sources-need-cross-checks.md)

- Status: Accepted
- Date: 2026-09-14
- Revised by: [ADR-0032](0032-single-origin-community-covers-and-javbus.md) (handling of covers with only one image source: use them anyway, and JavBus becomes the third community source)
- Revised by: [ADR-0034](0034-lone-community-source-fills-and-javdb-settles.md) (decision 1 on metadata is superseded: even a single community source fills empty fields, and when community sources disagree, javdb's value is used)

## Context

Collection for an existing library only asked r18.dev for metadata, and covers only came through official channels (DMM CDN, MGS, Prestige). Testing the standalone package reading a local JAV folder, the issue list was full of "check the collection sources and try again", and the user could find every one of them by searching on javdb.

- Codes r18.dev doesn't have (delisted videos, amateur labels) simply came up empty for metadata;
- When the official cover was narrower than 700px, or was DMM's "coming soon" placeholder (302 to `now_printing`, 590×800), `best_cover` reported "none of the candidates is a usable cover sleeve", which fell into the generic failure branch of the collection task, leaving only the message "check the collection sources";
- Official images for amateur labels are only around 300×300, so the threshold meant no cover at all.

Testing on 2026-09-14: AVBase's search page `/works?q=<code>` can be fetched directly, and its `__NEXT_DATA__` carries the work's product entries at each store; javdb's search and detail pages can also be fetched. Neither site's values are always right: on javdb, `ABW-358`'s release date is MGS's listing date, the title carries an MGS note, and the actress column mixes in male actors.

Decision: fill from javdb and AVBase; when official sources can't be reached, verify by comparing multiple sources; a small cover is better than no cover.

## Decision

**1. Metadata.** When r18.dev says it has nothing or errors, ask AVBase and then javdb in that order, and each site's values become candidates. When the candidate CSV's `source_profile` is `library`, `metadata_auto_apply_candidate` adds a gate for fields that only have community sources: at least two sources must give the same value to skip review; otherwise the field goes to manual review. The rules for r18.dev and local NFO are unchanged. Each of the two sites keeps a memory of "not found" (the `community` key) and isn't asked again within a week.

**2. Covers.** Official channels are tried first; a width ≥700px is used directly. When nothing can be fetched or only a small image is available, take the covers AVBase and javdb give and compare them by dHash (9×8, aspect ratio difference ≤4%, fingerprint difference ≤10 bits); an image is used only if it appears on two image sources (DMM, DUGA, MGS, and javdb each count as one; the official small image also counts as one), and when there are several, the one with the most pixels is taken. When none of the community sources match, fall back to the official small image (width ≥240px). `.scraping.json` records the image sources in `verified_by`.

**3. Polite access.** javdb requests are spaced 5 seconds apart per host; when javdb or AVBase returns 403, the whole source pauses (24 hours for javdb, 6 hours for AVBase), without switching exits or getting around verification pages.

**4. The issue list states the reason.** Unclassified failures also state the specific reason, for example "Cover not obtained: the official cover is only a thumbnail or placeholder; no second image source matches the community covers" or "External metadata not obtained: r18.dev: the source returned HTTP 503".

## Rationale

- When community sites copy official data, they bring in other stores' dates and notes; only when two independent copies agree is the chance of an error low enough to skip review.
- Covers are images, which are easier to compare than text: if the same image appears once on each of two image sources, it isn't a case of javdb attaching the wrong video.
- A small image at least lets the card show which video it is; when a larger, corroborated image is available, it's swapped in anyway.

## Rejected alternatives

- **Skipping review for values from javdb alone.** The user's 2026-09-04 permission for a single community source to fill empty fields applies to batch candidates from registered sources; in collection tasks, the videos javdb shows up for are exactly the ones no official source has, so their identity is weaker, and letting a single source through would write MGS listing dates as release dates.
- **Using community covers directly without comparison.** javdb occasionally attaches an image from a compilation or another work in the same series to a code, and without a second image source there's no way to catch it.
- **Only accepting covers of 700px and above.** Amateur labels simply have no large official images, so a whole batch would end up without covers.

## Consequences

- Collection makes 1–3 more requests for each video where official sources come up empty; the 5-second javdb spacing means each such video waits at least 10 seconds longer.
- For videos that only javdb has, all metadata goes to manual review; if the cover has no second image source, only the official small image or no cover can be used.
- The `/scraping` page gains two source connection settings, JavDB and AVBase.
