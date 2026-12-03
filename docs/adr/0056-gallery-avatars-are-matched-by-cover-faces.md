<!-- translated-from: docs/zh-CN/adr/0056-gallery-avatars-are-matched-by-cover-faces.md sha256:abab0ccde74d -->

# ADR-0056: When a gallery has several pictures under the same name, identify the person by cover faces

**English** · [简体中文](../zh-CN/adr/0056-gallery-avatars-are-matched-by-cover-faces.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0040](0040-tasks-declare-followups-at-the-end.md) (the "avatar filling criterion" in point 7: when a gallery has several pictures under the same name, identify the person by cover faces)
- Revises: [ADR-0053](0053-followups-dispatch-when-a-run-settles.md) (point 3, "the actress fingerprint")
- Revised by: [ADR-0057](0057-gallery-pictures-corroborate-each-other.md) (point 2, "criterion": two gallery photos can vouch in place of one cover reference)
- Revised by: [ADR-0066](0066-small-gallery-pictures-vouch-and-stand-in.md) ("candidates below the size threshold aren't compared": small gallery images can vouch, and can be installed as a last resort)
- Revised by: [ADR-0070](0070-small-faces-are-enlarged-before-matching.md) ("features are extracted after detecting the face on the whole image and aligning it": small faces are cropped and enlarged before matching)

## Context

The avatar follow-up's (`peach.avatar_followup`) rule for galleries is: install only when exactly one image is found in
gfriends across her entire name chain (canonical name plus aliases) and it passes the size threshold; when several are found, install none and fall back to cropping a face from a cover.

The same person may be collected separately by several gallery directories, and a short single name may match different people. A name alone can't establish a photo's identity; face evidence is needed.

## Decision

**1. Identify faces in the gallery by faces on covers.** Comparison uses OpenCV's SFace (`cv2.FaceRecognizerSF`,
the pinned opencv_zoo model `face_recognition_sface_2021dec.onnx`), from the same package as YuNet, which is used for face detection,
and obtained the same way: placed in `peach-data/tools/sface/`, downloaded on demand, and verified by sha256. The references are faces
cropped from covers of her solo videos (`avatar_cover_face`, the same as the cover face cropping tier), taking the top three by face width.

**2. Criterion.** For both the candidate and the references, take the main face, align it by its five landmarks, extract features, and compute cosine similarity. A candidate must
pass SFace's official threshold of 0.363 against two references to count as her; when only one reference can be cropped, passing against that one is enough.
With three references, passing two is enough. The threshold isn't tuned locally: this library has no sample set with ground truth.

**3. Which one to pick.** Candidates below the size threshold (`acceptable_avatar`) aren't compared; the rest are compared one by one in the gallery's existing order
(`gfriends.quality_key`), the first one to pass is installed, and the rest aren't fetched. Candidates aren't picked by pixel size: the large libraries further back in the gallery have originals of only two or three hundred pixels,
upscaled by AI to over five hundred, so sorting by pixels would let them jump ahead of studio originals.

**4. Fallback.** If the comparison model can't be obtained, she has no solo video cover, no face can be detected on the covers or no features extracted, or no
candidate passes, no gallery image is installed, and it falls back to cover face cropping as before. A run where the model couldn't be obtained isn't recorded in
`followup-attempts`: that run's conclusion depends on whether there was a network, not on her videos and names.

**5. Keep the evidence.** The installed avatar's sidecar gains `face_match` next to the existing source fields: model name, threshold, the number of references that must
be passed, the code, video id, and score for each reference cover, the total number of candidates, and the number actually compared; `source_kind` records
`gallery_face_matched`. Candidate images fetched during comparison are only stored in the gallery cache by URL, not recorded as images fetched for her.

**6. The fingerprint adds the alias count.** The actress fingerprint changes from "video count" to `video count:alias count`. After someone else adds aliases,
the names she can match in the gallery change, and backlog dispatch requeues her. Markers in the old format no longer match at all, so each actress in the backlog
missing an image is retried once.

## Consequences

- When there's only one reference and the face on that cover is blocked by stickers, a mask, or mosaic (common on FC2 covers), a passing score
  is less trustworthy. The sidecar of an installed image carries
  `source_kind: gallery_face_matched` and each reference's score, so these can be filtered out for review and replaced as a batch.
- The larger half without solo covers still can't be installed; resolving them needs other references (such as portraits on official profile pages), which are outside this ADR.
- The SFace model is 37 MB and is only downloaded the first time a comparison is actually needed.
