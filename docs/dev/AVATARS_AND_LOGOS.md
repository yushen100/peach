<!-- translated-from: docs/zh-CN/dev/AVATARS_AND_LOGOS.md sha256:9f4fe1083983 -->

# Avatars and logos

**English** · [简体中文](../zh-CN/dev/AVATARS_AND_LOGOS.md)

This document is for contributors who change the code for person avatars, label logos, and the small round marks next to external links. It covers where avatars come from, how to choose them, and how to remove watermarks; the order in which label logos are fetched and how they're made into square images; what the status values on review files mean; and how pages decide whether an image exists. For person identity and name chains, see [Names, identity, and codes](IDENTITY.md). For how to run the one-off scripts that fill in images and logos in bulk, see [Maintainer harvest scripts](../maintain/HARVESTS.md). For terms, see the [Glossary](GLOSSARY.md).

## Avatars

### Sourcing direction and size requirements

- Avatars come from carefully curated galleries. Logos go the other way and trust only the brand itself: the official website and the label's own social accounts are the authoritative sources.
- Candidates are judged by measured pixels; a URL without measured dimensions isn't a candidate. Automatic installation requires a long side ≥ 500 and a short side ≥ 300 (`avatar_provider.MIN_LONG_SIDE`, `MIN_SHORT_SIDE`): applying a square image's short-side requirement to portrait-oriented photos would reject the best sources. The bulk fill-in script and the avatar fill-in follow-up task use the same threshold.
- "Long side ≥ 500" is a source requirement, not a display requirement. It blocks thumbnail-grade sources. Using it as a display requirement would shut out a square image whose face is two hundred pixels wide, while a cover crop whose face is only a few dozen pixels wide keeps its place. Whether an avatar is legible on the page depends on face width; see "Choosing an image" below.
- Usable sources: r18.dev, av-wiki.net, and Gfriends. Sites blocked by Cloudflare are always abandoned; bot detection is never bypassed. javdb's round avatars are only 250×250 and don't meet the size requirement for automatic installation.
- Gfriends is used as an external source only through `Filetree.json` and individual raw media files. The gallery isn't cloned, and images aren't put into Git. Directory prefixes indicate source priority, not sharpness. When a fresh index can't be fetched, the old cache is used with a warning, and "not indexed" results from that round are recorded as errors rather than empty results; otherwise resumed runs would turn one network failure into a permanent answer.
- When the avatar dialog opens, the server process checks the index cache and, if it's missing or stale, fetches a copy in the background (`avatar_picker.IndexRefresher`), going online through the unified fetching exit and Peach's proxy settings. This time, candidates are still listed from the old cache. The index isn't shipped with the installer: upstream updates daily, and bundling a snapshot would keep anyone indexed after the snapshot unfindable.
- Whole work covers aren't installed as avatars: a single-performer work link doesn't prove who is in the picture. When the gallery can't give a unique portrait, the avatar fill-in follow-up task crops a square around the face from a single-performer work's cover, with the source marked as unverified identity. When the gallery has several images under the same name, faces are matched first; for the mutual corroboration and small-image evidence rules, see [ADR-0056](../adr/0056-gallery-avatars-are-matched-by-cover-faces.md), [ADR-0057](../adr/0057-gallery-pictures-corroborate-each-other.md), [ADR-0062](../adr/0062-gallery-pictures-vouch-for-each-other-without-a-cover.md), [ADR-0066](../adr/0066-small-gallery-pictures-vouch-and-stand-in.md), [ADR-0070](../adr/0070-small-faces-are-enlarged-before-matching.md), and [ADR-0104](../adr/0104-independent-gallery-avatar-evidence.md). A clear small profile image takes priority over a cover crop ([ADR-0102](../adr/0102-profile-avatar-priority.md)).

### Gaps and changing sources

- Galleries store images by name, and people with the same name are different people. A batch of images matched by a single name is a batch of people, and picking one automatically amounts to attaching someone else's face at random. So "exactly one image found across the whole name chain" is the only condition safe for automatic installation, and even then someone should take a look on the profile page afterward.
- A "gap" means there's no `performer-<id>.img` on disk, so one bad image permanently blocks better sources. A gap audit can't answer "is the current image good enough". Changing sources needs a separate census round: identify cover crops from the source records, identify images with no detectable face, too small a face, or too small a source image from the framing records, then ask the gallery once more for each.

