<!-- translated-from: docs/zh-CN/adr/0157-diagnostic-instances-and-research-receipts.md sha256:93ecd3b33519 -->

# ADR-0157: Random diagnostic instances and research snapshot receipts

**English** · [简体中文](../zh-CN/adr/0157-diagnostic-instances-and-research-receipts.md)

- Status: Accepted
- Date: 2026-11-11
- Related: ADR-0110, ADR-0132, and issue #592

## Context

Diagnostics need to observe version upgrades and the affected scope per instance. Research snapshots need to tie together three stages, local preparation, the transfer response, and maintainer archiving, and keep analyzable samples within the receiving service's retention period.

## Decision

### Diagnostic instances

The version stats and error diagnostics switch is kept. When it's on, a random UUID is generated automatically and persisted in the local diagnostics choice file. After an upgrade, it's generated when the first diagnostic report is prepared, and an existing off choice stays in effect. Turning it off removes the local identifier, and turning it on again generates a new value. The tray and child services share the same value through a file lock.

`diagnostic_instance` goes into daily contact, error events, and failure count logs. Research keeps using its separate `research_instance`. The instance identifier is used together with the program version for upgrade path and failing instance analysis. Statistics explanations use instances and instance-days as units.

Browser failures add the browser brand, major version, and broad client system category, while the server host environment keeps its separate fields.

### Failure counts

Count logs carry `count_schema=2` and include every occurrence that passes filtering and the registration limit, including the occurrence that corresponds to the first locating event. The first event is subject to the daily event limit, and count logs can be sent independently. Statistics sum by diagnostic key, actual UTC day, and version.

Existing aggregate files convert their committed counts on first read, adding the one occurrence that used to be carried only by the first event. A migration marker makes the conversion run only once. The diagnostic key calculation excludes technical instance identifiers, so the same technical failure can be matched across instances.

### Research evidence

The research upload format is 6, and the consent scope version is 5. The upload format and the consent scope are managed separately, and existing valid opt-in records for formats 5 and 6 keep the original research instance and authorization record. Manual tags and favorite tags are limited to canonical names in the existing content vocabulary. The receiving check verifies the vocabulary again.

Each preparation records a random snapshot ID, the raw byte count, the gzip byte count, preparation and delivery state, and a bounded failure reason. Send events carry the same snapshot ID and size. The daily participation log includes snapshot evidence for the current authorization and the current week, and opt-out contact keeps a minimal payload. The settings page shows the snapshot ID, size, and transfer state.

HTTP 2xx means the receiving end accepted the request. Attachment download, field validation, and archiving results make up the later retention evidence. Compact JSON and standard-library gzip keep the existing implementation, with limits of 100 MiB raw and 18 MiB compressed.

### Maintainer archiving

`research_archive` uses an explicitly specified private directory and a separate SQLite database, importing the downloaded gzip originals. Source events provide the receive time and the research instance tag. For each instance and UTC week, the copy with the latest receive time is kept, with ties ordered stably by content digest. Old attachments without an instance count as separate samples by original digest.

Summaries compute video holdings, rating histograms, preference groups, and coverage denominators from each instance's latest weekly snapshot. The original program version is recovered from `payload.peach`. Old samples without an instance use a separate denominator. Summaries are written to a fixed private file. Instance deletion and retention cleanup dry-run by default, and only after explicit execution do they act on the archive database and the generated summaries. Downloaded source files are managed separately by the maintainer.

### Receiving end and release

The next release build reads the new error DSN. Once the new version's locating events, version logs, and count logs have passed acceptance on actual receipt, the old error key is disabled, cutting off sends from old clients. The key switch and the organization's billing quota are verified separately.

The error project and the research project add server-side geo data scrubbing rules that remove `user.geo`. Subscription period, migration time, and the reasons for overages are recorded from the receiving service's actual evidence.

## Upgrade and acceptance

- Old diagnostics opt-in records generate a random instance when the first report is prepared, and existing diagnostic aggregates are converted by count version.
- Valid opt-in records for formats 5 and 6 are recognized directly, keeping the original research instance, authorization record, daily contact, and weekly transfer count. Expanding research data categories or purposes requires renewed consent through the preview. Historical schema 4 and 5 attachments can still be imported into the archive.
- Regression covers turning off and back on, old count conversion, browser field projection, the receipt allowlist, historical attachments, idempotent import, concurrent deduplication, and explicit deletion.
- Release artifacts and actual retention acceptance on the receiving end are bound to the next release, and the issue stays open.
