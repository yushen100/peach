<!-- translated-from: docs/zh-CN/adr/0026-legal-entity-marks-ship-with-repo.md sha256:6c7014a039d1 -->

# ADR-0026: Legal entity marks ship with the repository

**English** · [简体中文](../zh-CN/adr/0026-legal-entity-marks-ship-with-repo.md)

- Status: Accepted
- Date: 2026-09-11
- Revises: [ADR-0024](0024-mark-manifest-not-bundled-bytes.md) (layering: marks of legal entities ship with the repository; the rest still applies)

## Context

ADR-0024 decided "the manifest goes into Git, the bytes don't", with four reasons: redistribution from a public repository, size, images change, and platform policy. At the time, `logos/`, `avatars/`, and `covers/` were treated as one batch. Split by layer, the strength of these four reasons varies widely:

| Layer | Files | Size | Share | What's being distributed |
| --- | --- | --- | --- | --- |
| Label and site marks | 222 | 4.5 MB | 0.3% | Trademarks of legal entities |
| Avatars | 695 | 83.9 MB | 5.6% | Portraits of natural persons |
| Covers | 956 | 1393.5 MB | 94.1% | Copyright in works + portraits |

The size reason is almost entirely about covers, and so is the platform policy reason. The only one that really holds across layers is "redistribution", and it means different things for the three layers: redistributing a trademark is a way of referring to that entity itself (nominative use), while redistributing portraits and works touches personality rights and copyright. Japan's AV Appearance Damage Prevention and Relief Act (AV出演被害防止・救済法), in force since 2022, gives performers the right to demand that distribution stop, and GDPR Article 17 gives natural persons the right to erasure; neither applies to a legal entity's trademark.

Drawing the risk boundary on the line "local cache vs. external distribution" was right, and ADR-0024 didn't get that wrong; what it got wrong was treating the three layers as the same kind of thing.

## Decision

Carve a narrow exception out of ADR-0024's "bytes don't go into Git": **mark-type images belonging to legal entities ship with the repository**. The other layers keep the original decision and continue to go through runtime resolution, download, and local caching.

There are five inclusion criteria, all of which must hold, enforced by `tests/test_brand_marks.py`:

1. **There is source evidence.** provenance records `source_url`. Nothing without a source is included, and ownership isn't inferred from the file name.
2. **The owner is a legal entity.** Labels, publishers, sites. Natural persons are never included, including creators and actresses.
3. **The purpose is identification.** `variant` is `icon` or `logo`. Work covers, stills, and scene images aren't marks.
4. **A single file is no larger than 256 KB.** Anything larger needs checking for non-mark images that slipped in.
5. **The total is no more than 8 MB.** Going over means something else slipped in; the answer isn't raising the limit.

Only marks that meet the criteria and have source evidence can be included; artifacts without gathered evidence are kept in the deployment's data root.

## Why this isn't a "pre-stocked content library"

So the criterion isn't "does anyone in the ecosystem store it", but **what does the stored thing replace**. Distributing covers replaces the user fetching the works from the original site; distributing avatars replaces the user fetching a person's portrait; distributing a 32 px round label mark replaces nothing. It only keeps the interface from showing a row of initials on gray when offline, and it belongs to the same category as the application's own `peach.ico`.

This ADR explicitly doesn't adopt the Gfriends form: Peach keeps using it only as an external provider through its index and single raw images, without cloning the gallery or putting avatars into Git (already decided in [SOURCING](../dev/AVATARS_AND_LOGOS.md#sourcing-direction-and-size-requirements)). Reposting 515 images into its own repository would add another redistributor on top of the collector, and not a single real Peach user would benefit from it.

The difference lies in what the distributed thing replaces. Distributing covers replaces the user fetching the works from the original site; distributing a 32 px round label mark replaces nothing. It only keeps the interface from showing a row of initials on gray when offline.

This exception also isn't "redistribution from a different place". What schemes like Mega or Telegram channels are trying to get around is platform moderation, and moderation can't get around evidence of intent (MGM v. Grokster); this decision doesn't get around anything. What's included is content that can be included publicly, sitting in the repository where anyone can inspect it.

## Why there's no pixel size limit

