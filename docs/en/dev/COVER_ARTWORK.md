<!-- translated-from: docs/dev/COVER_ARTWORK.md sha256:11b12a36d14d -->

# Cover framing and official covers

This document is for contributors who change cover-related code. It covers which sources covers are picked from, how an installed cover is classified and its front cover cut point decided, how pages display covers from the framing result, and how images are chosen for the genre round marks on the follow page. For the workflow to fetch, re-probe, and compare cover sources, see the [JAV cover skill](../../../.claude/skills/peach-jav-cover-workflow/SKILL.md). For "why there's no cover" as users see it, see [Supported sources](../guide/SOURCES.md).

The criteria, thresholds, and algorithm versions are defined by the source constants in `peach.jav_poster_crop`, `peach.spine_label`, `peach.body_parts`, and `peach.face_detect`; this document doesn't repeat the values. Representative samples for each rule are in the comments of these modules and their tests.

In this document, a "sidecar" is a JSON record saved next to an image (face coordinates, front cover box, source evidence). For "ledger", see the [Glossary](GLOSSARY.md).

## Outputs and entry points

| Output | Produced by | Consumption and protection |
| --- | --- | --- |
| Face coordinates | `scripts/detect_cover_faces.py` | Keeps normalized `cx`, `cy` and the image dimensions; the crop axis is decided by the container's aspect ratio, centered when there's no face |
| Front cover sidecar | `scripts/poster_crop_boxes.py`, `peach.jav_poster_crop` | Saves original image coordinates and the algorithm version, keeping the original image intact; manual boxes aren't overwritten by automatic recalculation |
| Portrait front cover | `cover_artwork.install_cover`, `scripts/judge_cover_portraits.py` | The verdict of comparing the DMM portrait image with the landscape image is recorded in `portrait` of the front cover sidecar. A standalone poster no shorter than the landscape image is installed to `covers/front/`, the sidecar records the `front` dimensions, and `/cover?front=1` serves the card's large image slot |
| Page framing | `frontend/src/card-art/framing.ts`, `frontend/src/jav-artwork.ts` | Reuses sidecars and the shared layout; the detection algorithm isn't copied into the page |

Rules:

- By default, only outputs that are missing, have an outdated version, have mismatched dimensions, or weren't computed under the current cut point rules (`CROP_RULES`) are recomputed. `--redo` explicitly means recompute everything.
- The face cache carries a version number and validates the source image dimensions, and `detect_cover_faces.py` recomputes stale records automatically. For image-by-image checks, `scripts/audit_cover_artwork.py --refresh-faces` first recomputes the main face of the whole image before judging the layout.
- When the algorithm changes, bump the version number and update producers and consumers together, and verify that old sidecars can be read and recomputed. When a running service needs to switch over, use the project's entry point.
- Covers and sidecars can both be rebuilt. Fetching images, framing, and auditing never write to the ledger.

## Where covers come from

The collection, new releases outside the library, and manual re-probes share `jav_cover_fetch.best_cover` and `cover_artwork.metadata_snapshots`, and `cover_artwork.install_cover` atomically installs the local cover, front cover box, face coordinates, and source evidence.

- **Official candidates are compared by size together**: official candidates from studio websites, publishers, R18, and DMM all take part. Official covers and product images are ranked by pixel area, with product images preferred at equal size and preview stills ranked last. The image's role must not let a low-resolution product image override a larger official cover.
- **Exclusive catalogs are asked first**: for MGS exclusive releases, the MGS in-house product catalog is checked first. For Prestige codes, `metadata_routes.maker_sites` collects images from the group's official websites and MGS. The general catalog is checked only when the exclusive catalog gives no candidate, so failures of unrelated catalogs don't use up the whole budget.
- **The DMM catalog isn't replaced by other evidence**: censored works without a snapshot are queried through `DmmSource` GraphQL with an identity check, and a successful snapshot directly expands into DMM image candidates. r18.dev and DMM use the same catalog evidence. Snapshots that have only label images still need a DMM catalog query; neither CDN addresses built from label numbers nor r18.dev's missing records can replace the DMM query.
- **FC2, uncensored, and amateur**: when only one official channel or none remains, the publisher and archive site images from `LibraryMetadataProvider._official_candidates` are added. FC2 source snapshots get the original image stored by the publisher through `storage_original`, excluding community image hosts. When official sources still come up empty, `community_catalog.verified_cover` takes the image on which two image origins among the community sources agree ([ADR-0168](../../adr/0168-no-single-source-for-outside-works.md)).
- **JavDB images serve only as review evidence**: they don't enter installation, the cover index, detail covers, or the fallback when an image is missing ([ADR-0107](../../adr/0107-cover-quality-and-javdb-evidence.md)). `scripts/quarantine_javdb_covers.py` moves historical images with source evidence, and their sidecars, into a recoverable archive.
- **HD re-probe**: a network cover with a long side under 1600 px is considered upgradable. Community reposts from JavDB and JavBus can always be replaced by an official cover, and official images of the same kind are upgraded by pixel area. FC2 covers and covers without a source record are judged only by a lower minimum size. A cover the user swapped in through **Edit details** always counts as final, and the background never looks for a better one ([ADR-0165](../../adr/0165-item-edits-are-user-owned.md)). `scripts/audit_cover_artwork.py` checks dimensions, source, edition, and framing box image by image and outputs a CSV. `scripts/upgrade_audited_covers.py` re-probes code by code from existing official snapshots; `--live` looks things up online through the same official source chain, saving original image backups and progress checkpoints.

