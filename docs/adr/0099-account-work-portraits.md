<!-- translated-from: docs/zh-CN/adr/0099-account-work-portraits.md sha256:7bbcd3946c77 -->

# ADR-0099: Individual bloggers get auto-cropped faces from two corroborating videos; other accounts use a representative video frame as a placeholder

**English** · [简体中文](../zh-CN/adr/0099-account-work-portraits.md)

- Status: Accepted
- Date: 2026-10-09
- Revises: [ADR-0095](0095-entity-classification.md) (video avatar criterion "`work_portrait_predicate`": individual bloggers get faces cropped automatically when two videos corroborate each other)
- Related: ADR-0040, ADR-0053, ADR-0074

## Context

Whether the video frames of a publishing account (`creator`) represent the account holder is decided by `entity_classification.work_portrait_predicate`: the account must have a trusted `identity=person` assertion or a performing occupation assertion (`adult_performer`, `model`, `actor`), and no seller, label, animator, or organization assertion. Accounts that pass the criterion are individual bloggers; the rest are accounts that only publish other people's videos.

The avatar follow-up was only dispatched for actresses, so individual bloggers couldn't get an avatar even when they had videos. Meanwhile, accounts that failed the criterion showed no video frames at all in the roster, the profile page, the taste rankings, or statistics, and the round frame was left with only an initial. `TokyoDolls` (745 videos, classified only as `identity=account`) is one such case.

Most blogger videos have no code. `western_artwork.artwork_key` gives them the key `ASSET-ID-<asset id>`, and the cover directory usually doesn't have this image; the image source is the contact sheet (3×3, nine cells, the same grid as `/poster`).

## Decision

**1. The avatar follow-up is dispatched for individual bloggers.** `avatar_followup.KINDS` includes `creator`. Both new registrations and backlog dispatch only take accounts that pass the criterion, and the criterion is checked again at run time: if the classification changed after dispatch and the account no longer passes, the conclusion is "the account has no basis for a personal identity", and this run doesn't write `Attempts`.

**2. Bloggers don't look up the gallery; faces are cropped only from their own video frames.** Videos are taken by `role='creator'`, and a video that also has another publishing account attached isn't taken (`avatar_cover_face.single_works`). Each video's contact sheet is cut into nine cells, and for videos with a cover, the cover also counts as a cell. Faces are detected cell by cell, and the cell with the widest face whose crop still detects a face is kept (`sheet_faces`). Cropping reuses `face_square` and `readable_cut`. One follow-up looks at no more than 24 videos.

**3. An avatar is installed only when faces from two different videos pass the threshold against each other.** The criterion reuses point 4 of ADR-0074: the cropped squares are compared, and only a cosine between `COSINE_THRESHOLD` and `NEAR_DUPLICATE` counts as corroboration (`avatar_offsite_cover_face.agreeing`). Each video contributes only one face, and two cells from the same video don't count as two pieces of evidence. When two videos from a couple account or a multi-person account yield different people, nothing is installed; the cropped faces go into the candidate cache and can be clicked in the image picker. There's no separate category to exclude couple accounts.

**4. What gets installed is on the same tier as cover face crops.** The source records `provider: cover-face` and `identity_verified: false`, with `sheet_cell` and the corroboration evidence (video keys and the cosine of each pair). An image someone picks later, or a wider face, still replaces it.

**5. The fingerprint counts videos by contact sheet.** A blogger's video count only counts videos that have a contact sheet, so filling in contact sheets later puts the account back in the queue. The actress fingerprint doesn't change, and the rule version stays at 6.

**6. Accounts that fail the criterion use a representative video frame as a placeholder, marked as not the person.** `web_catalog.attach_avatar_availability` decides `has_avatar` from contact sheets as usual; when an account fails the criterion, it additionally sends `avatar_stand_in: true`. The profile page, index, search, taste rankings, and statistics all take the flag from this one place. The frontend adds a `title` and `aria-label` of "Still from a video, not this person" to round images that lead with a representative video avatar, without a badge. Round images with an installed entity image don't get it.

**7. The image picker still lists video frames.** For these accounts, the description of video cells starts with "Still from a video, not this person". Which image to pick is up to the user; the source record for an installed video frame writes `identity_verified: false`.

## Consequences

- Individual bloggers with two or more exclusive videos whose contact sheets yield the same face get an avatar installed automatically.
- Entries like `TokyoDolls` that only have an account identity show a representative video frame in the round frame, with "Still from a video, not this person" visible on hover. They don't get avatar follow-ups.
- Card bylines, Mix stacked avatars, and the immersive author cell read the top bar's representative table (`representatives.ts`), which only contains actresses and labels and doesn't carry `avatar_stand_in`.
