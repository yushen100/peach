<!-- translated-from: docs/zh-CN/adr/0108-nfo-verification-and-reviewed-overwrites.md sha256:7a59acc92f5a -->

# ADR-0108: Local NFO verification and overwrite review

**English** · [简体中文](../zh-CN/adr/0108-nfo-verification-and-reviewed-overwrites.md)

- Status: Accepted
- Date: 2026-10-17
- Revised by: [ADR-0139](0139-verification-differences-settle-by-rule.md) ("overwriting existing values requires review": verification differences settle by deterministic criteria, and only what the criteria can't decide, plus cases where the NFO and the head-of-chain source disagree, still go to a person)
- Basis: The user asked to read local NFOs first while still querying sources during scan scraping; filling gaps needs no review, and overwriting existing values requires review.

## Decision

An NFO is a local metadata source; the file existing doesn't mean the metadata is complete, correct, or in Peach's field format. Processing tasks first read and normalize the local fields, then verify the online metadata through the existing source chain. Source success caches and missing caches stay in effect and are queried again after they expire.

Valid local fields fill empty fields first; fields that are missing or invalid in the NFO are filled from online sources by the existing identity and normalization rules. When the XML can't be parsed, the root element isn't supported, or the content's code conflicts, the problem is recorded and the whole NFO isn't used as field evidence for that video; when the video's code can still be confirmed, the online query continues. Invalid dates are ignored by the existing date normalization entry point.

In NFO verification, results identical to existing values don't take up the review queue. Different values keep their source, original text snapshot, and an overwrite review marker; neither official sources nor local NFOs can bypass review to overwrite directly. On first processing, local fields can fill empty fields, and online differences are kept as items pending review at the same time. When a person picks a source, the candidate identities shown in that group are recorded; the same candidates don't require judgment again, and if a source value changes, it's reviewed again through the existing candidate expiry mechanism.

This decision revises "NFO fields don't take online candidates" in ADR-0029, and the head-of-chain automatic overwrite rule of ADR-0038 within the scope of NFO verification. It doesn't affect the existing source policy for videos without a local NFO, and doesn't change video identity checks, manual ownership protection, or authorization for real ledger writes.

## Verification

Isolated ledgers generated from temporary videos, NFOs, source stubs, and migrations cover complete metadata, shared multi-part files, missing fields, invalid dates, damaged XML, different formats, and code conflicts; they check automatic gap filling, overwrites pending review, approved writes, cache reuse, and real revision conflicts. NFO samples from real feedback were not obtained.
