<!-- translated-from: docs/zh-CN/maintain/BUILDING.md sha256:623841817f3d -->

# Building installers

**English** · [简体中文](../zh-CN/maintain/BUILDING.md)

This document is for maintainers. It covers how the Windows and macOS installers are built: which tools you need, which commands to run, which tools and licenses ship in the package, how to smoke-check the result, and where the artifacts go. For the overall release flow (rehearsal, tagging, signing, mirrors), see [Releasing](RELEASING.md); building and publishing the Docker image is covered there too. For building and replacing the long-running local tray, see [Local runtime instance](LOCAL_RUNTIME.md).

Official artifacts are built only by the Release workflow on clean GitHub runners. Local builds are for debugging build scripts and reproducing problems; their output isn't distributed as release packages.

## Artifacts at a glance

| Platform | Artifact | Source |
| --- | --- | --- |
| Windows | `Peach-<version>-windows-x64.zip` (full portable package) | `scripts/package_windows_release.py` |
| Windows | `Peach-<version>-windows-x64-update.zip` (app update package, without optional tools and models) | Same as above |
| Windows | `Peach-<version>-windows-x64-tools-<tool>.zip` (ffmpeg, untrunc, cloudflared, face-models) | Same as above |
| Windows | `Peach-<version>-windows-x64-setup.exe` (full installer) | `scripts/build_windows.ps1 -Installer` |
| Windows | `Peach-<version>-windows-x64-lite-setup.exe` (lite installer; tools and models are downloaded on demand) | `package_windows_release.py --lite-installer` |
| Windows | Delta update packages | `scripts/windows_update_delta.py` |
| Windows | `ffmpeg-corresponding-source.zip`, `untrunc-corresponding-source.zip` | Media tool builds |
| macOS | `Peach-<version>-macos-<arch>.dmg` (one each for `arm64` and `x86_64`) | `scripts/build_macos_standalone.py` |
| macOS | `ffmpeg-macos-<arch>-corresponding-source.zip`, `untrunc-macos-<arch>-corresponding-source.zip` | Media tool builds |

Corresponding source archives must be published with the installers of the same version: each archive contains the complete upstream source, pinned hashes, licenses, build scripts, configuration, and an environment record.

## Windows

### Toolchain