Failure handling:

- Connection and timeout exceptions from official catalogs are isolated as HTTPX `TransportError`, with no extra retry layer. When a catalog doesn't answer, the other candidates are still compared. When there's no usable image, a retryable state is kept; only when every source has given a definite answer is it recorded as no image. Exhausted action budgets and program errors are raised to the caller as usual.
- The general catalog's "no image" memory is versioned by `upgrade_rules.OFFICIAL_COVER_CATALOG_MISSES`. Non-FC2 records with a mismatched version are re-verified at the next query; FC2 product image records, per-site no-image memories, valid images, and metadata snapshots are kept.
- Bulk cover CSVs use `outcome` to distinguish `not_found` from `unavailable`, and `catalog_rules` records the version of the no-image rule. Resumed runs skip only no-image records confirmed by the current rule; `unavailable` can always be re-probed.
- When no qualifying source is obtained, the not obtained state is shown; a low-quality image isn't used to fill the gap.

Covers for new releases outside the library are handled separately by the new release cover fetch batch (`feed-cover`): it only fetches images and doesn't write to the ledger. Codes queued or running aren't put in the next batch, retries rotate by earliest attempt time, and per-code results are saved in `feed-cover-attempts/`.

## Classify first, then frame

Next to DMM's landscape image `pl.jpg` is the portrait image `ps.jpg`, which is the front cover on the FANZA page, always cut from the right edge at a fixed proportion of the height. When a DMM cover is installed, the portrait image is fetched along with it and template-matched within the landscape image to decide first which class this cover belongs to:

| Class | How to recognize it | How to frame it |
| --- | --- | --- |
| Jacket | The portrait image matches the right edge of the landscape image pixel by pixel | Look for the fold within one spine width to the right of DMM's left edge; if none is found, follow DMM's cut (`match`) |
| Standalone poster | The portrait image doesn't match: separately drawn portrait images for VR, distribution-only compilations, SOD two-column layouts, and so on | Show the landscape image whole (`layout: still`); when the portrait image is no shorter than the landscape image, install it as the portrait front cover for the card's large image slot |
| Whole photo | The portrait image is the landscape image at the same proportions (amateur releases) | Show the landscape image whole |
| No portrait image | Non-DMM source or not obtainable | Use the fold criteria below |

After classification, the cut point is decided in the following order; if an earlier rule holds, later ones aren't consulted:

1. **Spine code** (`peach.spine_label`): read the code in a vertical band near the standard front cover position. Where it's recognized is on the spine, and the spine's right edge is the first full-height edge to its right. Geometry can't tell the spine apart from vertical title bars and glitter frames inside the front cover that look like spines, but the code printed on the spine can. The code box that was recognized and set the cut point is recorded in the sidecar's `spine`. Within the tolerance to the left of the box's right edge, only obvious edges are accepted (`LABEL_SLACK_COVERAGE`), because the right edge of a photo inside the spine often falls there. When the spine's right edge can't be measured (spine and front cover in the same color), the fold criteria are used if they agree with the cut point inferred from samples with the same prefix; otherwise it falls back to the standard position, records `spine_edge: false`, and isn't used to learn templates.
2. **Same-template jackets** (`learn_templates`): if at least two jackets with the same code prefix and aspect ratio have had their cut point set by the spine code and agree with each other, cut by their front cover aspect ratio. When text on a small image can't be read, the spine width learned from large images of the same label still applies.
3. **Existing criteria**: DMM's cut from the table above, or the fold criteria below.

After the cut point is set, check once more: if no spine code was recognized but at least two large horizontal text runs span the cut line (`spine_label.count_across`), there's no spine there, and the image is shown whole. This stops full-frame promo images with standard jacket proportions, which geometry and proportions can't stop but titles and taglines can. Vertical text boxes don't count: vertical text on the spine often joins with a vertical title on the front cover into one box.