### Choosing an image: by face width, not canvas

Avatars end up in a round frame of 64–160 px. Whether you can tell who it is depends on how many pixels the face has, not on how large the whole image is.

- Ranking uses `harvest_social_avatars.rank_key`. Face width is measured by `peach.face_detect` (YuNet) and written to the `face_width` column of the candidate CSV for reviewers. A full-body photo has a large canvas but a face of only a few dozen pixels, and faces in group photos can be far smaller than in solo photos.
- No detected face records 0 and ranks after every candidate with a measurable face. Images with no detected face are never installed, official images included. When a whole batch is 0 (model missing, all profile views), ranking falls back to canvas size and the run statistics say so.
- The image is replaced only when the winner's face is wider. Several pipelines share the avatar directory, and `--force` lets existing avatars compete too, so before writing to disk, the image already on disk is measured with the same ruler; if the face isn't larger, it isn't overwritten.
- Replacing an image must replace the framing record (`.face.json`). The image, `.ct`, `.provenance.json`, and `.face.json` are replaced together; if a new framing record can't be produced, delete the old one. If the previous image's face box stays, the page will use it to frame the new image and zoom into an empty spot.
- The manual avatar change entry points and flows (gallery, local file, https address, video frame, cover by code) all put candidates into the candidate cache by content hash, and the page only passes back references the server listed. Video frames and covers are cropped into new bytes; the original images aren't touched.

### Removing watermarks

When a fetched avatar carries someone else's watermark, it must be removed from the bytes, not hidden by framing: exports, framing rule changes, or anything that uses the whole image would bring it back out. For the steps, see the `scrub_avatar_watermarks.py` section in [Maintainer harvest scripts](../maintain/HARVESTS.md). The rules:

- The detector can't catch semi-transparent watermarks over skin, so detections are only candidates; adding boxes manually is the proper way. Manual boxes aren't constrained by score, size, or position priors.
- If cropping works, don't inpaint: cropping doesn't fake a single pixel, while inpainting often erases only half. The crop line must not cut into the face box plus margin, must not leave less than 70% of the image area, and each edge is judged independently.
- If more than 4 text regions are detected in one image, leave the whole image alone: it's a work cover installed as an avatar, and what it needs is a different source.
- Archive the original image together with its three companion files, so the irreversible step can be undone. For the detection model's origin and license, see [Dependency policy](DEPENDENCY_POLICY.md).

### What each site provides

| Source | What it provides | Limits |
| --- | --- | --- |
| DMM actress list page | A list with the site's actress id and former stage names; actress images can be fetched without a Referer | Images are only 125×125 or 100×100, below the size requirement. Exception: on a new import, when r18.dev's person object gives the DMM id directly, an entity missing an avatar can first get this official thumbnail, to be upgraded later from the avatar change page |
| javdatabase | Original Japanese name plus romanizations of former stage names | One page per stage name, and slugs don't map one-to-one to people. The entry must be a code in the library (code → work page → the person page the page links to → name), and it's accepted only when at least one name on the person page is already in this person's name chain. It can't be used for label names |
| minnano-av, avbase, avwikidb | Profiles and site ids | Avatars on these sites are 125×125-class thumbnails and aren't used as avatars |
| Gfriends | A curated portrait gallery | Stores images by name; same name, different people |

## Label logos

### Source order

Source order picks by resolution rather than a fixed ranking by formality (`studio_icons.icon_row`):

