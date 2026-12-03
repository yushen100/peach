<!-- translated-from: docs/zh-CN/adr/0113-population-library-projection.md sha256:6e3d1ea0a765 -->

# ADR-0113: Collection projection for population analysis

**English** · [简体中文](../zh-CN/adr/0113-population-library-projection.md)

- Status: Accepted
- Date: 2026-10-19
- Related: ADR-0109, ADR-0112

## Decision

Research targets the population's video collection coverage, rating distribution, explicit feedback, and preferences such as people. The field contract is `4`, and consent must explicitly correspond to this contract.

The per-video list only keeps the canonical ID and the user signals that actually exist. Copies with the same ID are merged, and entries without an ID only take part in local group summaries. Performers, creators, labels, series, manual tags, decades, and durations are expressed as distributions of favorites, likes, dislikes, views, and ratings; videos with an ID and entries without an ID are counted separately, and entities the user actively favorited are marked separately. Technical tags, automatically scraped tags, complete per-video metadata, and inferences from browsing behavior aren't part of the projection. For detailed fields and deduplication rules, see [DIAGNOSTICS.md](../dev/DIAGNOSTICS_INTERNALS.md#collection-and-taste-population-research).

Separate off-by-default, complete fields and local preview, explicit consent, a separate Sentry project, the weekly limit, the transport allowlist, and the gzip boundary still apply. Changing the field version invalidates existing consent, and the user can view the projection and choose again. Video combinations and ratings may still be linked, and removing direct identifiers doesn't guarantee anonymity.

The projection only reads the ledger and doesn't read browsing history or write caches. Population statistics must distinguish owning a video from actively liking it, rated from unrated, with ID from without ID, and weekly cumulative snapshots from new events. Analysis on the receiving end is a separate consuming process; receiving Sentry attachments doesn't by itself produce business aggregate dashboards.