- The project venv includes build dependencies: `uv sync --locked --extra build` (the Release workflow uses `--all-extras`; the install directory regression and PyInstaller share this venv).
- Node 24 or later: the build script runs `npm ci` in `frontend/` and rebuilds the frontend bundle. The runtime has no Node, so packaging reads `web/dist` from the working tree, and a stale bundle would silently end up in the installer.
- The brand asset `resources/peach.ico` must already exist; if it's missing, run `scripts/generate_brand_assets.py` first.
- Compiling the installer requires Inno Setup 6. `ISCC` is looked up in this order: the `PEACH_ISCC` environment variable, PATH, `Program Files (x86)\Inno Setup 6`, `%LOCALAPPDATA%\Programs\Inno Setup 6`.
- The standalone package needs verified FFmpeg and untrunc builds: cross-compile them on Linux with `scripts/build_ffmpeg_windows.sh` and `scripts/build_untrunc_windows.sh` (the Release workflow's `ffmpeg` job builds them or reuses the cache through `scripts/media_build_cache.py windows`).
- The standalone package needs the official `cloudflared-windows-amd64.exe`: run `scripts/fetch_cloudflared.ps1`, or pass a file with the same hash to `-CloudflaredPath`. The version and SHA-256 are pinned in `scripts/cloudflared-windows.json`. Running from source doesn't ship this binary.

### Build command

```text
& .\scripts\build_windows.ps1 -Installer -CloudflaredPath <cloudflared.exe> -FFmpegPath <FFmpeg build directory> -UntruncPath <untrunc build directory>
```

| Parameter | Effect |
| --- | --- |
| No parameters | Builds the single-file tray `dist/Peach/Peach.exe`, for the maintainer's own machine only (see [Local runtime instance](LOCAL_RUNTIME.md)) |
| `-Standalone` | Builds a complete standalone program directory with PyInstaller onedir |
| `-Installer` | Implies `-Standalone`, then compiles `scripts/installer/peach.iss` over the same program directory; the output goes one level above the output directory |
| `-OutputDirectory` | Output directory, `dist/Peach` by default |
| `-FFmpegPath`, `-UntruncPath` | Media tool build directories; when omitted, `PEACH_FFMPEG_BUILD` and `PEACH_UNTRUNC_BUILD` are read, then `build/ffmpeg-windows/ffmpeg` and `build/untrunc-windows/untrunc` are used |
| `-CloudflaredPath` | The cloudflared file; when omitted, `PEACH_CLOUDFLARED_BUILD` is read, then `vendor/cloudflared/cloudflared.exe` |
| `-RequireReporting` | Fails the build when either Sentry DSN is missing or invalid (see [Releasing](RELEASING.md#release-side-sentry-configuration)) |

The build script runs these steps in order: validate the public resource bundle → rebuild the frontend bundle → write the build identity `build/windows/build-info.json` (`{commit, version, built_at}`) and the telemetry configuration `sentry.json` → for the standalone package, also validate FFmpeg and untrunc, download and verify the face models, and check the cloudflared hash → build the WebView runtime and the amane runtime → PyInstaller → for the standalone package, add the licenses, `开始使用.md`, cloudflared and its manifest, and the media tools and face models under `tools/` → delete the working directory `build/windows/app`.

`开始使用.md` is copied from `docs/deploy/INSTALL_WINDOWS.md`; when you move or rename that document, update `build_windows.ps1` to match.

Splitting the release packages:

```text
.venv\Scripts\python.exe scripts\package_windows_release.py --source dist/Peach --output release --version <version> --lite-installer
.venv\Scripts\python.exe scripts\windows_update_delta.py --output release --version <version>
```

Delta packages are generated from the previous public app update package, reusing files and checking the rebuilt content file by file. When generation or the reassembly check fails, the script only warns, and that version ships only the full update package.

### Installer conventions

The conventions and the `AppId` are in `src/peach/desktop_installer.py`:

- By default, Peach installs for the current user into `%LOCALAPPDATA%\Programs\Peach`. You can choose a separate, writable program directory that doesn't overlap the data directory.
- Before an upgrade install, the temporary runtime shipped in the package runs `--installer-prepare`: it tells collection tasks to save progress and pause, stops the tray, overwrites the program, migrates the database in the actual data directory, and finally releases the install guard. New collection requests during installation wait; after the installation finishes or is canceled, a running Peach resumes, and one that had exited recovers on its next start.
- Uninstalling goes through `--installer-uninstall`, which removes the startup entry and desktop icon and keeps the data.
- `scripts/manage_tray_startup.ps1` is only for troubleshooting release packages; normal start-at-login and the desktop shortcut are written by the configuration page (`src/peach/desktop_startup.py`).

### Runtime constraints after packaging

- The build identity ships in the package. `peach.buildinfo` reads `build-info.json` at the package root only when running frozen; if the file is missing or malformed, the tray still starts, and the build identity is "not obtained". When the build machine has no git or the source isn't a checkout, `commit` is `null`, and the build proceeds.
- PyInstaller resources sit directly under `sys._MEIPASS`, without the `src/` level of the source tree. The packaged `migrate`, web, and brand resources must all be resolved from there, not by fixed source-tree levels.

## macOS

### Toolchain

Install the build dependencies in the project directory on macOS:

```sh
MACOSX_DEPLOYMENT_TARGET=11.0 uv sync --locked --extra build --extra macos
```

Install the pinned media compilation toolchain in the build directory, then build the media tools and fetch cloudflared and Sparkle. The example below is for Apple Silicon; for Intel, replace `arm64` with `x86_64`:

```sh
./.venv/bin/python -X utf8 scripts/setup_macos_media_tools.py --root "$PWD/build/macos-media-toolchain"
export PATH="$PWD/build/macos-media-toolchain/env/bin:$PATH"
./.venv/bin/python -X utf8 scripts/build_macos_media.py --tool ffmpeg --arch arm64 --output build/media-macos/arm64/ffmpeg
./.venv/bin/python -X utf8 scripts/build_macos_media.py --tool untrunc --arch arm64 --output build/media-macos/arm64/untrunc
./.venv/bin/python -X utf8 scripts/fetch_cloudflared_macos.py --arch arm64 --destination build/media-macos/arm64/cloudflared
./.venv/bin/python -X utf8 scripts/fetch_sparkle_macos.py --destination build/media-macos/arm64/sparkle
```

The compilation tools are installed only in the build directory; the app doesn't need them at runtime. The Release workflow builds or reuses the media tools through `scripts/media_build_cache.py macos`.

### Build command

```sh
./.venv/bin/python -X utf8 scripts/build_macos_standalone.py
```

| Parameter | Effect |
| --- | --- |
| `--target-arch arm64\|x86_64` | Target architecture, the current interpreter's architecture by default; the build stops if the interpreter architecture doesn't match |
| `--destination` | Output directory, `dist/macos.noindex/<arch>/` by default (`.noindex` keeps the build copy out of the Spotlight index) |
| `--no-dmg` | Builds only the standalone app |
| `--require-reporting` | Fails when a Sentry DSN is missing |

Architecture constraints:

- `arm64` and `x86_64` are each built with Python and dependencies for that architecture. The two packages don't mix native extensions and aren't merged into universal2.
- Intel builds can be done on an Intel Mac or with x86_64 Python under Rosetta; Rosetta acceptance doesn't replace acceptance on real Intel hardware and older macOS versions. On Intel, the Release workflow compiles `cryptography` from source and links OpenSSL statically, so that PyInstaller doesn't merge two OpenSSL dynamic libraries with the same name.

Minimum system version: the build script reads the minimum system version of the bundled Mach-O files, writes it into `LSMinimumSystemVersion`, and re-signs; the artifact report records it as `minimum_macos`. The build interpreter must also support the target system, and Homebrew Python may require the build machine's system version. When locally compiled extensions such as `watchdog` hit a stale cache, rebuild them with the deployment target and the matching `ARCHFLAGS`:

```sh
uv sync --locked --extra build --extra macos --no-cache --reinstall-package watchdog --no-binary-package watchdog
```

Then check `minimum_macos` in the artifact report again.

### Signing and the disk image

- The tools are signed individually first, then the whole app is signed with an ad-hoc signature. Without Developer ID signing and notarization, the app isn't published as a signed release package.
- The DMG distributes only the app and installs no system services; evaluate PKG only when system components need centralized deployment.
- The disk image uses APFS and preserves the Unicode file names of signed resources and the app's extended attributes. A light peach background fixes the drag-and-drop layout with Peach on the left and Applications on the right, hides the toolbar and sidebar, and provides both standard and Retina resolutions. The license is in the app's `Contents/Resources/LICENSE`, and the install window shows only the two entries.

### Source development shell

`scripts/build_macos_app.py` generates a menu bar `.app` shell, output to `dist/macos-source.noindex/` by default. It depends on the local venv and a LaunchAgent and isn't a standalone app; don't install it.

## Bundled tools and licenses

| Tool | Windows location | macOS location | Pinning and verification |
| --- | --- | --- | --- |
| FFmpeg, ffprobe | `tools/ffmpeg` | `Contents/Resources/tools/ffmpeg/bin` | Source lock `scripts/ffmpeg-sources.json`; verified by `media_tool_bundle.py --validate-only` |
| untrunc | `tools/untrunc` | `Contents/Resources/tools/untrunc` | Same as above |
| Face detection and matching models | `tools/face-models` | `Contents/Resources/tools/face-models` | `scripts/fetch_face_models.py` downloads the models and licenses at a pinned commit, verifies each SHA-256, and caches them in `build/face-models` |
| cloudflared | Same directory as `Peach.exe` | `Contents/MacOS` | `scripts/cloudflared-windows.json`, `scripts/cloudflared-macos.json` |
| amane runtime | `_internal\tools\amane-runtime` | `Contents/Frameworks/tools/amane-runtime` | The bridge's `uv.lock` |
| WebView runtime | `_internal\tools\peach-webview` | — | `scripts/build_windows_webview.ps1` |
| Sparkle | — | `Contents/Frameworks/Sparkle.framework` | `scripts/sparkle-macos.json` |

Rules:

- The build rejects tools that are missing, have mismatched hashes or architectures, or depend on dynamic libraries from the development machine. The macOS tools don't depend on Homebrew: FFmpeg, x264, dav1d, and the FFmpeg libraries used for repair are linked statically, and dynamic dependencies are limited to macOS system libraries.
- AV1 frame extraction depends on a software decoder: on Windows, `build_ffmpeg_windows.sh` statically compiles in a pinned version of dav1d.
- The cloudflared archive SHA-256 is taken from the `digest` in the GitHub Release asset API, and the source is recorded in the corresponding JSON file; older checksums in the release notes aren't used as the lock.
- Media tool sources can use an HTTPS cache entry point set through `PEACH_SOURCE_CACHE_BASE`, which locates files by `<SHA-256>/<archive name>`; the Release workflow uses the `_sources/` prefix of the release bucket. Before filling the cache, maintainers must check the original SHA-256 in the lock file, and the cache counts toward the bucket's capacity budget. When a cache download fails, the locked upstream address is tried; a hash mismatch from any source is rejected immediately, and the manifest must not be loosened.
- The build cache identity of media tools is bound to the pinned source, build scripts, toolchain, platform, and architecture. When the cache isn't obtained or fails verification, the tools are rebuilt. The cache doesn't replace independent artifact acceptance.
- The amane runtime is built by `scripts/build_amane_runtime.py` in a separate environment from the bridge's `uv.lock`, reusing the PyInstaller version pinned by the main lock to generate the runtime directory. The build runs `--self-check`, which loads the runtime and all of Peach's open site classes offline; whether the sites are reachable still needs a real network. `manifest.json` in the directory records the version, the full revision, and the relative path of the executable. The GPL-3.0 license, the source notes, the complete corresponding source of amane, and the pinned source of certifi ship with the runtime directory. The amane runtime is a required app resource and isn't split out with the optional tools.
- For the license summary of third-party components, see [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).

## Smoke checks

| Script | What it checks |
| --- | --- |
| `scripts/smoke_desktop.py <Peach.exe>` | Outside the source tree, completes first-time setup, restarts on `0.0.0.0`, reads `/healthz` from the machine's LAN address, confirms mDNS is set up, and signs in with the access password; includes CPU decoding and frame extraction of a synthetic AV1 clip |
| `scripts/smoke_split_update.py` | Rebuilds the program directory from the app update package and tool packages and compares it with the full package; `--prepare-with-app` has the actual app prepare the tools, `--defer-face-models` checks that a fresh lite install leaves the models until first use, and `--online` runs acceptance from the public download entry points with an empty cache |
| `scripts/smoke_update_tasks.py` | Dry run by default; `--apply` uses a temporary database to verify that installation accepts a running collection task, pauses it while keeping the task ID, resumes it automatically after overwriting, and keeps the configuration. Real installer runs happen only on clean Actions runners |
| `scripts/smoke_macos_media.py` | Under the system PATH, uses synthetic H.264/AAC and AV1 samples to verify tool lookup, probing, frame extraction, transcoding, missing-`moov` repair, and full decoding; repair acceptance covers only same-encoding reference samples and doesn't mean any damaged media can be recovered |
| `scripts/smoke_macos.py <Peach.app>` | Moves the app outside the source tree and, with development tools removed from PATH, verifies first-time setup, migration, the single-machine database, sign-in, frontend resources, and saving configuration |
| `scripts/smoke_wheel.py` | Runs outside the repository with an interpreter that has the wheel installed; the wheel installs `web`, `migrations`, and `resources` into `peach/_resources` |

Smoke checks always use a temporary data directory and never touch a real database. Acceptance jobs in CI only download artifacts and don't check out the full source.