1. Icon declared by the official website → `<img>` in the home page header → social media avatar a person specified → avatar of the X account linked on the page.
2. Stop once the short side reaches 360 physical pixels (`GOOD_ENOUGH_SHORT_EDGE`): a company cell is at most 180 CSS px wide, there's no visible difference past 360 physical pixels on a 2x screen, and each extra source asked is one more knock on someone else's door.
3. If no source reaches the line, ask all remaining sources and take the one with the largest short side; but it must be 1.5 times larger (`BETTER_BY`) to replace one ranked earlier.
4. Size doesn't beat shape: the replacement also can't be more than 1.1 times wider in aspect (`ASPECT_SLACK`) than the one it replaces. A horizontal image of icon plus wordmark leaves only unrecognizable letters in the 28 px small slot. That full logo is kept for the large slot, and the largest one fetched in this run is picked separately.

Other rules:

- The small slot and the large slot each get a file (`<safe>.icon.img`, `<safe>.logo.img`), split only when there really are two; both fall back to `<safe>.img`. The file extension says nothing about sharpness.
- **Shared host guard**: host-level discovery represents only the host, not channels under paths on that host. When a label's official website link has a non-root path, the platform's generic favicon doesn't count and is recorded as `shared-icon`.
- Reachability probes retry on transport layer exceptions; a status code is final on the first try. `data:` lazy-loading placeholders that carry the logo's class but can't be opened when fetching bytes are discarded.
- Labels whose installed small-slot image has a short side under 64 physical pixels are asked once more; writing to disk can only switch to a larger one. If nothing is found, a status is left on the review file.
- Newly registered labels are filled in automatically by the processing job's label fill-in follow-up task using the same rules (ADR-0052). For the order of existing labels, see [ADR-0071](../adr/0071-stock-studios-take-their-share-before-avatars.md).

### Specifying logo sources

When the discovery flow can't find a suitable image, a person specifies the source. Specified sources are split into three tables by shape, not image quality (all in `peach.studio_words`):

| Table | What goes in | Size requirement |
| --- | --- | --- |
| `LOGO_SOURCES` | Square marks installed directly into the large slot | Short side ≥ 96; anything below is a thumbnail |
| `WORDMARK_SOURCES` | Wide, flat wordmarks, made square and shared by both slots | Short side ≥ 32, same as the small slot |
| `ICON_SOURCES` | Small slot only; the large slot stays as is | — |

- All three image slots on the page are `object-fit: cover` squares. A wide, flat wordmark installed as is would show only a few letters in the middle, so wordmarks don't take the direct installation path.
- The two slots may want two adjacent parts of the same image (a square mark on the left, a horizontal wordmark on the right). One table can't express that split, which is why `ICON_SOURCES` exists.
- Don't pick by pixel count: a larger colored carousel image padded to a square gains two large blocks of background, while a smaller pure wordmark on white is often the better fit. Make them all and look before choosing.
- After you change an address in a specified table, it must be collectable into the target again: it's collected only when the source record from installation doesn't match what the table says now. Specified sources have no "only accept larger" guard: a person looked at each address before writing it in, so switching to a smaller image is also the intended result.
- When a specified large-slot source succeeds but the small slot doesn't, the small slot is installed from the large-slot image made square.
- Host-level icon exceptions are registered in `site_icons.HOST_OVERRIDES`, and each added row must explain why the discovery flow isn't enough. It handles exceptions to "discover icons by host"; where a label's large wordmark comes from belongs to `LOGO_SOURCES`.
- When the live site won't open and the logo can only come from a Wayback snapshot, register the original address of that image in the snapshot in the specified source table.

FC2-PPV is an example of using one manually specified non-official source in each of two tables. Every FC2 host declares the same 16×16 favicon, larger assets are all horizontal wordmarks, and the only square, large image is a lockup with text hosted on the FC2 ID host. So the small slot uses a text-free square icon from `HOST_OVERRIDES`, and the large slot uses a square image with "FC2" text from `LOGO_SOURCES`. The server returns the former with the content-type `application/octet-stream`; decoding sniffs the content rather than letting the content-type decide whether to decode.

### When a social account avatar can be a logo

An AV label logo can come from the label's own social account avatar: social avatars are naturally square and published by the brand itself.

