<!-- translated-from: docs/README.md sha256:8662700ab9e4 -->

# Peach documentation

This is a map of the repository documentation, grouped by who you are. Each document is written for one kind of reader. For the project introduction and downloads, see the [README](../../README.md). For task-based help, see [peach.video/help](https://peach.video/help/). 简体中文: [docs/README.md](../README.md).

| What you want to do | Where to start |
| --- | --- |
| Install and use Peach | [Windows](deploy/INSTALL_WINDOWS.md), [macOS](deploy/INSTALL_MACOS.md), [Docker / NAS](deploy/DOCKER.md), [Running from source](deploy/INSTALL_SOURCE.md) |
| A video gets no metadata | [Supported sources](guide/SOURCES.md) |
| A page doesn't open, or you want to report a problem | [Troubleshooting](guide/TROUBLESHOOTING.md), [Diagnostics and data sharing](guide/DIAGNOSTICS.md) |
| Change code or open a PR | [Contributing to Peach](../../CONTRIBUTING.md), [Getting started with development](dev/DEVELOPING.md) |
| Understand why it's designed this way | [Architecture overview](dev/ARCHITECTURE.md), [Decision record index](adr/README.md) |

## Using Peach (`guide/`)

For people who use Peach: how features work and what to do when something goes wrong.

| Document | Contents |
| --- | --- |
| [Supported sources](guide/SOURCES.md) | Which sites metadata and covers come from, what each needs configured, and what to check when nothing is found |
| [Custom metadata sources](guide/CUSTOM_SOURCES.md) | Connect your own metadata API |
| [CloudDrive configuration and tuning](guide/CLOUDDRIVE.md) | Mount 115, PikPak, and other cloud drives |
| [SMB media sources](guide/SMB.md) | Add NAS shared folders |
| [Local downloads](guide/LOCAL_DOWNLOAD.md) | Hand magnet links to qBittorrent |
| [Resource search configuration](guide/RESOURCE_SEARCH.md) | Configure magnet and resource indexers |
| [External players and VR](guide/EXTERNAL_PLAYERS.md) | Open videos in an external player |
| [Directory browsing](guide/DIRECTORY_BROWSING.md) | Browse the collection by folder |
| [Add JAV from the browser](guide/JAV_BROWSER.md) | Add videos directly on metadata sites with a userscript |
| [JAV discovery and Wanted](guide/JAV_DISCOVERY.md) | Get recommendations by taste, and use the Wanted list to search for downloads on a schedule |
| [Interface: notifications, the guided tour, and customization](guide/INTERFACE.md) | Notifications with browser and desktop alerts, the guided tour, how to use the toolbar, navigation, table columns, drag-to-select, context menus, and find boxes, and where these settings are saved |
| [Rosters](guide/ROSTER.md) | Create performers, studios, series, agencies, and tags; assign videos by search or folder; edit names, aliases, descriptions, and images |
| [Managing tags](guide/TAG_MANAGEMENT.md) | Merge, rename, and hide tags |
| [Taste](guide/TASTE.md) | Which records the taste profile reads, and how to import browser history |
| [AI features](guide/AI.md) | Connect an AI service, use the AI Assistant for help, search, and library tasks, and what is sent to the AI service |
| [Diagnostics and data sharing](guide/DIAGNOSTICS.md) | Feedback options, what a diagnostic report contains, optional telemetry, and how to turn it off |
| [Troubleshooting](guide/TROUBLESHOOTING.md) | Pages that don't open, settings file errors, database recovery |

## Installing and running (`deploy/`)

For people who install Peach on their own machine or NAS.

| Document | Contents |
| --- | --- |
| [Windows installation and first use](deploy/INSTALL_WINDOWS.md) | Installer, first-time setup, updates, and uninstalling |
| [macOS installer](deploy/INSTALL_MACOS.md) | Installing, first launch, updates, and uninstalling |
| [Docker deployment](deploy/DOCKER.md) | NAS and container deployment, paths, hardware transcoding, updates |
| [Running from source](deploy/INSTALL_SOURCE.md) | Start from source with uv |
| [Daily use and maintenance](deploy/OPERATIONS.md) | First-time setup, scanning, playback and transcoding, organizing files by template and rolling back, storage, backup and restore |
| [Configuration reference](deploy/CONFIGURATION.md) | Settings file, path mapping, environment variables, command line |
| [Network access](deploy/NETWORK_ACCESS.md) | Access addresses, certificates, IPv6, access from the internet |
| [Security policy](../../SECURITY.md) | Access password and token rules, network exposure boundaries, vulnerability reporting |

## Development (`dev/`)

For contributors who change code. For project terms, see the [Glossary](dev/GLOSSARY.md).

| Document | Contents |
| --- | --- |
| [Getting started with development](dev/DEVELOPING.md) | Set up the environment, run Peach, rules to follow when changing code, commits and PRs |
| [Architecture overview](dev/ARCHITECTURE.md) | What parts Peach is made of, how data flows, and what it explicitly doesn't do |
| [Codebase map](dev/CODEBASE_MAP.md), [Code search guide](dev/CODE_SEARCH.md) | Find source entry points and their tests by capability |
| [Testing](dev/TESTING.md), [Test runner](dev/TEST_RUNNER.md) | Test entry points and how to write tests; the runner's internals |
| [Dependency and reuse policy](dev/DEPENDENCY_POLICY.md) | When to add a dependency, what must be reused, and what must be built in-house |
| [Documentation and interface copy](dev/WRITING.md), [Interface text and translation](dev/I18N.md) | Where documents go and how to write them; the Chinese and English workflow for interface text |
| [Glossary](dev/GLOSSARY.md) | Definitions of internal project terms |

Frontend and interface:

| Document | Contents |
| --- | --- |
| [Frontend structure and development](dev/FRONTEND.md) | How the frontend is built up, shared state, builds, and adding pages |
| [Page routes](dev/ROUTES.md), [API reference](dev/API.md) | Page routes and `/api/*` conventions |
| [Design guidelines](dev/DESIGN_GUIDELINES.md) | Why the interface works the way it does, and what counts as good |
| [Interface component contracts](dev/UI_COMPONENT_CONTRACTS.md) | Which component to use and how each state looks |
| [BoardUI mapping](dev/BOARD_UI.md) | The BoardUI entry for each control, and intentional differences |
| [Interface preview for acceptance](dev/UI_PREVIEW.md) | Start an interface preview for someone to confirm |
| [Guided tour](dev/ONBOARDING.md) | How the tour center is implemented and maintained |

Metadata fetching and media:

| Document | Contents |
| --- | --- |
| [Writing a source parser](dev/PARSER_CONTRACT.md) | Parser interface, failure categories, registration, and tests |
| [How the source chain works](dev/SCRAPING_INTERNALS.md) | Content categories, when to stop, rate limiting, and caching |
| [Names, identities, and codes](dev/IDENTITY.md) | Canonical names and aliases, merging, code recognition |
| [Avatars and logos](dev/AVATARS_AND_LOGOS.md) | Sources and compositing rules for avatars and studio logos |
| [Cover framing and official covers](dev/COVER_ARTWORK.md) | Cover cropping and how official covers are used |
| [Follow sources](dev/FOLLOWS.md) | Which sources the follow feature reads, and how it removes duplicates |
| [Runtime internals](dev/RUNTIME_INTERNALS.md) | First-time setup, long-running tasks, storage limits, automatic processing after upgrades |
| [Diagnostics implementation](dev/DIAGNOSTICS_INTERNALS.md) | Diagnostic package format and implementation constraints for remote diagnostics |
| [Media cache](dev/MEDIA_CACHE.md), [Timeline previews](dev/VIDEO_PREVIEWS.md) | How remote media is cached locally; which existing preview files the progress bar recognizes |
| [CloudDrive official API integration](dev/CLOUDDRIVE_API.md) | Interface conventions with CloudDrive |
| [Entity fact seed](dev/SEED.md), [Demo dataset](dev/DEMO_DATASET.md) | The bundled metadata pack; generating a small demo collection |
| [Stash legacy data](dev/STASH.md) | Known issues with data migrated from Stash |

## Maintenance (`maintain/`)

For maintainers: releases, builds, and handling issues. Regular contributors don't need to read this.

| Document | Contents |
| --- | --- |
| [Releasing](../maintain/RELEASING.md), [Building installers](../maintain/BUILDING.md) | Versioning, signing, and publishing; Windows and macOS builds |
| [Triage and labels](../maintain/TRIAGE.md), [Project board](../maintain/PROJECT_BOARD.md) | Handling issues and PRs; board sync rules |
| [Adopted community patches](../maintain/ADOPTED_PATCHES.md) | Community patches adopted in part or rewritten |
| [README maintenance](../maintain/README_MAINTENANCE.md) | README scope, verification entry points, and boundaries for public assets |
| [Maintainer harvest scripts](../maintain/HARVESTS.md) | Handbook for one-off fetching and cleanup scripts |
| [Metadata pack releases](../maintain/SEED_RELEASE.md) | Export, review, and publish the metadata pack |
| [Telemetry and feedback backend](../maintain/TELEMETRY_BACKEND.md) | Sentry, PostHog, and feedback receiver configuration |
| [Local runtime instance](../maintain/LOCAL_RUNTIME.md) | Restart and maintenance scripts for the maintainer's local instance |

## Decisions, licenses, and more

| Document | Contents |
| --- | --- |
| [Architecture decision records](adr/README.md) | Index of all ADRs, grouped by topic |
| [Third-party components and licenses](../../THIRD_PARTY_NOTICES.md) | Open source components and assets used, and their licenses |
| [Names and marks](TRADEMARKS.md) | Usage policy for the Peach name and icon |
| [Changelog](../../CHANGELOG.md) | Changes in each version |
| `reference-snapshots/` | Evidence records for interfaces and protocols and snapshots of upstream originals, registered in `reference-sources.json` |
