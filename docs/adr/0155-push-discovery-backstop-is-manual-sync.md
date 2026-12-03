<!-- translated-from: docs/zh-CN/adr/0155-push-discovery-backstop-is-manual-sync.md sha256:ce3c5a1f1dea -->

# ADR-0155: Files missed by push discovery are filled in by manual sync, with no scheduled full scan

**English** · [简体中文](../zh-CN/adr/0155-push-discovery-backstop-is-manual-sync.md)

- Status: Accepted
- Date: 2026-11-08
- Revises: [ADR-0041](0041-new-files-are-pushed-in-scanning-is-the-backstop.md) (point 7 is superseded: the app never had a scheduled full scan, and missed files are filled in by "Sync new files")

## Context

Point 7 of ADR-0041 says "missed pushes are filled in by scheduled full scans; scanning runs as usual and is still the guarantee that the ledger matches the disk." The full-library review on 2026-11-08 checked the implementation: the app has no scheduled scan job at all; background scheduling only covers automatic updates, follow fetching, upgrade repairs, and task recovery, and there's no external scheduled task on this machine scanning for it either. In other words, this guarantee hasn't existed since ADR-0041 was implemented, yet `docs/deploy/OPERATIONS.md` and `docs/guide/CLOUDDRIVE.md` kept describing it.

The same review also found that push discovery's pending items lived only in memory, so whenever the service restarted, paths already received and still waiting for the file to finish writing were lost. This was changed in #506 to persist to disk (`push-discovery-pending.json`), so registration continues after a restart.

The cost of a scheduled full scan itself hasn't changed: `A:` and `B:` are CloudDrive mounts, every directory listing is a network request, and this machine once misjudged this, with one traversal reading 167 GB. That's exactly why ADR-0041 pinned the scan frequency at "not often".

## Decision

**1. No scheduled full scan.** Files missed by push discovery, the kind lost to event storms, to CloudDrive2 pushing into nothing while Peach was stopped, or to a misconfigured prefix table, are filled in by the user clicking "Sync new files" in the interface. It only enumerates directories and skips per-file attribute reads for known paths, so it's much lighter than full-library maintenance.

**2. What can fill itself in does so first.** Received pushes are persisted to disk before registration, and work continues after a restart (#506); paths that time out waiting for the file to finish writing are still given up, left for "Sync new files".

**3. Documentation describes the actual behavior.** The operations and CloudDrive documents no longer claim a scheduled scan as a backstop, and state that files added while Peach was stopped or pushes were missed need "Sync new files".

## Rejected alternatives

- **Adding a scheduled full scan as ADR-0041 originally intended.** On cloud drive mounts, a single traversal is tens to hundreds of GB of directory listing traffic, so the frequency can only be very low; at once every few days, its gap-filling effect is about the same as the user clicking "Sync new files" once, while taking on an extra unattended high-traffic traversal.
- **Scheduled scans of local disks only.** Local disks already have real-time watchdog subscriptions, and missed events mainly come from the cloud drive side, so scanning only local disks can't fill the part that needs filling.

## Consequences

- There's no longer an automatic guarantee that the ledger matches the disk: when pushes aren't configured, Peach is stopped, or a push is missed, new files only appear after the user clicks "Sync new files".
- No new scheduled jobs and no new cloud drive traffic.
- Bringing back automatic gap-filling in the future requires a new ADR stating the frequency, source scope, and traffic budget.
