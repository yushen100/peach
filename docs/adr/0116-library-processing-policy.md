<!-- translated-from: docs/zh-CN/adr/0116-library-processing-policy.md sha256:d213d87e8ab6 -->

# ADR-0116: Library source colors and processing policy

**English** · [简体中文](../zh-CN/adr/0116-library-processing-policy.md)

- Status: Accepted
- Date: 2026-10-22

## Context

Libraries differ widely in how organized they are. Some already have NFOs and covers filled in by an organizing tool, so filling in online only uses traffic and may replace local images with external results; others have no metadata at all and depend on filling in online. The previous approach only had the global switch `metadata_only` (which only controls contact sheet previews) and couldn't distinguish between libraries.

Cards also had no way to distinguish sources. The source type (local, 115, PikPak) can't serve as identity: one type can have several libraries.

## Decision

Source color and processing policy are both library-level attributes, stored in `media.library_catalog.<library_id>` from ADR-0115:

- `color`: The key name of an interface accent color; empty means no color. The backend only validates the format, and the interface looks up the color value by key name.
- `policy`: `auto` (fill in automatically), `local` (use only local metadata), or `custom` (custom). `auto` is the default and isn't written to the configuration.
- `stages`: Present only for `custom`, comma-separated, with values `probe` (read video info), `metadata` (fetch metadata online), `cover` (fetch covers online), `people` (fetch person images online), and `preview` (generate contact sheet previews).

What the three options mean: **Fill in automatically** does every step; **Local only** keeps reading video info and generating previews but skips the three online steps; **Custom** only does the selected steps. All three read the local NFO and images in the same directory first, and damaged NFOs, code conflicts, and unreadable images are reported as usual.

The processing flow only looks up the policy by the video's root directory at existing checkpoints, without starting a new mechanism. Reading video info is skipped per root directory; metadata and covers skip asking external sources per video; contact sheets are skipped per video; person metadata and entity follow-ups aren't dispatched at all in a round when no library allows `people`. Scheduled scans, incremental imports, and retries all go through `process_library`, so they all follow it.

The interface's library list comes from `/api/libraries`, which the shell requests on every load, and card source colors read the same data without another request; the local computer only caches the last colors to paint the first screen, and the server is authoritative.

## Follow-up work

The following behavior isn't implemented yet; it will be added in later changes and this document updated:

- "Skip this time / Always skip": skipping this time only affects the current task and persists when it resumes; always skipping is written to the corresponding library.
- Steps skipped by policy show as "Skipped", don't count as failures, and don't enter automatic retries; once re-enabled, they can be run to catch up.
- Traffic, disk, and progress estimates exclude skipped steps.
- Person images are broken down by the library the person belongs to: people who only appear in libraries that don't allow `people` don't get avatar or metadata follow-ups.
- Candidates, shape judgment, and the keep threshold for local covers are adjusted for **Local only** (the local cover approach is recorded separately).

## Costs

The policy is projected by root directory, so it changes when a video's root directory ownership changes. Custom policies have many step combinations, so the interface only expands the step list when Custom is selected.
