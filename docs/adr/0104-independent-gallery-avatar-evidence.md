<!-- translated-from: docs/zh-CN/adr/0104-independent-gallery-avatar-evidence.md sha256:4e07f130325c -->

# ADR-0104: Independent corroboration in avatar galleries

**English** · [简体中文](../zh-CN/adr/0104-independent-gallery-avatar-evidence.md)

- Status: Accepted
- Date: 2026-10-11
- Revises: [ADR-0062](0062-gallery-pictures-vouch-for-each-other-without-a-cover.md) (the scope where gallery corroboration applies)

## Basis

The Moodyz original image of `浅野こころ` is 600×783 and the S1 original is 564×720; both meet the standard avatar size. The SFace cosines of the two photos against the `SNOS-301` cover crop are 0.326 and 0.304, below 0.363; the two gallery photos score 0.4587 against each other, which meets the same-person criterion for different sources and different photos. The identity of an automatic cover crop is unverified, so it can't be the only reason to reject independent gallery evidence. The local read-only reproduction record is in the data root at `review/asano-avatar-audit.json`.

## Decision

The gallery first identifies a person by cover reference and three-way corroboration; when no match is obtained, it goes on to identify the person by the gallery's own independent evidence. Gallery corroboration must come from two different directories and two different photos, with a cosine that reaches the official threshold and stays below the near-duplicate threshold, and it must be the majority among all candidates with extractable faces. The size threshold, source order, and manual choice protection still hold, and no independent corroboration conclusion is produced when the model is unavailable.

The source record for independent gallery corroboration uses an empty `covers` and `required=0`, and also saves, through `unmatched_covers`, the unmatched cover codes, asset IDs, and the score of each gallery candidate. These don't count as match evidence. `MATCH_RULE=8` is included in the entity fingerprint so that automatic cover fallbacks can be rechecked under the current rules. Installed manual avatars are kept.

## Affected surfaces and acceptance

- Data and contracts: No schema or ledger source-of-truth field changes; the source sidecar gains optional evidence fields, and public API fields don't change.
- Pages and viewports: Page structure, the change-avatar action, and the responsive layout don't change; background image selection shares the avatar install entry point.
- Reverse states: Manual image changes and candidate history are kept, and an automatic cover can be replaced by a gallery portrait that meets the identity criteria.
- Regression: Gallery majority corroboration when the cover doesn't match, profile images, rejecting minority candidates, rejecting near duplicates, model unavailability, and manual avatar protection.
- Reuse: Keeps OpenCV SFace, `match_gallery`, and `_gallery_agrees`; no new dependencies and no changes to recognition thresholds.
