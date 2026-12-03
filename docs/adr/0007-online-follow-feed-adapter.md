<!-- translated-from: docs/zh-CN/adr/0007-online-follow-feed-adapter.md sha256:92d88f7b5089 -->

# ADR-0007: Online follow updates first reuse the RSS/Atom protocols

**English** · [简体中文](../zh-CN/adr/0007-online-follow-feed-adapter.md)

- Status: Superseded by ADR-0019
- Date: 2026-08-14
- Notes: The boundary principles still apply
- Superseded by: [ADR-0019](0019-site-follow-connectors-and-variant-grouping.md) (site connectors replace the implementation choice of `FeedAdapter`; boundary principles such as going online only on explicit calls, conditional requests, and candidates carrying their provenance are inherited by the connectors)
- Supersession note (added 2026-08-29): the **implementation choice** in this ADR has been overturned. ADR-0019 records that none of the seven actual sources tested provided a feed, and site connectors replaced `FeedAdapter`. On the same day, `FeedAdapter`, `FeedSnapshotStore`, their dedicated DTOs, and the `feedparser` dependency were deleted; `follow.py` only keeps the error types and utility functions that the connectors and the storage layer still use. The following **boundary principles still apply and are inherited by the connectors**: go online only on explicit calls, conditional requests and bounded reads, no credentials embedded in URLs, raw evidence written only once, and candidates carry their provenance and never write source-of-truth fields directly. When reading the body, read "`FeedAdapter` is responsible for" as "the connector is responsible for".

## Context

Peach lists online follow updates as a formal capability, but there is no connector yet. Starting directly from site HTML, private APIs, or browser state would couple volatile site structure, authentication, scraping, and ledger writes together.

## Decision

- The first kind of follow connector reuses the public RSS 2.0/Atom protocols, and `FeedAdapter` outputs stable candidate DTOs for all of them.
- Network requests can only be triggered by explicit calls; service startup, health checks, and ordinary browsing never go online automatically.
- The adapter supports ETag/Last-Modified conditional requests, a 15-second timeout, bounded reads of 5 MiB, and media candidates from RSS enclosures and Atom enclosures.
- URLs are only allowed as absolute HTTP(S) addresses without embedded credentials; credentials must not be written into URLs, logs, or the ledger.
- The adapter only discovers candidates and does not automatically write ledger truth. `FeedSnapshotStore` stores immutable raw responses and normalized sidecars in `peach-data/sources/follow`, and the conditional request cursors in `peach-data/state/follow`; later writes go through an import boundary with source/provenance/review.
- Sites without feeds get their own connectors later; site-specific HTML rules must not be stuffed into the generic feed adapter.

## Consequences

Peach gets its first testable, loosely coupled online follow boundary and reuses mature protocols; concrete feed configuration, scheduling, and reviewed import still need to be implemented in the next phase. No follow requests have been sent to real sites so far, and the ledger has not been changed.

## Rejected alternatives

- Polling all sources automatically when the service starts.
- Scraping with browser cookies or with account names and passwords embedded in URLs.
- Creating or overwriting assets directly from parsed results.
- Introducing a separate scraping service or message queue for the first connector.