- Resolving doesn't mean it's the right brand: an account with the same name may be an unrelated generic account. So each handle must be confirmed with evidence, and the script doesn't guess by default. Anything guessed is marked `needs_confirmation` and isn't adopted automatically.
- Social media avatars are used only for companies with no official website at all (`FALLBACK_LINK_KIND="social"`), taking the account avatar directly. Companies with an official website don't take this path: most social media links in the library belong to performers, and mixing them in would turn up staff selfies.
- Size suffixes on `pbs.twimg.com` aren't evidence of "it's this big": a suffixed address still returns the original when the original is smaller. Always start from the unsuffixed original, step down through the tiers in `peach.social_links.twimg_tiers`, and record the tier actually obtained; it counts as a failure only when every tier is missing. Label logos and performer social media avatars share this rule.
- Candidates use a content-addressed cache, SHA-256, perceptual hashing within the same label, and exact duplicate checks across labels. The same image rescaled or re-encoded is recorded as unchanged; only a real visual change upstream goes back into review.
- When what's fetched is a portrait photo rather than a logo, it's recorded as `portrait-not-mark`. When the command line installs images directly, each image about to be written is checked for faces again.
- r18.dev detail JSON has no logo resources.

### Status values

Status values on review files and source records are stable English ids ([ADR-0162](../adr/0162-stored-values-use-english-ids.md)), and each value leads to a different next step:

| Status value | Meaning | Next step |
| --- | --- | --- |
| `ok` | A qualifying square mark was obtained | Can be installed |
| `padded-wordmark` | No square mark; a wordmark padded to a square is installed | Can be installed; the review file shows which kind is installed |
| `small-icon-only` | It's a square mark, but the site has no large enough version | Find a larger asset |
| `shared-icon` | What was fetched is a generic icon shared by the whole host | Specify a source manually |
| `portrait-not-mark` | What was fetched is a portrait photo | Manually specify a logo |
| `still-wordmark` | Only a wide, flat wordmark; no qualifying square mark | Find a square mark or accept padding |
| `missed` | Not a single byte was fetched (not obtained) | Fetch again at another time |
| `no-site-link` | No official website link, not looked up | Add the link first |

Only `ok` and `padded-wordmark` are installed and written to disk.

## Small round marks for external links

The small round mark next to an external link uses the one the site itself declares, not the first one guessed from the root directory.

1. `<link rel=icon|apple-touch-icon|mask-icon>` and `msapplication-TileImage` on the home page.
2. `icons[]` in the web app manifest.
3. Conventional locations (`/apple-touch-icon.png`, `/favicon.ico`).

Ranking order is "host override table → vector → bitmaps by size → root path guess → mask-icon":

- Vector beats any bitmap, regardless of `rel`.
- Declared beats root path guesses: `/apple-touch-icon.png` in the root may be a horizontal lockup with text.
- By spec, `rel="mask-icon"` is a pure black silhouette, so it always ranks last; when its turn comes, it's made into "brand color circle + white foreground".
- The discovery flow reads only declarations and doesn't dig through the body for images. Candidates fetched but rejected in one discovery are capped, and 404s don't count.

### Wide wordmarks stay out of round marks

- Judge by the content bounding box, not the canvas: a square canvas holding a wide, flat wordmark becomes a blurry bar inside a 32 px circle. So after ranking, the content aspect ratio is also checked (`link_marks.MAX_CONTENT_ASPECT`). Wide, flat wordmarks don't compete for round marks; they belong to the large slot on label pages.
- Images that pass the check take one of two paths: finished square icons pass through as is, with CSS cropping the circle; transparent monochrome glyphs become "brand color circle + white foreground".
- Wordmarks with a content ratio near the limit may still be unrecognizable. The review file carries a `content_aspect` column, and rows near the limit need a human look before deciding.
- Small label marks borrow the round mark's content ratio check but not its minimum size: the round mark's minimum is set for 128 px finished images, while favicons on JAV label sites are mostly only 32 or 64. Small label marks have their own short side ≥ 32, and pixels aren't upscaled.
- When compositing monochrome glyphs, alpha is used as a continuous mask, the whole composite is done on a supersampled canvas and scaled down once, and the glyph is clipped to the circle, avoiding jagged edges and overflow. If you change the image fetching rules or the compositing method, you must also bump `link_marks.RENDER_VERSION`: round mark caches are valid for 30 days, and without a key change users keep seeing the old image.

