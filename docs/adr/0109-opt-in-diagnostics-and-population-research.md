<!-- translated-from: docs/zh-CN/adr/0109-opt-in-diagnostics-and-population-research.md sha256:075e5ed70575 -->

# ADR-0109: Remote diagnostics and population preference research with explicit consent

**English** · [简体中文](../zh-CN/adr/0109-opt-in-diagnostics-and-population-research.md)

- Status: Accepted
- Date: 2026-10-18
- Notes: For the collection details contract, see [ADR-0112](0112-complete-library-sharing.md)
- Revised by: [ADR-0110](0110-recommended-diagnostics-choice.md) (the choice and default value for technical diagnostics)
- Revised by: [ADR-0132](0132-diagnostics-counts-via-logs-and-sessions.md) (how version statistics and fault counts are sent: moved to logs and sessions)
- Related: ADR-0023, ADR-0092

## Decision

Peach uses the hosted Sentry service to receive optional technical diagnostics. Version and platform statistics and automatic error diagnostics are both off by default. The installer, first-run setup, and settings page list the purpose and the fields sent, and the choice is saved on the local computer. Diagnostics reuse the existing error evidence entry point and only project the exception chain, code location, error code, and definite media fault categories; expected failures and generic noise stay on the local computer. Full logs and ZIPs are still exported only when the user chooses to.

Collection and taste population research is a separate feature that's off by default, aimed at the distribution of videos, tags, ratings, and preferences among people who volunteer to take part. The settings page shows the fields and a complete local preview, and it can only be turned on when the user actively checks it and consents. Background reads require both valid consent and a separate receiving project; a change to the field version requires consent again.

Research sends at most one details snapshot per machine within the same UTC calendar week. Video IDs merge file copies, derived preferences reuse the current model, and ratings, cumulative plays, and watch ratios are kept; accounts, device identifiers, cross-period install identifiers, file names, paths, media, and per-item browsing or viewing timelines aren't sent. The details carry a risk of re-identification, so they aren't called anonymous data; population conclusions only represent the volunteer sample, and installs or file counts can't be interpreted as the number of independent users.

Technical diagnostics and research use different Sentry projects; each of the two transports only accepts its own payload, and consent files, limits, and shutdown behavior are independent. Research uses an in-memory JSON attachment and doesn't write a snapshot queue or resend history. Both channels recheck the consent version before sending; turning one off invalidates queued records, and information already sent can't be withdrawn through the local switch. Real data collection has to be chosen by each user in their own deployment, and this development verification only uses temporary data.

## Implementation and cost

Reuse the background HTTP, TLS, protocol, and server-side rate limiting of the pinned official `sentry-sdk`; don't build a separate Workers receiver, storage, and issue viewing backend. SDK automatic integrations, tracing, sessions, logs, and metrics collection are turned off. The local computer additionally keeps the authorization version, period attempts, and error fingerprints, and doesn't write to the real ledger. For specific fields, limits, receiver configuration, and acceptance, see [Diagnostics implementation](../dev/DIAGNOSTICS_INTERNALS.md#implementation-constraints-for-remote-diagnostics).

The two projects still share the plan quota within the Sentry organization: ordinary statistics events and research events both use event quota, and research attachments also use attachment quota. Nothing is sent without a DSN. Real Sentry reception and the population analysis dashboard have to be accepted separately, and a client send attempt doesn't mean the server received it.
