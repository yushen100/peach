<!-- translated-from: docs/zh-CN/adr/0119-mainline-changed-scope-release-full-suite.md sha256:c38da69438fd -->

# ADR-0119: Mainline pushes select tests by change, and version tags run the full suite on three platforms

**English** · [简体中文](../zh-CN/adr/0119-mainline-changed-scope-release-full-suite.md)

- Status: Accepted
- Date: 2026-10-24
- Revised by: [ADR-0121](0121-release-rehearsal-and-atomic-publication.md) (point 4, "Version tag pipeline: the full suite on three platforms is the release gate": the full suite on three platforms moves into the release rehearsal of the version commit, and the tag pipeline only builds and publishes)
- Relations: Supplements the sentence "never tag unless Test is green" in the "the version number follows the release" revision of [ADR-0012](0012-version-and-update-boundary.md): a green mainline Test means the changed domains and platform-sensitive cases passed, while the full suite on three platforms is guarded by the tag pipeline instead; everything else stays the same
- Revised by: [ADR-0183](0183-github-only-release-pipeline.md) (the GitGud mainline pipeline and the list of platform-sensitive cases have been deleted; the baseline decision continues to serve GitHub's Test)

## Context

Every push to the GitGud mainline ran the full regression suite once each on Linux, Windows, and macOS. The Linux platform runner takes about 13–20 minutes; Windows and macOS run on self-hosted resident runners, and the Windows one is also the development machine, competing for CPU and disk with full test runs from local sessions. The 0.48.0 mainline pipeline on Windows ran for the full hour and was killed by the job time limit. With dozens of pushes a day, each waiting for three full runs, releases had to queue behind them.

Locally, tests had long been selected by change: `auto` in `scripts/test_runner.py` maps changed files to functional domains and falls back to the full suite when nothing maps to a domain, or when shared test infrastructure or dependency manifests change. Locally, the proof of a full run comes from `auto` before integration plus record reuse; CI then reran the full suite, and most of the time went to tests unrelated to the change.

## Decision

**1. Branch and merge request pipelines: changed domains plus the platform-sensitive set.** The three platforms `verify-linux`, `verify-windows`, and `verify-macos` use the same scope: first the official test entry point runs `auto --base <baseline>`, covering the domains changed relative to the last verified mainline, with the same domain selection and full-suite fallback rules as local `auto`; then `-Focus` runs this platform's platform-sensitive cases. When it's predicted to fall back to the full suite, the full suite runs only once, with no extra platform set.

**2. The baseline is the commit in the most recent successful mainline pipeline that is an ancestor of this commit.** `scripts/ci_scope.py` reads the project's successful mainline pipelines anonymously (the project is public, and the job carries no credentials), and takes, from newest to oldest, the first commit that isn't this commit and for which `git merge-base --is-ancestor` holds. The diff uses the three-dot `base...HEAD`, so when one push carries several commits, the whole range counts. If the previous pipeline was red, that commit isn't treated as the baseline, and the next push retests its changes too. Whenever no baseline can be obtained, it falls back to the full suite: the first push, an unreachable API, an old commit that's no longer an ancestor after a force push, or a clone without that commit.

**3. The platform-sensitive set is decided by tests' actual dependencies.** It only includes tests whose code paths fork by platform, or that call platform-specific programs and system APIs; tests that merely build paths on some platform aren't included. The set is written in `PLATFORM_TESTS` in `scripts/ci_scope.py`:

| Platform | Cases | Reason |
| --- | --- | --- |
| All three platforms | `test_platform`, `test_fsutil`, `test_folder_picker`, `test_certs`, `test_auth`, `test_onboarding` | Ledger path conversion, the file system and folder picker, certificates and OpenSSL, data directory permissions, first-run setup launching the service |
| All three platforms | `test_media`, `test_media_probe`, `test_frame_capture` | Processes and arguments that call the local ffmpeg and ffprobe |
| All three platforms | Browser `setup`, `playback-resume`, `player-v10`, `http-configuration` | First-run setup, the playback chain, resume, and plain HTTP sources in this platform's browser |
| Windows | `test_tray` with `test_tray_detached`, `test_tray_diagnostics`, `test_tray_lifecycle`, `test_restart_windows_tray`, `test_process_job` | Tray, watchers, Job objects, and restarts |
| Windows | `test_windows_update`, `test_standalone_update`, `test_desktop_installer`, `test_desktop_settings`, `test_data_storage` | Installation, updates, shortcut COM, and data directory migration |
| Windows | `test_interaction`, `test_jobs`, `test_scan`, `test_media_tool_import`, browser `external-playback` | Shell API, drive letter paths, PowerShell import tools, external players |
| macOS | `test_tray`, `test_mount`, `test_netwatch`, `test_mdns`, `test_macos_standalone`, `test_macos_media`, browser `external-playback` | Menu bar, SMB mounts and Keychain, network changes, Bonjour, the standalone app and media tools, external players |
| Linux | `test_mdns` | The non-macOS mDNS publishing implementation |

The Docker image is built and smoke-tested in `publish-docker` in the tag pipeline, and the wheel is installed and verified separately by `wheel-smoke`; neither goes into the Linux platform set. When a test that forks by platform is added, register it in the matching set at the same time; `tests/test_scripts.py` checks that every platform's selectors can be resolved by the targeted entry point.

**4. Version tag pipeline: the full suite on three platforms is the release gate.** `release-verify-linux`, `release-verify-windows`, and `release-verify-macos` each run the full suite once on the tag. `build-windows`, `build-macos`, `publish-docker`, and `publish-release` depend on the corresponding full-suite jobs, and if any platform is red, no artifacts are produced. `release_tag.py --ship` still waits for the mainline pipeline's `verify-linux`, `verify-windows`, `verify-macos`, and `wheel-smoke` to all succeed before tagging, and the job names don't change.

**5. Time limits are set for the full suite.** Mainline jobs can fall back to the full suite at any time, so they use the same time limits as the full-suite jobs on tags: 45 minutes on Linux, 1 hour 30 minutes on Windows, and 45 minutes on macOS.

## Rejected alternatives

- **Use the commit before the push (`CI_COMMIT_BEFORE_SHA`) as the baseline**: when the previous round was red and this round only changed unrelated files, the red part isn't retested; the first push and force pushes also give an all-zero or no-longer-existing commit.
- **Keep the full suite on Linux because it's fast**: if the three platforms use different scopes, what a green mainline means has to be explained per platform; Linux also has its own platform surface.
- **Divide the platform set by functional domain**: domains such as `sync`, `packaging`, and `core` mix in many platform-independent tests, so selecting by domain would run most of the full suite on Windows.
- **Change `test_runner.py` so one call takes both domains and selectors**: the test infrastructure has a separate owner, and the existing entry point can already express this with two calls.

## Consequences

- A green mainline Test no longer proves the full suite passed on three platforms; the pre-release full-suite proof now rests on the tag pipeline. The tag pipeline therefore takes three more full runs of time, and the Windows one shares a runner with building, smoke testing, and Docker publishing, queuing in turn.
- The platform set runs targeted with `-Focus`, in a single serial process, and doesn't issue a record; the Windows set has 529 cases and takes about 5 minutes when the local machine is fully loaded. Merging it with the changed domains into one parallel run would require the test entry point to accept both domains and selectors in the same call.
- Quite a few modules under `src/peach/` still don't map to any domain, so pushes that change them still fall back to the full suite; the mainline only truly selects tests by change once domain registration is complete.
- Anonymous reads of the baseline API depend on the project staying public; if the project becomes private, the API can't be reached and all three platforms fall back to the full suite, so it won't be misjudged as needing no tests.
