<!-- translated-from: docs/zh-CN/adr/0100-censored-javdb-content-tags.md sha256:bf25201707ad -->

# ADR-0100: Censored content tags prefer JavDB

**English** · [简体中文](../zh-CN/adr/0100-censored-javdb-content-tags.md)

- Status: Accepted
- Date: 2026-10-10

## Context

The user pointed out that the broad `アナル` can't assert anal sex, and asked to prefer accurate community content tags. The `類別` (category) links on JavDB detail pages give the source's original terms, which can share `genre_taxonomy` with Japanese and English source terms. The 32 sample videos and the category index already obtained are used for an offline mapping preview; live source evidence across the whole library and per-asset backfill haven't been done yet.

## Decision

- `metadata-source-policy-v6` orders only the content tags of censored videos: local NFO, JavDB, then the other current sources. JavDB's identity is still community; title, performers, label, series, date, and other video types keep their existing source criteria.
- `アナル`, `Anal`, `Anal Play`, `アナル責め`, `アナルシリーズ`, and `肛門・肛交` map to the existing tag "屁眼" (anal play). Only terms that explicitly mean anal sex map to "肛交" (anal sex). Terms without reliable meaning stay UNMAPPED; the mapped part can settle by criteria, and the unknown part stays in review.
- Specific translated names confirmed by the user enter the canonical vocabulary and filter groups, with occupation, preference, body part, and act expressed separately. "风俗女郎" (sex worker) expresses a role and "风俗店" (sex parlor) expresses a setting; "恋腿" (leg fetish) and "恋乳" (breast fetish) don't infer appearance, and "扶她" (futanari) expresses a fantasy setting. Chinese and English categories are checked against the same link; see [Source term review](../reference-snapshots/javdb-category-translations.md). Source versions, releases, rankings, and fallback categories stay in the original snapshot, and site tags aren't used to assert properties of local files.
- Censored videos missing tags fetch JavDB separately after the required scalars settle, without extending other community queries. Fetching reuses source routing, caching, missing-page memory, cooldown, and timeouts; sources already tried aren't requested again, and failures keep the scalars already obtained.
- Videos that already have tags refetch candidates by code through `scrape_codes`; routine library processing protects existing fields. New JavDB candidates may re-decide old automatic tag decisions, using the real code to verify identity and including the `asset:<ID>:tags` primary key.
- Automatic replacement only removes tag ownership from `javinizer:*` and `auto:metadata-tags@*`, and keeps `manual`, `name`, `stash`, and entity relations. Manual approved values still add new items by union; a higher-confidence candidate can update the flat `filename` projection of the same name while keeping the entity's multi-source evidence. Human judgments, candidate identities, and times are kept. Landing records `metadata-censored-javdb-tags` and `tag_policy=censored-javdb`, and doesn't claim to be an official source.
- Backfilling the real collection requires explicit authorization in the same round, a per-asset preview, a backup, and the official ledger write entry point. Offline source differences can't replace a review of source ownership in the real ledger.

## Verification and impact

Regression tests on a temporary database cover refetching videos with existing old tags, re-deciding automatic decisions, manual union, protecting other ownership of the same name, unknown original terms, and video type boundaries. The source implementation and tests are delivered in the same commit, and the full suite runs once before merging into master. There are no schema, request endpoint, or page layout changes; the ordering, content, and filtering of review candidates follow this decision.

This decision is a bounded exception to ADR-0038 and ADR-0082 for censored content tags; the criteria for other fields and types stay as they are.
