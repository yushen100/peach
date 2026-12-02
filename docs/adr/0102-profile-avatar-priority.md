<!-- translated-from: docs/zh-CN/adr/0102-profile-avatar-priority.md sha256:827a53445340 -->

# ADR-0102: Sharp profile images take priority over cover crops

**English** · [简体中文](../zh-CN/adr/0102-profile-avatar-priority.md)

- Status: Accepted
- Date: 2026-10-11
- Revises: [ADR-0066](0066-small-gallery-pictures-vouch-and-stand-in.md) (small image install order and replacement rules: sharp profile images take priority over cover crops)

## Basis

The user confirmed that the 350×350 Minnano profile photo of `深美みりあ` is acceptable, and asked for it to take priority over a 204×204 crop from a video cover. The user also pointed out that the same image appeared twice, once as "Gallery/source" and once as "Face from cover/video". The local check is in the data root at `review/fukami-avatar-audit.json`.

## Decision

Automatic selection tries, in order, standard gallery portraits, profile images with a short side of at least 300 pixels, face crops from single-performer video covers, and covers outside the library that corroborate each other, and only last the smaller gallery fallback. The 300 pixels reuse the short-side minimum of standard avatars; the long-side threshold for the standard gallery isn't lowered.

Identity criteria stay the same: a unique qualified name hit keeps name verification, and multiple candidates with the same name still require cover or gallery corroboration. Small image selection reuses `match_gallery`, and small image witnesses aren't limited by the install size. Manually chosen avatars and standard gallery avatars are kept; automatic cover crops can be replaced by a qualified profile image, and a qualified profile image is kept until a standard gallery portrait is available. `gallery_small` still records the source type, and `MATCH_RULE=7` makes existing automatic fallback records get rechecked under the new criteria.

The candidate list is deduplicated only by local byte hashes and output hashes of the existing crop function: re-encoded copies produced by whole-image cropping, and a cover's default crop and its history entries, share one cell; different crops still each take their own cell. In-use status is kept, with the specific gallery source or video code shown first. A video's cover and contact sheet base images are kept in full, and a history crop identical to the default frame can be restored from the same frame, without adding a duplicate base image entry. Original images, history caches, and manual choices aren't deleted.

Display deduplication doesn't take part in automatic identity decisions, so multi-source records with the same name aren't collapsed into a "unique candidate". The list doesn't request external images for deduplication and doesn't introduce perceptual hashing or new recognition models.

## Affected surfaces and acceptance

- Data and contracts: No schema, ledger source-of-truth field, or API field changes; only the avatar follow-up and the candidate list are adjusted.
- Pages: The shared change-avatar popover receives the deduplicated list, and the existing crop base image carries the history; no layout or style changes.
- Reverse states: Manual choices are kept, identical crops can be restored from the default frame, different history images can be cropped again, and a sharp small image can be upgraded to a standard gallery portrait.
- Regression: Covers 350×350 priority, automatic crop replacement, same-name verification, manual choice protection, size boundaries, deduplication of whole-image re-encodes, keeping partial crops, and the completeness of video base images.
- Runtime verification, desktop, and 390×844 viewport evidence is saved in the data root at `review/avatar-profile-priority-verification/`.
- Reuse: Keeps Pillow cropping, size checks, the Gfriends name chain, and the existing SFace identity verification, with no new dependencies. Identity and source priority are Peach domain rules.
