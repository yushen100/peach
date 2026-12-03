<!-- translated-from: docs/zh-CN/adr/0169-javdb-resource-page-fallback.md sha256:9ef51b2e8895 -->

# ADR-0169: Read the video page when the JavDB resource API requires sign-in

**English** · [简体中文](../zh-CN/adr/0169-javdb-resource-page-fallback.md)

- Status: Accepted
- Date: 2026-11-17
- Revises: [ADR-0160](0160-javdb-scraping-falls-back-to-detail-pages.md) (the resource API assumption: read the video page when the resource API requires sign-in)
- Relations: Keeps the account usage scope of [ADR-0166](0166-javdb-background-reads-are-anonymous.md) and the multi-source resource query of [ADR-0168](0168-no-single-source-for-outside-works.md)

## Context

The public magnet link API returns `JWTVerificationError` inside an HTTP 200 response. The web page for the same video can be read normally and clearly distinguishes between existing magnet links and nothing shared yet. The original implementation only provided a web fallback for search and video metadata, so magnet link queries were recorded as source failures.

## Decision

When the magnet link API requires sign-in and the caller provides a web page reader, the code on the video page is checked, and then the magnet link section and a bounded number of comments are read. Historical resource parsing, the existing transport, request budget, host interval, and source cooldown are reused, and pages already read are reused within the same round.

The Wanted resource panel the user opens joins the existing list of account requests. Background tasks continue to follow ADR-0166. When the web page clearly says there are no magnet links yet, a normal empty result is returned. Source refusals, unrecognizable structure, and failed comment reads keep their error status and name the source involved.

The multi-source resource page returns the source page URLs actually obtained. The top of a Wanted card shows a site-name button for each source, with a favicon and an external link. A JavBus video page whose code has been checked can confirm which video that page's magnet links belong to, so forum prefixes and trailing tags in torrent names no longer cause misses.

Main-feature magnet links that were obtained are recorded as `found` through the existing settlement entry point of Wanted lookups. The page syncs the result through the write endpoint, and background lookups also settle existing hits in the cache first. The query GET stays read-only.

## Upgrade

Partially failed caches from older versions keep their magnet link evidence and are marked expired, so the next query fetches again. Existing hits automatically lift On hold and reset the miss count. Both API recovery and source errors are expressed according to the current request.
