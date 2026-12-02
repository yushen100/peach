<!-- translated-from: docs/zh-CN/adr/0124-amane-runtime-preparation.md sha256:3f9f8ff1bdde -->

# ADR-0124: Separate amane runtime environment with automatic preparation

**English** · [简体中文](../zh-CN/adr/0124-amane-runtime-preparation.md)

- Status: Accepted
- Date: 2026-10-23

## Context

amane provides parsing for maker official sites, MGStage, and others in the default source chain. A fresh deployment must get this capability for collection tasks to work with the complete source chain. Preparing the separate runtime environment is part of Peach's initialization responsibilities. Desktop users shouldn't have to install Python, uv, or Git separately.

## Decision

Keep the subprocess, pinned revision, separate dependency lock, and Peach source settlement boundary of ADR-0043. The following distribution and preparation methods are the runtime environment contract:

1. Windows and macOS artifacts create a separate build environment from the bridge lock and build a standalone bridge program with the project's existing PyInstaller. Docker preinstalls a separate venv during the image build stage. The manifest contains the full revision, the amane version, the program type, and the relative path within the directory, and the runtime only uses an environment that matches the Peach manifest.
2. Source and wheel installs install automatically from the lock the first time amane is actually needed, into the tools area of the data directory. FileLock serializes concurrent installs, and the install result is rechecked inside the lock. A complete environment is reused by pinned revision, and a half-installed environment stays not ready.
3. Install downloads use the Peach proxy. A direct connection clears the subprocess's environment proxy and explicitly overrides the proxy configuration for this Git call; a custom proxy is passed to uv and Git; following the environment keeps the process settings. Error receipts are redacted, and the Git configuration on the user's machine isn't changed.
4. Collection prepares the tools needed for this run before going online for each video, and preparation time is separate from the per-video source query budget. A preparation failure records one consolidated issue and keeps the scope of assets that depend on the tool, while other items continue; after the user fixes it, it can be retried. Scanning only, local processing, and source chains that don't include amane don't trigger installation.
5. The first-run setup page provides the Peach proxy setting, saved before the first scan and collection. The settings page still allows reinstalling the pinned version; the upstream version is only for checking and isn't followed automatically.
6. The package keeps the GPL license, the complete source for the corresponding revision, and the build entry point. New artifacts must load the bridge runtime and the open-site parsers in an offline self-test; image acceptance uses an empty data volume.

## Verification boundaries

Temporary directories and temporary ledgers cover proxy inheritance, concurrent installs, failure receipts, the pending scope, and retries. The desktop bridge runs an offline self-test after it's built. Cross-platform artifacts and real NAS behavior are reported separately; local unit tests can't replace release acceptance on the target system.
