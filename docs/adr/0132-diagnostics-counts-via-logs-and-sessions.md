<!-- translated-from: docs/zh-CN/adr/0132-diagnostics-counts-via-logs-and-sessions.md sha256:2f5021941b7d -->

# ADR-0132: Technical diagnostic counts move to logs and sessions

**English** · [简体中文](../zh-CN/adr/0132-diagnostics-counts-via-logs-and-sessions.md)

- Status: Accepted
- Date: 2026-11-03
- Revises: [ADR-0109](0109-opt-in-diagnostics-and-population-research.md) (how version statistics and fault counts are sent: moved to logs and sessions)
- Related: ADR-0109, ADR-0110

## Context

ADR-0109 sent both version statistics and fault counts as Sentry error events. The hosted service bills error events per event, and the free tier has a monthly limit. In practice, the limit was used up within two days of the billing period starting, after which all events were rejected and new faults couldn't be seen either. Events came mainly from three sources:

- One version statistics event per machine per day;
- The same fault on the same machine re-uploaded a "first" event every UTC day, followed by another batch of incremental counts every hour;
- Expected failures that were designed to stay on the local computer were uploaded because the filtering criteria had gaps.

The free tier doesn't provide inbound filtering by version or message, rate limiting per key, or data forwarding, so there's no usable switch on the receiving end; the only option is for the client to send less.

## Decision

Error events only carry diagnostics that need locating: the one with the exception chain and code location, grouped by issue. Counts and statistics move to two kinds of data that aren't billed per event:

1. **Version statistics**: Once a day, send one Sentry log instead (a `log` item, keeping the original version statistics fields as attributes), plus one session aggregate (a `sessions` item, containing only the version and runtime environment, recorded as one normal exit). The session aggregate lets the receiver's Releases page show the share of each version. Sessions aren't in the hosted service's billing categories; logs are billed by bytes, with a quota separate from error events.
2. **Fault counts**: The same diagnostic key (a hash of redacted technical fields, including the version) on the same machine uploads only one error event; later occurrences accumulate on the local computer and are merged into a count log every 6 hours or on normal exit, with the attributes `diagnostic_key`, `occurrence_day`, and the integer `occurrence_count`, so the receiver can sum directly by date and version. When a diagnostic key hasn't occurred again for 7 consecutive days, the local record expires; when it occurs again, one error event is uploaded again. Each machine uploads at most 5 first error events per day, and registers at most 20 new diagnostic keys per day.
3. **Filling gaps in the filtering criteria**: Bad media and read/write errors, file lock contention, SQLite disk and lock errors, media subprocess timeouts, source connection timeouts, 502–504 responses returned deliberately by routes, and pipe write failures after the reader has disconnected all stay on the local computer.

Peach assembles log and session items into envelopes itself, without going through the SDK's log batch processor and session tracking, so the host name, SDK name, and tracing context the SDK attaches by default don't enter the payload. Both kinds of items go through the same transport gate as error events: the local consent version is rechecked before sending, and queued items are invalidated once it's turned off; in test mode, sending is likewise blocked at the final HTTP boundary.

## Costs

- The receiver's issue list no longer reflects occurrence counts; frequency has to be summed by `diagnostic_key` in log queries.
- Log items aren't grouped and don't trigger issue alerts, and the free tier only keeps them for about 30 days.
- The same fault is only reported once per version on one machine, so verifying a fix means checking whether the count logs drop to zero, not just whether the issue gets new events.
- Old versions already installed keep sending at the old pace until users upgrade. If necessary, a new version can switch to a new receiving key, and the old key can be disabled once the new version is widespread.

The consent scope doesn't change: both kinds of data are still controlled by the "Send version stats and error reports" switch, and the field allowlist isn't expanded. [Diagnostics implementation](../dev/DIAGNOSTICS_INTERNALS.md#counts-and-quotas) was rewritten at the same time for the pace and query scope.
