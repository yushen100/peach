<!-- translated-from: docs/zh-CN/adr/0125-packaged-scraping-runtime.md sha256:cad60bd29c60 -->

# ADR-0125: Installers carry a separate scraping runtime

**English** · [简体中文](../zh-CN/adr/0125-packaged-scraping-runtime.md)

- Status: Accepted
- Date: 2026-10-24
- Revises: [ADR-0043](0043-amane-sites-via-thin-bridge-subprocess.md) (where decision 3 places the runtime environment in desktop and Docker distributions; source deployments still use the separate venv in the data directory)

## Context

The desktop app and Docker are meant to be installed and used directly. If collection sources depend at runtime on the user's uv, Python, Git, or development tool PATH, the app may start but still fail to get metadata. The PATH a desktop process inherits may also lack the Homebrew paths available in a terminal.

## Decision

1. Keep the subprocess boundary, source chain, and separate dependency lock of ADR-0043. Windows and macOS build a standalone console bridge with PyInstaller pinned by the main lock, and Docker prepares a separate venv during the build stage.
2. All desktop app artifacts keep the complete collection runtime, including the lightweight installer and the app update package. The version, full revision, and the program's relative path are written into the bundled manifest; the license, the complete corresponding source for the pinned version, and dependency licenses are distributed together.
3. At runtime, the bundled environment that matches the manifest is preferred. When the desktop or Docker runtime environment is missing, out of bounds, or doesn't match, it explicitly asks for reinstallation, without calling the system uv or borrowing an old environment from the data directory.
4. The bridge subprocess clears the parent app's internal Python and PyInstaller environment, and the standalone executable starts with PyInstaller's new-app semantics.
5. The build self-test clears PATH and loads all open-site classes offline. Desktop artifact acceptance checks both the runtime self-test and the program path, version, and revision returned by the actual service API; Docker runs the corresponding checks in a container with the network disconnected.

## Consequences

Users don't need to prepare collection dependencies. Installers gain a separate runtime directory, and building needs network access to get the pinned dependencies and corresponding source; network reachability of source sites is still verified by actual connection checks. Source deployments keep preparing the venv in the data directory from the separate lock, and amane isn't merged into Peach's main dependency tree.
