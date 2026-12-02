<!-- translated-from: docs/zh-CN/adr/0110-recommended-diagnostics-choice.md sha256:5816d2e9f7dc -->

# ADR-0110: Technical diagnostics share a recommended option

**English** · [简体中文](../zh-CN/adr/0110-recommended-diagnostics-choice.md)

- Status: Accepted
- Date: 2026-10-18
- Revises: [ADR-0109](0109-opt-in-diagnostics-and-population-research.md) (the choice and default value for technical diagnostics)
- Related: ADR-0109, ADR-0023

## Decision

Version and platform statistics and automatic error diagnostics share the "Send version stats and error reports (recommended)" switch. It's checked by default during installation and first-run setup, and the user can uncheck it or turn it off on the settings page. The server requires both kinds of events to be turned on or off together. When the local computer has no recorded choice, it's on by default; a saved off choice stays in effect, and a damaged record or one with only one kind turned on sends nothing. When a first-run setup request omits the diagnostics option, the local choice is kept.

The install helper process only gathers evidence locally and doesn't send version statistics or error diagnostics, so the install precheck doesn't upload before the final choice is saved. The app process sends according to the local choice, the background queue rechecks the choice version before sending, and turning it off invalidates events waiting to be sent. The field allowlist, deduplication of similar errors, and daily limits follow [Remote diagnostics notes](../dev/DIAGNOSTICS_INTERNALS.md#implementation-constraints-for-remote-diagnostics).

Collection and taste population research stays separate and off by default. The complete field preview, active opt-in consent, field version, separate project, and weekly limit all follow ADR-0109.

This decision revises the choice and default value for technical diagnostics in ADR-0109. Regression tests use a temporary data root and an in-memory SDK receiver to verify on-by-default, unchecking and persistent off, damaged records, queue invalidation, and that the install helper process is blocked from uploading; there are no real ledger writes.
