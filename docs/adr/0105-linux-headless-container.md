<!-- translated-from: docs/zh-CN/adr/0105-linux-headless-container.md sha256:97ece2f4ac12 -->

# ADR-0105: Headless Linux container distribution

**English** · [简体中文](../zh-CN/adr/0105-linux-headless-container.md)

- Status: Accepted
- Date: 2026-10-15
- Notes: Container acceptance and target device acceptance are recorded separately

## Context

Single-user VPS and NAS setups need a service accessed through a browser, with media provided by host directories or CloudDrive2. The desktop tray handles configuration reloads and the first metadata processing, and a Web process started on its own can't consume these requests.

## Decision

- Provide a headless Linux container in addition to the Windows and macOS desktop distributions, revising the platform scope of ADR-0023.
- Reuse FastAPI, the CLI, Windows-form ledger paths, and POSIX mount mapping, without building a second app or database.
- `peach.server` only maintains the Web subprocess, configuration reloads, and user-initiated metadata processing; scheduling and media tasks are still held by the app.
- The Docker image and the CloudDrive2 image are separate, and media is shared through mount propagation. Peach doesn't request FUSE or privileged permissions.
- Persistent data and media are independent of the image. The entry point doesn't migrate existing ledgers automatically, and refuses to initialize when configuration is missing.
- Docker Hub uses `longmeidao/peach`, with acceptance before upload; the initial target is amd64, and ARM is added only after it passes real acceptance.
- The security model is still single-user private access, and the container port binds only to the host loopback by default.
- The headless entry point uses the standard library's address classification: it allows authenticated loopback and private network clients to manage configuration, and refuses management requests from the public internet, link-local, and reserved addresses, and requests with forwarding headers; the desktop's local management boundary stays separate.

## Acceptance boundaries

Image acceptance covers locked dependencies, running as non-root, fresh temporary volumes, authentication, configuration reloads, restarts, and data persistence. Cloud drive accounts, FUSE, NAS permissions, real playback, and public internet access belong to target deployment acceptance, and can't be claimed as passed when they haven't been run.
