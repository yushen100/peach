<!-- translated-from: docs/zh-CN/adr/0066-small-gallery-pictures-vouch-and-stand-in.md sha256:731478d97aeb -->

# ADR-0066: Small gallery images can vouch, and can be installed as a last resort

**English** · [简体中文](../zh-CN/adr/0066-small-gallery-pictures-vouch-and-stand-in.md)

- Status: Accepted
- Date: 2026-09-25
- Revises: [ADR-0056](0056-gallery-avatars-are-matched-by-cover-faces.md) ("images that don't pass the size threshold aren't compared": small gallery images can vouch, and can be installed as a last resort)
- Revises: [ADR-0062](0062-gallery-pictures-vouch-for-each-other-without-a-cover.md) (point 1, "candidates that pass the size threshold are compared pairwise")
- Revised by: [ADR-0102](0102-profile-avatar-priority.md) (the install order and replacement rules for small images: sharp small profile images take priority over cover crops)

## Context

The avatar follow-up skipped gallery candidates that don't pass `acceptable_avatar` (long side 500, short side 300) before comparing,
without extracting face features or including them in corroboration. When there's no solo cover reference, a large image may need a small image as a second piece of identity evidence; when all candidates are on the small side, there may also be images that can confirm identity but don't meet the display size.

The size threshold governs "is it clear enough once installed", not "is this her". Throwing out small images when identifying a person throws away evidence.

## Decision

**1. Small images vouch.** In gallery comparison, candidates that don't pass the size threshold still have face features extracted and enter `compared`: in the three-way
corroboration of ADR-0057 and the gallery self-corroboration of ADR-0062 they can be the photo that vouches, and they count in the denominator of the majority; but they aren't the one installed.

**2. Small images as a last resort.** When both the gallery candidates that pass the threshold and the cover face crop come up empty, and there's no other avatar on disk, a reliably identified
small image is installed: if there's only one under the name, it's installed; if there are several, they're picked by the same criteria, a small image can also win, and among those identified, the one with the most pixels is picked.
The sidecar's `source_kind` records `gallery_small`, and the source on the activity page reads "(small image as last resort)".

**3. Replaceable later.** `gallery_small`, like the cover face crop, counts as a replaceable tier: once there's a gallery candidate that passes the threshold or a face from a cover,
it's replaced in the next round. Avatars chosen by a person, or installed from the gallery by passing the threshold, aren't touched.

**4. Criterion version.** `MATCH_RULE` goes up to 4, and actresses in the backlog missing an image are each compared once more under the new criterion.

## Consequences

- The denominator of the majority rule gets bigger: if the small images under a name are someone else, two large images that used to corroborate each other and make a majority may no longer do so. This is intentional:
  those small images are filed under the same name, and counting only large images amounts to picking witnesses on the name's behalf.
- Avatars installed from a small image as a last resort look a bit blurry on cards, but beat initials; one click in the avatar picker still swaps them.
