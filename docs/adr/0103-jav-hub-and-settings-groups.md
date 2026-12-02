<!-- translated-from: docs/zh-CN/adr/0103-jav-hub-and-settings-groups.md sha256:b3b391a56498 -->

# ADR-0103: JAV hub and settings groups

**English** · [简体中文](../zh-CN/adr/0103-jav-hub-and-settings-groups.md)

- Status: Accepted
- Date: 2026-10-11
- Revises: [ADR-0050](0050-settings-modal-holds-values-pages-hold-work.md) (settings groups and configuration entry points)
- Relations: JAV subscription identity continues ADR-0047 and ADR-0083.

## Decision

The standalone JAV entry contains **Collection**, **Discover**, and **Wanted**. The collection reuses the existing JAV catalog and search, with the directory's full-width grid, actress / label / tag filters, sorting, and layout tools; the search box at the top handles collection search. Discover reads real metadata from new releases that have been collected but aren't in the library, and matches them by performer signals in the taste records. When nothing matches, it shows the actual empty state and doesn't generate videos or recommendation reasons. Wanted keeps videos you're looking for and their import progress.

Following handles creator and actress subscriptions, source updates, and new releases. The video import list belongs to JAV; source credentials and collection parameters belong to service configuration. Existing links go to the matching section.

**Search torrents** supports searching by code and pasting an existing magnet. It shows the video metadata it found first, then the torrent candidates, and the final action is **Submit download**. Video search and torrent search are separate operations; when there's no video metadata, it doesn't borrow covers or metadata from other videos. Searching doesn't require a download channel to be configured first; submitting a download is still constrained by channel configuration and ledger write permission.

The settings modal stays, divided into **Appearance**, **Playback**, **JAV**, **Search**, and **Content**. Service configuration is a separate navigation entry, isn't a preference group, and doesn't repeat its forms in the modal.

Service configuration is divided into **Library**, **Feeds**, **Downloads**, **Network**, and **Maintenance**. Thumbnail collection belongs to the library; the first collection scope, check frequency, and avatar refresh belong to sources; resource indexers belong to resource search. The local access port belongs to the network section; saving media folders and the port uses the same configuration revision number, and submitting either one keeps the other group's saved values.

**Feeds** provides an entry for collection sources and sign-in status, which opens the existing metadata collection work page to manage source connections, cookies, and sign-in verification. That page's collection tasks and HD cover actions are still done on the work page.

## Copy and paths

Field names and buttons should state their purpose directly. Keep errors, permission limits, restart effects, quotas, and irreversible consequences; connection help and credential file locations expand on demand. Pages don't permanently show internal implementation, calculation scopes, or repeated explanations.

Script default paths read the project configuration, and personal directory preferences are specified explicitly by arguments. Installation identity, protocol ports, and demo paths keep their own meanings and aren't deleted as personal paths.

## Boundaries

This change doesn't migrate the ledger, add recommendation dependencies, download videos automatically, or change account credentials. Page controls reuse BoardUI, the existing settings API, and the query cache; the recommendation scope is limited by collected new releases and existing records.
