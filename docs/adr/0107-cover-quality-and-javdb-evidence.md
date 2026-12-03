<!-- translated-from: docs/zh-CN/adr/0107-cover-quality-and-javdb-evidence.md sha256:cc486c541da2 -->

# ADR-0107: Official HD covers come first, and JavDB images are only review evidence

**English** · [简体中文](../zh-CN/adr/0107-cover-quality-and-javdb-evidence.md)

- Status: Accepted
- Date: 2026-10-17
- Related: ADR-0030, ADR-0032, ADR-0031.

## Context

Cover source, resolution, and framing each determine display quality in the gallery. Community images may carry site watermarks, and large images in trusted official snapshots need to enter candidate comparison. Full-frame promo covers and jackets that contain the back cover, spine, and front cover have similar proportions, so cropping can't be decided by proportion alone.

## Decision

- Trusted official snapshots and online official candidates share identity checks, decoding, and size comparison. The HD re-probe limit for remote covers is a long side of 1600px; local user-supplied images and FC2 product images keep their own source protection. Official images of the same kind are upgraded only by pixel area, and official images can replace community reposts.
- Censored videos without a snapshot reuse the existing `DmmSource` to query the official catalog, and DMM success evidence shares image candidates with its catalog mirror; FC2 snapshots only extract the originals stored by the publisher. Catalog connection failures, access refusals, and parse failures count as not obtained and can't be written as the source confirming there's nothing.
- JavDB images are only evidence for source review and image consistency, not an official cover, a download fallback, or a page display fallback. Installation, the cover index, and the detail projection all enforce this boundary. When the official image isn't obtained, the not-obtained state is shown.
- Historical covers with JavDB source evidence, and their sidecars, move into a recoverable archive under `review/`, keeping a per-code list. An unregistered source doesn't mean JavDB, and files aren't moved in bulk just because a source is missing. The whole process doesn't write to the ledger.
- `poster-crop-v13` identifies full-frame promo covers by whether the main face crosses the front cover's prior boundary, and the main face is protected on either side of the boundary; gradient prominence and the front-cover-side baseline are used for the spine cut point. For a centered front cover between two full-height seams, the middle area is preferred when the texture on both sides is below a quarter of the front cover's. Manual framing stays as it is.
- `cover-face-v4` picks the main face on the whole image, then decides whether to filter by the front cover. 4:3 and √2:1 canvases without a recognizable spine, and spineless images where the left main face is at least twice the area of the right one, are framed as full-frame promo covers; a trusted spine and a centered front cover keep the traditional jacket layout. Full-frame promo covers allow closed eyes or profile faces that clearly occupy the subject. The face cache checks the algorithm version and image size, and per-image checks support `--refresh-faces`.
- Full-frame promo covers fill portrait large cards centered on the main face, and fit entirely inside the container on landscape small cards; neither view uses blurred padding. Because image proportions differ, solid-color margins are allowed when shown in full in landscape.
- Traditional front covers are shown in full and centered, with the card's solid background kept where proportions differ. Cards don't use the back cover as a blurred background, so back cover colors don't appear at the edges of an already cropped front cover.

## Verification and review artifacts

Source filtering, refused installation, read-only cover paths, the detail projection, batch archiving, and framing calculation each run behavior regression tests. Desktop and 390×844 mobile browsers check framing switches, no blurred background, and full display in landscape.

`scripts/audit_cover_artwork.py` outputs a per-file CSV, `scripts/upgrade_audited_covers.py` saves official candidate sizes, sources, and replacement backups, and `scripts/quarantine_javdb_covers.py` saves the archive list. Network failures and confirmed not-obtained results are recorded separately, and upscaled low-resolution images aren't treated as HD.