Of the 198 included images, the median long side is 270 px, p90 is 532 px, and the largest is `LIGHT.logo.png` at 1862×1862; 23 are larger than 512 px. The largest display slot in the interface is the 160 px cell on the label profile page, so the file resolution of these 23 images really does far exceed any display need.

Even so, no limit is set, and images aren't scaled down when included. "Reasonably necessary extent" measures the manner of use, not a technical property of the file: when a 1862 px image is displayed in a 160 px slot, the extent of use is 160 px. Judging by file resolution, the same image saved as PNG and as WebP would reach different conclusions, which shows that criterion measures the wrong thing. The original site also offers only this one asset for these labels, so scaling down would only mean the local computer can't keep the original and has to take an extra quality loss on every render.

The user decided on 2026-09-11 not to add this criterion, on the grounds that the use isn't of the main subject, the actual display size is small, and the original site only has this one copy. It's recorded here so that the next person who sees 1862 px doesn't have to reason through it again.

## What's not included

- Avatars of natural persons, whether public or not, and whether from profile pages or social media.
- Work covers, preview images, sampled frames, and contact sheets.
- Composited artifacts. The round marks in `link-marks/` are addressed by `sha256(RENDER_VERSION:host)`, and all of them become invalid as soon as the render version is bumped, so including them would pin a batch of bytes destined to go stale into Git. What should be included is their **input**, the original icon the site itself provides; compositing still happens on the local computer.
- Any image that requires a user session to obtain.

## Implementation

The built-in resources go into `resources/marks/`, alongside the application's own brand assets:

    resources/marks/manifest.json      manifest: owner, source, sha256, size, date added
    resources/marks/studios/<slug>.<ext>
    resources/marks/sites/<host>.<ext>

provenance is collected in one manifest rather than a sidecar per image, because 222 sidecars would triple the number of files in the repository, and these fields need to be scannable at a glance anyway.

The runtime lookup order becomes three levels: **built-in resources → local cache → network resolution**. On a built-in hit, no request is sent, and the resource isn't fetched again because a TTL expired; a resource with the same name already in the local cache takes priority over the built-in one, because that's the copy the user updated themselves.

Collection goes through `scripts/sync_brand_marks.py`, which reads from `peach-data/generated/`, filters by the criteria, normalizes names, writes the manifest, and lands the files in `resources/`. It can be run repeatedly, produces byte-for-byte identical output from the same input, and doesn't produce changes when nothing changed. It only moves bytes the local computer has already obtained and doesn't go online.

## Content check before inclusion

Criterion 2 (owned by a legal entity) is guaranteed by the input directory, but the right directory doesn't mean the right content, so each batch gets a separate content check before inclusion. Results for these 198 images on 2026-09-11:

| Check | Method | Result |
| --- | --- | --- |
| Portraits of real people | Per-image detection with YuNet in `peach.face_detect` | 2 detected, both `Bambi_Promotion`; on manual inspection, it was a photo of a gorilla pasted in the corner of the avatar, a false positive |
| Work covers | Filter out those with an aspect ratio ≥1.6 and look at them | 0 |

Face detection is only used to decide "which images a person should glance at"; it can't serve as an automatic rejection gate: the gorilla at a score of 0.68 is exactly the kind of mistake it makes. The reverse also holds: detecting 0 doesn't mean there are no portraits, since it can't detect profiles or lowered heads.

## Gates

- `tests/test_brand_marks.py` checks the five criteria one by one and verifies that the manifest and the directory contents correspond one-to-one and that the sha256 values match.
- `tests/test_repo_hygiene.py` adds a guard: no image binaries appear outside `resources/`, and no files unregistered in the manifest appear inside `resources/marks/`. This fills in the item in ADR-0024's acceptance list that was never implemented.

## Consequences

On first run, a new machine no longer sends 198 requests for label marks, and they display even offline. The cost is 4.13 MB more in the repository, plus running the sync script once when marks change; labels change their marks on a scale of years, so this cost is acceptable.

Site icons (`sites/`) are empty this time: `follow-assets/icons/` currently has no cache, and `link-marks/` only has composited artifacts. The criteria, directory, and script apply to them as well; once the local computer has fetched them, running the sync script includes them.