More rules:

- Text recognition reuses the PP-OCRv3 detection model used for face watermarks, plus the CRNN English recognition model from the same opencv_zoo source, both running on OpenCV's built-in dnn. Like the face models, the models ship with the installer and the Docker image (`tools/face-models`, `scripts/fetch_face_models.py`). When a source run has no bundled models, cover installation doesn't download them itself; repairs and scripts fetch them before they start. Without the models, the spine code step is skipped.
- Full-frame images such as VR aren't cut as jackets even when they match the portrait image. VR markers, digital release collages (such as IENEE, IENFE, SDHS), and large covers whose trusted main face crosses the DVD front cover's prior boundary stay full-frame, passed to the card through `cover_frame.layout=still`.
- Blu-ray source titles, explicit edition tags, and image proportions together decide a narrower front cover ratio. The title is kept with the front cover box, and recomputing faces and front cover boxes reads the same edition.
- Distribution landscape images from SOD-family labels are separately drawn two-column promo images, so DMM's DVD jacket is preferred across the board; the distribution image is used only when the jacket is clearly smaller (blurrier) (`jav_cover_fetch.PACKAGE_PREFERENCE`). The matching threshold is in `peach.jav_poster_crop.portrait_match`.
- Manual boxes take precedence over the portrait front cover.
- For installed covers, use `judge_cover_portraits.py` to judge them retroactively and replace jackets by the same rule. By default it only picks covers with nonstandard proportions, no fold found, or judged full-frame. Try it first on the copy that `--covers` points to.

## Fold criteria

Sobel column gradients look for a fold that can cut out a reasonable front cover shape, rather than choosing the strongest edge at a fixed percentage of the full width. Windows, prominence, and shape thresholds come from the source constants.

- When a thick spine has competing peaks, choose by front cover shape, not by which is stronger.
- The peak and the end of a gradient slope are handled separately. When the cut point isn't full height, check for a full-height seam to the right, so the edge of spine text isn't taken as the fold. Spine recognition on soft JPEG edges combines prominence, the busy-left, quiet-right direction, and the front cover side baseline.
- When there's no full-height seam, combine isolated spikes, left and right texture direction, and local baselines, so front cover content isn't cut off.
- Crop the middle only when seams on both sides and texture together prove a centered front cover. Digital release collages, explicitly full-frame images, and inputs that don't meet the conditions keep the current layout decision.
- Wide jackets are judged by source, edition, and image proportions together, not just by a shape close to 16:9.
- When no fold is found, only standard DVD jacket proportions are cut by the front cover prior; other proportions are mostly full-frame images without a spine and are shown whole. With nonstandard proportions, a fold found must also be full height (`RATIO_FOLD_COVERAGE`): in 4:3 and SOD-proportion full-frame promo images, figure outlines and large text are also taken as folds. 4:3 and √2:1 canvases without a trustworthy spine, and large covers where a main face on the left clearly dominates, are framed full-frame.

## The subject of full-frame large covers

When front cover framing is judged full-frame, faces are searched for in the whole image, not only the right-hand front cover (`cover_artwork.needs_whole_face`).

- When the face is small, a body part larger than the main face is recorded as `subject` in the face sidecar, and the card frames horizontally by it (`peach.body_parts`, NudeNet part detection). Covers that feature body parts therefore get their subject framed, not a small face in a corner.
- `face` itself doesn't change; avatar changes still crop by the face.
- Human segmentation labels almost the whole image as a person on collages, so it isn't used.
- The part model ships with the installer, like the spine recognition models.

## How pages display covers

The box expresses only the front cover itself. The page container is responsible for the final proportions and placement; the backend doesn't pre-crop to the page's shape.

- Traditional front covers are shown whole and centered, and the proportional margins use a blurred fill from a derived size of the same image. New releases and video stream cards use the same framing rules.
- Full-frame large covers use the card's solid background: portrait cards fill by the main face (or `subject`), and landscape cards fit the whole image in the container; neither uses blurred edges. When switching images, leftover background properties are cleared.
- Manual boxes and explicitly full-frame layouts keep the user's framing.
- The JAV default cover (official cover / preview image) and the default video size (large / small) are saved separately in localStorage. `frontend/src/jav-artwork.ts` handles work identity, preference restoration, and missing image fallback, and Home, Up next, person works, detail recommendations, Mix stills and image flipping, and the play queue all share this cover selection. Small images show the whole jacket, and the portrait front cover fits whole in large image cards. New release covers are shown only after framing completes, and cached images are reframed when inserted.
- Image size tiers: card covers start from `/cover?thumb=2` or `thumb=1` according to screen pixel density, and `framing.upgradeCover` measures the display size and then steps up tier by tier to the original. Both thumbnail tiers are generated on demand. Person images default to `/entity-image?thumb=1`; only the large image slot on the profile page takes the original.
- Person avatars in details use `card-art.entityFaceImg` and `avatarFrame`, with the image placed directly in the sized `[data-id-face]` round frame. Framing reads the geometry of the image's parent box, and a `display:contents` wrapper has no size, so it can't serve as the parent box.

