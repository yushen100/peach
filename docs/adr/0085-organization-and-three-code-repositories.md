<!-- translated-from: docs/zh-CN/adr/0085-organization-and-three-code-repositories.md sha256:4bb2315608fd -->

# ADR-0085: Organization and three code repositories

**English** · [简体中文](../zh-CN/adr/0085-organization-and-three-code-repositories.md)

- Status: Accepted
- Date: 2026-09-30

## Context

The Peach app, the website, and the demo site have different runtime entry points, dependencies, and release targets. The user decided to publish the source of the three projects separately, all hosted under the GitHub organization `peach-mitao`.

## Decision

| Repository | Scope | Entry point |
| --- | --- | --- |
| `peach-mitao/peach` | The app, frontend source, tests, releases, and project documentation | The self-hosted Peach service |
| `peach-mitao/peach-site` | Website pages, interactions, text editing preview, and deployment configuration | `peach.video` |
| `peach-mitao/peach-demo` | The demo Worker, replay protocol, demo interactions, and deployment configuration | `demo.peach.video` |

The app repository keeps its commits, tags, releases, and issues through GitHub's transfer feature. The app's main branch stays `master`, and the sites' main branches use `main`. Local folders and production entry points keep their current layout.

Website code and assets are managed separately. Demo recording data, media, credentials, databases, local evidence, caches, and build output don't go into the public Git repositories; the assets and recording bundles needed for deployment are provided in a local release folder. The website media manifest only records public resource addresses and content hashes.

The demo frontend is synced from the build output of `web/` in the app repository; the source of truth stays in the app repository. The standalone demo project doesn't copy the entire app source. Each of the three projects declares its own dependencies, license scope, preview method, and release verification entry point.

## Impact

GitHub repository addresses, download entry points, release lookups, and release scripts use the organization's address. GitHub's redirects from old addresses carry existing links; historical ADRs and clients not yet rebuilt keep their original references.

The organization's profile page lists the three projects and the entry points for the website, demo site, downloads, and feedback. Organization membership, billing, two-factor authentication, and third-party credentials aren't adjusted as part of splitting the repositories.