## Making logos opaque squares

Logo files are always opaque square images, with margins and background color baked into the file instead of each page patching things up. The only entry point for bitmaps is `peach.images.bake_square`, which first decides what kind of image it is:

- Standalone icons with transparent pixels: crop off transparent edges by the alpha bounding box, and center the result on an opaque square background with about 12% margin on each side, without scaling pixels.
- Fully opaque images with a solid background: the background is part of the design. Images close to square return the original bytes; long strips are padded to a square with the dominant edge color, not painted white.

The output of both paths is adjusted once more (`refit_plate`), because the small round plate fills the whole canvas:

1. Content too narrow (a favicon with large built-in margins): crop to the content box and add margins around it.
2. Too much content outside the inscribed circle (a solid square mark touching the edges): pad the canvas to the content's circumscribed circle.
3. Output under 64 physical pixels (32 CSS px on a 2x screen): pad to that size with its own background color. This judges the output, not the original.

- Pixels are never scaled: cropped images are smaller but sharper, and padded images are larger with unchanged sharpness. The breakpoint values are the `PLATE_*` constants in `peach.images`; when you adjust them, look at actual icons one by one before deciding.
- The content box is computed from row and column statistics, and rows and columns with only a few stray pixels don't count as content, so faint lossy compression speckles don't stretch the bounding box to the full canvas.
- The background color is chosen by content brightness, with the same rule for bitmaps and vectors: white strokes get a dark background, not white. Logos with their own solid background don't get an extra dark background.
- Vectors aren't rasterized: an outer SVG provides the square background, and the original document is placed whole inside a nested `<svg>` without rewriting a single node. The outer root element carries `data-peach-plate="1"` and is skipped on reruns. Vectors with neither `viewBox` nor width and height can't be measured for aspect ratio and keep the original file. The installation entry point accepts only bitmaps; vectors are handled by the normalization script.
- There are only two write paths, under one rule: normalize at installation, or backfill installed files with `normalize_studio_logos.py`. Both are idempotent. Normalization starts from the backed-up original, because once the background is baked in, the transparent channel can't be recovered. The origin of each installed bitmap is recorded in `*.img.normalization.json`. Photos such as actress avatars don't take this path.
- Stored file names keep kana and kanji: `previews.logo_key` normalizes by `\w`. If only ASCII were kept, `プレステージ` and `ムーディーズ` would both become strings of underscores, and the one installed later would silently overwrite the earlier one.

## How pages fetch images

- The `img` elements of small brand plates, identity cells, and the 160 px large slot on label pages are always `object-fit: cover`, with no padding and no switch to contain, because margins are already baked into the file. The placeholder background color and initials show only when no image can be fetched. "Native size + blurred fill" is used only in the two large slots.
- A page renders `<img>` only when the server says an image exists; otherwise missing images produce a stream of 404s without cache headers. Label logos are delivered with the metadata as `has_logo` (non-canonical labels in work details also get `has_studio_logo`), and person images and avatars as `has_image` and `has_avatar`; an absent `has_image` is treated as "no image". After review approval, the logo index refreshes immediately.
- Person images, covers, and logos are all delivered with a version number in the metadata, and pages add `&v=` when building the address: changing an avatar overwrites the same file in place, and without a version the browser reuses the old image in memory. When the base image for picking an avatar is a cover, submitting the crop box must pass the version back, and the server rejects it on a mismatch.
- Pages build person image addresses in exactly one place, `entityFaceImg()` in `frontend/src/card-art/markup.ts`, shared by every image slot. There is only one rule for stored file names: `previews.logo_key` for logos and `previews.entity_image_key` for person images. `.ct`, `.provenance.json`, and `.face.json` are companion files, not images.
- Avatars are generated on demand, and generation can still fail (no ffmpeg, all-black frames), so keep the page's image removal handling.
- The list of entity kinds on review cards exists once on the server and once on the page, and the two must match exactly.
- "Availability and image fetching give the same answer" is guarded by `tests/test_studio_icon_variants.py`, `tests/test_previews.py`, and the endpoint flag tests.
