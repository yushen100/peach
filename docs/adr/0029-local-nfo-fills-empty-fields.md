<!-- translated-from: docs/zh-CN/adr/0029-local-nfo-fills-empty-fields.md sha256:4dfc8bfecf1a -->

# ADR-0029: Fields from local NFO fill empty fields without review

**English** · [简体中文](../zh-CN/adr/0029-local-nfo-fills-empty-fields.md)

- Status: Accepted
- Date: 2026-09-14
- Notes: The fill-empty boundary is extended by ADR-0033 to fields that already have a value in the ledger; for online checks and overwrite review of NFO, see ADR-0108

## Context

Collection for an existing library first reads the NFO next to the video, then asks r18.dev for what's missing. NFOs are mostly written by scrapers such as JavBoss and Javinizer, which the user has already run once, and they use the original Japanese titles and Japanese stage names.

Testing the standalone package reading a JAV folder on the desktop (`ABW-358`):

- r18.dev's `dvd_id` entry point only gives English: the title is machine-translated (`title_en_is_machine_translation` is true), and actresses only have romanized names;
- Collection still asked r18.dev for all fields, so the title and series each had two candidates, from NFO and from r18dev, one Japanese and one English, which ADR-0025 judged as a disagreement and sent to manual review;
- `local_nfo` isn't in `REGISTERED_SOURCES`, so automatic landing removed it first, leaving only the r18dev candidate; as a result, the English machine-translated value was written into the ledger automatically, while the Japanese value from the NFO needed someone to click it through in review.

Decision: metadata prefers Japanese, and accurate NFOs don't need to be reviewed again.

## Decision

**1. Fields the NFO already provides only take the NFO as their candidate.** Online sources only fill fields the NFO doesn't have; on a rerun, the NFO candidate clears candidates from other sources for the same field.

**2. `local_nfo` counts as fill-in evidence.** `metadata_auto_apply_candidate` lets `local_nfo` candidates through, with the other conditions unchanged: the field is empty, there's a single value after deduplication, the code appears in the file name of every asset under that code, and the field's owner isn't a user decision. `note.rule` records `adr-0029-empty-field-local-nfo`.

**3. r18.dev fills in the Japanese spellings.** After getting the `content_id`, request the `combined=<content_id>` page as well, and assemble `title_ja`, `series_name_ja`, `label_name_ja`, and the first director's `name_kanji` into a `ja` translation; actresses switch to `name_kanji`. Labels still use the English brand name: the label entities in the ledger are `Prestige` and `MOODYZ`, and writing `プレステージ` would create a separate entity. When the combined page can't be fetched, fall back to English.

The NFO identity gate keeps the one collection already had: when the code the NFO reports doesn't match the code in the file name, the whole entry stops and goes to manual review.

## Rationale

- The NFO and the file were put together by the same person, and the code has been checked against the file name, so its evidence for "does this value belong to this video" is no weaker than any online source's.
- The difference between an English machine translation and the original Japanese title is one of spelling, not a factual disagreement; handing it to a person to judge only uses up review.
- Filling empty fields doesn't overwrite anything, so the risk surface ADR-0018 guards against isn't touched.

## Rejected alternatives

- **Adding a "prefer local NFO" switch in settings.** Both values would need their own behavior maintained, and the only result of turning it off would be going back to the Japanese-vs-English review questions above; no user needs that state.
- **Letting NFO values through only after comparing the NFO's duration and release date with online sources.** Online sources often have no data for amateur or delisted videos, so the more useful the NFO, the more it would be held back; duration is also affected by split and merged files, so the misjudgment surface outweighs the benefit.
- **Taking labels in Japanese too.** It conflicts with the canonical names of existing label entities and would first need alias merging at the entity layer.

## Consequences

- Fields covered by the NFO no longer go to manual review; fields the NFO doesn't provide are still handled under ADR-0018/0025.
- `review_decision` contains rows whose `rule` is `adr-0029-empty-field-local-nfo`, and the field owner is recorded as `auto:local_nfo`.
- Values already written by online sources aren't overwritten by the NFO; switching to the NFO value requires a manual change on the detail page or in review.
- Collection makes one more request to r18.dev per video.