## Repairing installed covers

After an existing user upgrades, existing covers are repaired automatically by the **Layout of installed covers** item in **Repairs and migrations** (`peach.cover_repair`, which shares the same logic with the three framing scripts). It only changes values the program computed, so it's handled as an automatic repair: a few minutes after the service starts it estimates the work, and if anything is pending it processes it in the background, cover by cover at the task center's speed level, resuming at the next start if it stopped midway.

- Code covers that may have been misjudged get their portrait image judged retroactively, and distribution promo images are replaced by a DVD jacket of similar size. Covers without a source record look up DMM by code.
- Sidecars that don't record the current `CROP_RULES` get their cut point recomputed.
- Covers whose framing was judged full-frame get their main face and main body part searched again in the whole image.

Manual boxes and covers the user swapped aren't touched, and before any change the whole group is backed up to the upgrade repair directory. Covers that DMM was checked for but that have no portrait image (amateur releases) have their image dimensions recorded and are no longer counted as pending. For the repair rules, see [ADR-0126](../../adr/0126-upgrade-effective-repairs.md).

## Genre round marks on the follow page

The 28 px round marks on the follow page's genre rows choose images through `/work-icon?work=`, implemented in `peach.routes_media`, `peach.follow_assets`, and `frontend/src/card-art/face-frame.ts`.

Choosing the image:

- The server first ranks a few candidates from this library by "tagged `3d`, high score", fetches the site's high-resolution image to detect faces, and takes the first one whose face is large enough. In a thumbnail a face is only a dozen or so pixels, too small to detect.
- "Face large enough" must pass two lines at once (`_usable_face`): the face box's share of the image's long side (`_WORK_ICON_FACE_SHARE`) ensures what lands in the circle is really a face, so small boxes from distant false detections fail; the face box's pixel size (`FACE_PX_IN_STORE`) ensures zooming needs no upsampling. A candidate that passes only one line moves on to the next.
- When nothing in this library is good enough, the site is asked for its hottest few images by `sort:score` and these are appended (`web_follow.work_icon_search_urls`). It first asks only for images tagged `3d`, and if that tag has none at all, asks without a form restriction. The tag spelling is the original wording used most often in existing rule34xxx source entries; the normalized genre name may not be searchable on the site.
- Going online is lazy: if a face can be picked from this library, the site isn't visited. Missing credentials, site errors, or an unreachable network all count as no candidates; the round mark falls back to initials and doesn't return 500.
- When nothing qualifies, it's handled as "no head": use the first image that can be fetched, write no face record, and the page shows the whole image with the stylesheet's default framing. Genres like this mostly can't provide a frontal face, and a full-body image at least lets you recognize which work it is.

Storing and framing:

- After the image host is verified, `trim_letterbox` first trims the black bars built into the source image, then faces are detected, so coordinates fall in this image's own coordinate system. A row counts as a black bar only when both its average brightness and its brightest pixel are low. If less than 40% would remain after trimming, it's treated as a misdetection and not trimmed.
- The stored edge length is computed per image as "how many pixels the page needs when fully zoomed" (`follow_assets.icon_side`): the smaller the face is in the image, the larger it's stored, with a floor of `ICON_SIDE` and a ceiling of `MAX_ICON_SIDE`. Images are stored locally, and the page can't pass in an address.
- Framing is written to `.face.json` next to the image, returned to the page with the facet row, turned into `object-position` through the avatar's `facePos`, and then zoomed by the face box in `face-frame.ts`.
- On a small circle, proportion alone can only give a face of a few pixels, so the pixel floor `MIN_FACE_PX` takes over; on a 48 px author avatar, the proportion gives a larger value, so proportion still applies. When the face center is near the image edge, placing it at the frame center would show blank space, so it's clamped back to the edge; "centering" therefore also counts as a reason to zoom (`centred`), and `FACE_CEILING` caps it. Images with no detected face use the default position from the stylesheet.

## Verification

When verifying the algorithm and frontend display, check the face axis, image dimensions, version, front cover boundary, and actual container cropping together. Behavioral regressions are defined by `tests/test_jav_poster_crop.py`, `tests/test_spine_label.py`, `tests/test_body_parts.py`, `tests/test_cover_repair.py`, and the frontend card framing cases; coordinate arithmetic can't replace actual pixel evidence in the browser.
