<!-- translated-from: docs/zh-CN/adr/0057-gallery-pictures-corroborate-each-other.md sha256:728e59972280 -->

# ADR-0057: Two gallery photos can vouch in place of a cover reference

**English** · [简体中文](../zh-CN/adr/0057-gallery-pictures-corroborate-each-other.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0056](0056-gallery-avatars-are-matched-by-cover-faces.md) (point 2, "criterion": two gallery photos can vouch in place of one cover reference)
- Revised by: [ADR-0062](0062-gallery-pictures-vouch-for-each-other-without-a-cover.md) (point 3, "a cover is still required": without a cover reference, photos from two gallery directories vouch for each other)

## Context

ADR-0056 requires a gallery candidate to pass the SFace threshold of 0.363 against two cover references to count as her. If one reference were enough,
a single cover showing the wrong person could get someone else's face installed for her.

石川祐奈 (entity 9107) couldn't be installed under this rule. The faces cropped from her two solo FC2 covers have a cosine of 0.005 with each other:
the one cropped from 4159457 isn't her, scoring only 0.008–0.070 against each of the three gallery images. The other, 3347918, scores 0.548–0.606 against each of the images from Digigra,
Moodyz, and DAS, and the three gallery images score 0.591–0.663 against each other. Because of one wrongly cropped
reference, the rule kept out a clear frontal face, finally fell back to cover face cropping, and installed a blurry image (crop sharpness 12.8).

## Decision

**1. Corroboration.** When no candidate passes against enough references, look for a pair of candidates such that:

- both pass against the same reference;
- the two also pass against each other;
- their cosine with each other is below `NEAR_DUPLICATE` (0.9), meaning they aren't the same photo.

If such a pair is found, it's taken as her, and the one ranked earlier in gallery order is installed. One cover plus two different photos all recognizing each other
is as much evidence as "one candidate matching two covers". Both candidates hang under her name chain, so for a cover showing the wrong person
to produce such a pair, the gallery would have to happen to have two photos of that other person under her name.

**2. Near duplicates don't count as two.** It's common for the same photo to be stored in several directories (resized, recompressed, AI-upscaled),
which is only one piece of evidence. Measured on 2026-09-24: the same image shrunk to a half or a third and enlarged again, or recompressed at JPEG 80,
gets 0.942–0.974 from SFace; three different photos of 石川祐奈 score 0.59–0.66 against each other. The line is set at 0.9.

**3. A cover is still required.** Without a solo cover reference, nothing is installed, as before: among the twenty-odd hits for a single name like `ななみ`, two photos
of the same other person will also pass against each other. Gallery corroboration without a cover reference is covered in ADR-0062.

**4. Keep the evidence.** The sidecar's `face_match` gains a `corroborated_by`: the `ref` of the vouching candidate and
the score between the two. `required` still records 2, and only one entry in `covers` passes; `corroborated_by` shows that
this one was identified by corroboration.

## Consequences

- A read-only rerun for 9107: the Digigra image is installed, vouched for by either the Moodyz or the DAS image.
- With only one reference, point 1 doesn't apply: then passing against one reference is already enough (ADR-0056 point 2).
- The fingerprint gains a criterion version segment (`video count:alias count:r2`, `MATCH_RULE`). Old markers no longer match at all, so each actress in the backlog missing an image
  or with a cover face crop installed is compared once more under the new criterion, including the 19 that ADR-0056 estimated as "compared, but none passed".
  When the identification criterion changes again later, just increment `MATCH_RULE`.
