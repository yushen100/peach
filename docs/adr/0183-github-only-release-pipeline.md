<!-- translated-from: docs/zh-CN/adr/0183-github-only-release-pipeline.md sha256:0c40fbe83fa4 -->

# ADR-0183: Releases run only on GitHub Actions; GitGud is only a backup

**English** · [简体中文](../zh-CN/adr/0183-github-only-release-pipeline.md)

- Status: Accepted
- Date: 2026-12-01
- Revises: [ADR-0119](0119-mainline-changed-scope-release-full-suite.md) (the GitGud mainline pipeline and the list of platform-sensitive cases are deleted; the baseline decision is still used by the GitHub Test)
- Revises: [ADR-0121](0121-release-rehearsal-and-atomic-publication.md) (the GitGud-side implementation is deleted, and releases run only on GitHub Actions)
- Revises: [ADR-0127](0127-verified-release-artifact-promotion.md) (GitLab artifact staging and promotion are deleted; only GitHub's promotion method is kept)
- Relations: Supplements where the gate of [ADR-0120](0120-standalone-update-client-compatibility.md) runs

## Context

After the native GitGud pipeline was integrated on 2026-10-21, releases used it as the main path for a while. ADR-0121 required the same set of criteria to have one implementation each on GitGud and GitHub. From 2026-10-26, releases returned to GitHub; from 2026-11-15, GitGud only received pushes with `ci.skip`, and `.gitlab-ci.yml` no longer ran.

No check guaranteed that the two implementations stayed consistent, and each had fallen behind the other:

| Only in the GitLab entry point | Only in the GitHub workflow |
| --- | --- |
| Upgrade compatibility check for older clients (ADR-0120) | Release checksum signature ([ADR-0137](0137-release-sums-ed25519-signature.md)) |
| Release builds fail when the Sentry DSN is missing | Sparkle update feed and macOS delta packages ([ADR-0130](0130-macos-sparkle-in-app-update.md)) |
| Acceptance of the media tools inside the macOS package | The image's `latest` tag and arm64 architecture |
| Assertions on the reporting configuration and distribution marker inside the image | Keeping only the latest three versions on the download mirror |

The four items in the left column were added during the few days when the main release path was on GitGud, didn't come along when releases returned to GitHub, and never ran on the current release path. The right column shows that the GitLab entry point could no longer publish a complete version, so it didn't hold up as a backup path.

## Decision

**1. Releases, rehearsals, and artifact acceptance have only one implementation, on GitHub Actions.** Delete `.gitlab-ci.yml`, `scripts/ci_windows.ps1`, `scripts/ci_macos.sh`, `scripts/ci_verify.sh`, `scripts/ci_r2_artifacts.py`, `scripts/release_candidate.py`, and the `--gitlab-host` option of `release_tag.py`.

**2. The four checks only in the GitLab entry point move into `release.yml`.**

| Check | Location |
| --- | --- |
| Upgrade compatibility check for older clients | `windows` job, after the release package is split and before candidate artifacts are uploaded |
| Fail when the Sentry DSN is missing | A forced switch in the three builds: `windows`, `macos`, and `docker` |
| Acceptance of the media tools inside the macOS package | `macos` job, mounting the DMG after the build and running `smoke_macos_media.py` |
| Reporting configuration and distribution marker inside the image | `docker` job, after container acceptance |

**3. GitGud only stores code and release artifacts.** `gitgud-mirror.yml` pushes code with `ci.skip`; artifact backups are made by `.github/gitgud-backup.gitlab-ci.yml`, which runs `publish_gitlab_release.py --github-release <tag>` on a GitGud runner. This script keeps only this one entry point, and the branches it used to have for the GitLab pipeline to publish to R2 or to both backends are deleted; the R2 download mirror is handled by the `r2-mirror` job in `release.yml`.

**4. Mainline test selection keeps only the baseline decision.** `ci_scope.verified_base` keeps computing the change scope for the Test workflow. GitHub's Test runs the complete selected scope on both Windows and macOS, and the list of platform-sensitive cases that ADR-0119 kept for the GitGud mainline is deleted along with the pipeline.

**5. Self-hosted GitGud runners no longer have jobs.** The runner's scheduled task on the maintainer's machine has been unregistered, and the launcher `scripts/run_gitlab_runner.py` has been deleted with it.

## Rejected alternatives

- **Keep the GitLab pipeline and extract a build entry point shared by both sides**: this would remove the duplicated Windows packaging order, but signing, the update feed, delta packages, and multi-architecture images would still each need to be added again on the GitLab side. A pipeline that doesn't run gives no signal when it falls behind, which is exactly how the four missing items this time were left behind.
- **Keep things as they are and only mark it as disabled in the documentation**: the duplication and inconsistency would remain, and the next check added following the GitLab entry point still wouldn't run.

## Consequences

- When GitHub is unavailable, there's no ready second release path. The code and the artifacts of every version are backed up on GitGud, and if needed, the pipeline can be rebuilt elsewhere based on `release.yml`.
- The rehearsal, all-or-nothing behavior, and release order of ADR-0121 don't change; only the GitHub-side implementation remains. The GitLab job names (`build-windows`, `seal-release`, and so on) in the text of ADR-0119, ADR-0121, and ADR-0127 refer to the deleted pipeline.
- New release checks can only be added in one place, `release.yml`. `tests/test_scripts.py` checks, by step order, the locations of three of the checks in point 2 and the three forced switches.
