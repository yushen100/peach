<!-- translated-from: docs/zh-CN/adr/0070-small-faces-are-enlarged-before-matching.md sha256:25992f295a62 -->

# ADR-0070: Small faces are cropped and enlarged before matching

**English** · [简体中文](../zh-CN/adr/0070-small-faces-are-enlarged-before-matching.md)

- Status: Accepted
- Date: 2026-09-25
- Revises: [ADR-0056](0056-gallery-avatars-are-matched-by-cover-faces.md) ("faces are detected on the whole image, aligned, and then features are extracted": small faces are cropped and enlarged before matching)

## Context

Small faces in the original image make the positions of the five landmarks unstable, which affects alignment and feature extraction. Cropping and enlarging first, then detecting landmarks, reduces the effect of the original image's pixel scale on localization.

## Decision

**1. Small faces are cropped and enlarged.** `FaceEmbedder.embed` still detects faces on the whole image first; when the main face is narrower than
`SMALL_FACE_PX` (120px) in the original image, a square of `FACE_CROP_SPAN` (2.0) times the face box is cropped around the face,
enlarged with INTER_CUBIC to `FACE_CROP_SIDE` (480px), and detection, alignment, and feature extraction are redone on it. Only this one result counts;
it doesn't take the higher of the whole-image and cropped results: taking the higher would give every small face an extra chance to pass the threshold, and false matches would rise with it.

**2. If nothing is detected in the crop, the whole-image result is used.** When no face with landmarks can be detected in the enlarged square, the whole-image result is used,
so a failed crop doesn't turn an image that could be compared into one that can't.

**3. The threshold doesn't change.** It's still SFace's official 0.363. What changes is the image fed to the model, not the decision line.

**4. Criterion version.** `MATCH_RULE` goes up to 5, and actresses in the backlog missing an image are each compared once more with the new features.

## Basis

Parameter comparisons and per-sample results are kept in private verification records outside the repository; the execution parameters and decision boundaries are kept here.

It wasn't changed to "does the whole image look alike". Whole-image similarity looks at background, clothing, and composition; two people in the same studio with the same styling would be taken as one,
and it can't give a criterion that can land. Doing that would need another model and a set of samples with ground truth, which this library doesn't have at present.

## Consequences

- After an avatar is obtained from a small image as a last resort, it's replaced per point 3 of ADR-0066 when a sharper candidate of the same person appears.
- Small faces in full-body shots and group photos each get one more face detection and one 480×480 resize; the extra time per avatar follow-up round is on the order of milliseconds.
