<!-- translated-from: docs/zh-CN/adr/0173-public-metadata-contributions.md sha256:fb5d03863fdb -->

# ADR-0173: Public metadata contributions enter the seed after separate consent and review

**English** · [简体中文](../zh-CN/adr/0173-public-metadata-contributions.md)

- Status: Accepted
- Date: 2026-11-18
- Revised by: [ADR-0175](0175-community-sharing-participation.md) (settings page interaction: the community program uses a single participation entry)
- Related: issue #768; ADR-0052, ADR-0106, ADR-0117, ADR-0122, ADR-0157

## Context

The existing entity seed is updated explicitly by the maintainer, and taste research only projects the collection and preferences, without keeping field-by-field corrections or evidence. The user asked for reusable public metadata to be collected to reduce repeated scraping; the scope of Chinese localization is only actress names.

## Decision

Public metadata contributions use a separate consent record that's off by default. Before it's turned on, a complete local preview is generated and consent to the purpose is given explicitly; the upload format and consent scope are both 1 in the first version. The existing diagnostics and taste research switches, the instance identifier, and authorization don't change. New purposes aren't derived from existing authorization.

The contribution projection only reads existing public video fields, field ownership, person source IDs and collection facts, controlled tags, tag mappings, public cover references, manual crops bound to an image digest, explicit not-listed results, and the most recent source checks. Metadata site errors, timeouts, rate limiting, and not-listed results are stored separately; when there's no duration, it stays missing and isn't estimated. Videos, image bytes, file names, paths, credentials, ratings, and viewing records aren't collected, and no new network requests or media traversal happen for contributions. Values that can't be projected safely count toward the omitted total, and when a whole snapshot exceeds the limit, no truncated fragment is sent.

Chinese names for actresses use an active contribution entry that records a verifiable public person ID, the original stage name the source already has, the Chinese name, and the language. The user can attach public reference links, but the public seed still requires the maintainer to give a review reference. Choosing a display name, custom nicknames, and arbitrary manual aliases don't automatically become public translated-name contributions. A submission only creates a local candidate waiting to be shared, and it's sent only with the separate authorization for public metadata contributions.

Transport reuses the existing separate research receiving project, compact JSON, standard library gzip, the Sentry SDK, and the final transport gate. At most one actual send happens per UTC calendar week, and re-enabling doesn't reset the count. The authorization generation is checked right before the final send; failures and unknown results aren't resent in the same week, while preparation failures can be prepared again. HTTP acceptance, attachment retention, human review, and adoption into the public seed are different states.

After downloading attachments, the maintainer imports them into a private SQLite archive. For each installation, the latest one received each week is kept, and summaries only take the latest week of each installation; duplicate values from the same installation aren't counted twice. Identical fields and values merge their support counts, while keeping the source domains, the number of manual submissions, conflicts, and the original private attachments. The number of installations doesn't equal the number of people, and the number of source domains doesn't guarantee independent evidence. There's no entry point for automatic approval by vote count.

Only after the maintainer gives a reference and reason for each item can `resources/seed/metadata.json` be exported. The public package doesn't carry contributing instances or private support counts; revisions increase and explicit withdrawals are kept. Removing an item doesn't prove it was wrong; a precise withdrawal must name the published assertion. Runtime resources are distributed through the existing unified packaging manifest, with no new remote updater or dependency.

Actress name display is still a read-only projection, requiring a public ID match, no local identity conflict, and a matching original stage name; personal display names, original aliases, and video credits aren't rewritten because of it. Video metadata lands through the existing candidates, field ownership, and source policy, and the public package doesn't pose as the publisher. Sufficient required metadata can short-circuit external queries, and an explicit re-scrape bypasses the public package. Tag mappings keep local decisions first; crops are only reused for covers whose image digest and size are both identical, and local manual crops are kept.

A withdrawal immediately stops further use of the corresponding package items, and public video candidates from old revisions no longer take part in settlement. Ledger fields already written and personal changes aren't deleted by the read projection; withdrawing a batch that has already landed uses the existing review and rollback entry points.

## Acceptance

Regression tests on temporary data cover off by default, separate authorization, preview expiry, the transport gate after turning off, the cross-process weekly limit, transport receipts, refusal of private values, deduplication of repeated installations and across weeks, conflicts, per-item evidence requirements, withdrawal, same name with different identities, protection of manual names, invalidation of old candidates, continued scraping for missing fields, and image fingerprint mismatches.
