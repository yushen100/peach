<!-- translated-from: docs/zh-CN/adr/0062-gallery-pictures-vouch-for-each-other-without-a-cover.md sha256:4848c545f037 -->

# ADR-0062: Without a cover reference, two photos from two gallery directories vouch for each other

**English** · [简体中文](../zh-CN/adr/0062-gallery-pictures-vouch-for-each-other-without-a-cover.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0057](0057-gallery-pictures-corroborate-each-other.md) (point 3, "a cover is still required": without a cover reference, photos from two gallery directories vouch for each other)
- Revised by: [ADR-0066](0066-small-gallery-pictures-vouch-and-stand-in.md) (point 1, "candidates that pass the size threshold are compared pairwise")
- Revised by: [ADR-0104](0104-independent-gallery-avatar-evidence.md) (the scope of gallery corroboration)

## Context

ADR-0056 and 0057 both need a face cropped from the cover of one of her solo videos as the reference for identifying her. Without a reference, the result is written as "Couldn't confirm a match among N gallery images",
and it falls back to cropping a face from a cover; when no face can be cropped from a cover either, nothing is installed.

Independent photos from different directories can corroborate identity; different crops of the same photo can't count as independent evidence. When a short single name matches several people, a majority constraint is also needed.

## Decision

**1. The gallery corroborates itself.** When there's no reference at all (no solo cover, no face can be cropped from the covers, or no features can be extracted from the cropped face),
candidates that pass the size threshold and have an extractable face are compared pairwise. In gallery order, the first photo that meets both of the following is installed:

- A candidate in another source directory passes the threshold against it (`COSINE_THRESHOLD` 0.363) and is below `NEAR_DUPLICATE`:
  two different photos, each stored by a different directory. Two photos from the same directory, or two copies of the same photo, don't count.
- The candidates that pass the threshold against it (including itself, and near-duplicates count) are more than half of all candidates with extractable faces. When twenty-odd people's photos sit under one name,
  two photos of one of them by chance are two against twenty-odd and don't pass; for `星野千紗`, Warashi and Javrave agree among three photos, two out of three, so Warashi is installed.

**2. With a reference, nothing changes.** When there's at least one reference, the judgment still follows ADR-0056 and 0057. Gallery self-corroboration doesn't replace cover references;
it only fills in when references are missing. When references exist but none match, it's still "None of the gallery images matched", and it falls back to cropping a face from a cover.

**3. Keep the evidence.** In the sidecar's `face_match`, `covers` is empty and `required` is recorded as 0; `corroborated_by` records the photo that vouched and
the score between the two, plus `agreeing` (the number of candidates that agree, including itself) and `faces` (the number of candidates with an extractable face).
The source on that row of the activity page reads "(confirmed across the gallery)".

**4. Criterion version.** `MATCH_RULE` goes up to 3 and enters the fingerprint. Actresses in the backlog who are missing an image or have a face cropped from a cover installed are each compared once more under the new criterion.

## Consequences

- An avatar can be installed when two or more different photos pass the threshold against each other; when there are only two and they're two copies of the same photo (cosine ≥ 0.9),
  it still can't be installed, consistent with point 2 of ADR-0057.
- A short single name that matches a crowd of people is still blocked by the majority rule. Short single names in the name chain aren't used for lookups in the first place (point 4 of ADR-0055);
  the gallery side searches by the name chain in `gfriends.candidates`, and if the chain contains such an alias, the majority rule is the last line of defense.
- Wrong installs are still possible: if one directory files someone else's photo under her name and another directory copies it, the two photos will vouch for each other. In the avatar picker,
  one click swaps it, and the sidecar keeps which directory and which photo each of the two came from.
- Portraits from label profile pages and sampled frames as references are outside the scope of this ADR.
