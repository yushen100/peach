<!-- translated-from: docs/zh-CN/adr/0121-release-rehearsal-and-atomic-publication.md sha256:92984f6c10b6 -->

# ADR-0121: Version commits rehearse first, and tags only publish, all or nothing

**English** · [简体中文](../zh-CN/adr/0121-release-rehearsal-and-atomic-publication.md)

- Status: Accepted
- Date: 2026-10-24
- Revises: [ADR-0119](0119-mainline-changed-scope-release-full-suite.md) (point 4, "Version tag pipeline: the full suite on three platforms is the release gate": the full suite on three platforms moves into the release rehearsal of the version commit, and the tag pipeline only builds and publishes)
- Revised by: [ADR-0127](0127-verified-release-artifact-promotion.md) (rebuilding on tags and how rehearsal outputs are cleaned up: release artifacts are promoted from a successful rehearsal)
- Revision history: Starting 2026-11-14, releases also push `latest`, and the image provides two architectures, amd64 and arm64; see "Revision: the latest tag and arm64 images" at the end.
- Relations: Supplements the release boundary of [ADR-0012](0012-version-and-update-boundary.md)
- Revised by: [ADR-0183](0183-github-only-release-pipeline.md) (the GitGud-side implementation has been deleted, and releases only run on GitHub Actions)

## Context

From 0.47.1 to 0.48.1, four version tags didn't ship complete artifacts, and four version numbers were wasted. All the failure points were in places only the tag pipeline runs:

- The macOS output inventory didn't keep up with a newly added source package;
- A dependency audit that only ran after tagging;
- An intermittent load failure in the full suite on three platforms in the tag pipeline.

The mainline pipeline doesn't run these jobs, so a green mainline didn't show that a release "can ship". In addition, `publish-docker` only waited for `validate-release` and the Linux full suite: `build-macos` for 0.48.0 failed, yet the `0.48.0` image had already been pushed to Docker Hub, and `edge` pointed to it for about 5 hours. The tag pipeline didn't pass, but part of the release went out anyway.

## Decision

**1. The mainline pipeline of a version commit is the release rehearsal.** The commit that `release_tag.py --ship` pushes to master has the subject `chore(release): 版本 X`. The `.release-rehearsal` rule in `.gitlab-ci.yml` matches such commits, sets `PEACH_RELEASE_REHEARSAL=1` on jobs, and uses the rule variable `PEACH_CI_COVERAGE=full` to turn the mainline's `verify-linux`, `verify-windows`, and `verify-macos` into full-suite runs. It then runs all of the tag's jobs except publishing: `windows-media`, `build-windows`, `build-macos`, `smoke-windows`, and `docker-build`. Finally, `release-rehearsal-cleanup` cleans up the staged outputs on R2.

Scripts that need a "tag" use the version number from the commit during a rehearsal:

- `ci_r2_artifacts.identity`;
- `Assert-ReleaseRef` in `ci_windows.ps1`;
- the install acceptance host check in `smoke_update_tasks`.

**2. The tag is created only when the whole rehearsal passes.** `--ship` waits for the version commit's pipeline to turn green. If any job fails while waiting (not just the original four required jobs), it reports an error immediately. Before tagging, `GitLabForge.require_rehearsal` checks that every item in `REHEARSAL_JOBS` is present and succeeded: if the rehearsal didn't run because the rule didn't match, no tag is created either. The default wait limit is raised to 4 hours, because the two macOS architectures have to compile from source.

**3. The tag pipeline only builds and publishes and no longer reruns the full suite.** `validate-release` checks that the mainline pipeline for the same commit (including the rehearsal) has succeeded, so the full suite on three platforms isn't rerun on the tag; after building and smoke testing, it publishes directly.

**4. Publishing is all or nothing.** The image is split into two steps:

- `docker-build` builds and smoke-tests, and the image stays on this runner;
- `publish-docker` only pushes, and runs after `publish-release` succeeds.

`publish-release` only runs after `validate-release`, the builds for both platforms, the Windows smoke test, and `docker-build` all pass. If any step fails, none of the installers, R2, the GitGud Release, the Docker Hub version tag, or `edge` change. When `publish-release` or `publish-docker` itself fails, retry the same job; the tag doesn't need to change.

## Moving back to GitHub

The same criteria have implementations on both platforms, so moving back to GitHub doesn't require a redesign:

| Mechanism | GitGud (`.gitlab-ci.yml`) | GitHub (`.github/workflows`) |
| --- | --- | --- |
| Rehearsal trigger | The `.release-rehearsal` rule matches the version commit subject and sets `PEACH_RELEASE_REHEARSAL=1` | `release.yml` also triggers on pushes to master; `validate` only lets through tags, manual runs, and commits starting with `chore(release): 版本 `, and all other jobs depend on it |
| Check before tagging | `release_tag.require_rehearsal` calls `GitLabForge.require_rehearsal`, which checks the rehearsal jobs in the same mainline pipeline | `release_tag.require_rehearsal` waits for the Release workflow triggered by the push of the same commit to finish, and the conclusion must be success |
| Tags only publish | `validate-release` checks that the rehearsal passed, and the full suite isn't rerun on the tag | The publishing jobs `release` and `docker-publish` only run on tags |
| Publishing order | `docker-build` is accepted first; `publish-docker` depends on `publish-release` | `docker` is accepted first; `docker-publish` depends on `release` |
| Meaning of `edge` and `latest` | Pushed only by `publish-docker`, pointing to the most recently published version | `docker.yml` only accepts and doesn't push; `edge` and `latest` are pushed only by `docker-publish`, pointing to the same multi-architecture index |

The local test infrastructure (fast gates, isolated reruns, the machine-wide heavy load lock) is platform-independent. GitHub-hosted runners give each job its own machine, so the machine-wide lock causes no waiting there; if a self-hosted Windows runner is still used after moving back, wrap building and smoke testing with the same `scripts/machine_lock.py`.

## Consequences

- Each release runs the full suite only once per platform. Previously, the version commit changed `src/peach/__init__.py`, so mainline test selection already fell back to the full suite, and the tag ran it again; now it runs only once, in the rehearsal. Media, building, and smoke testing run once each in the rehearsal and on the tag, and the extra cost is build time (Windows build plus smoke test takes about 30 minutes, and the macOS build jobs for two architectures have a 2-hour limit). In exchange, failures are stopped before tagging, and version numbers are no longer wasted: each of the four wasted tags in the previous round required setting a new version, editing the changelog, and running the whole pipeline again.
- The rehearsal uses variables from the `release` environment. master is a protected branch and can get these variables just like version tags; if the project restricts the environment to tags only, the rehearsal's build jobs fail when fetching credentials, `--ship` won't tag, and you can rerun after changing the environment settings.
- The rehearsal and the tag each build once, and outputs aren't shared. Both builds come from the same commit, so a build failure in the tag pipeline can only come from infrastructure; retry the job.

## Revision: the latest tag and arm64 images

On 2026-11-14, the maintainer agreed to revise the tags and architectures of point 4 according to issues #586 and #152:

- **Also push `latest`.** NAS container panels (tested on fnOS) only check `latest` when deciding whether there's an update, and `docker pull longmeidao/peach` without a tag also resolves to `latest`. Previously only the version number and `edge` were pushed, and `latest` didn't exist in the repository, so the panel never showed an update. Now `latest` and `edge` are pushed in the same step and point to the same image, both meaning "the latest complete release", with no separate pre-release channel. The in-app one-click update treats both as rolling tags.
- **The image also provides linux/arm64.** The locked dependencies all have manylinux wheels on aarch64; the few packages that can only be built from source are the same as on amd64, and the build stage already has a compiler. The face models are ONNX files and don't depend on architecture. In the rehearsal, each architecture is built, smoke-tested, and has its image ID recorded on a native runner (`ubuntu-latest`, `ubuntu-24.04-arm`), without QEMU. After the tag pipeline checks the two candidates, it first pushes `<version>-amd64` and `<version>-arm64`, then uses `docker buildx imagetools create` to combine them into one index. The version number, `edge`, and `latest` all point to this index, and the in-app criterion "a version counts as published only when its digest matches `edge`" doesn't change.
- **All or nothing still holds.** If the rehearsal fails for either architecture, `select` can't find a complete candidate, and the tag pipeline doesn't push any image. When pushing fails partway, retry `docker-publish`; any `<version>-<arch>` already pushed is overwritten by the same image.

## Rejected alternatives

- **Reuse the rehearsal's outputs in the tag pipeline**: this would save one build, but R2 staging checks identity by pipeline number, and fetching outputs across pipelines would need a separate identity check. This can be done once build time becomes the bottleneck.
- **A manually triggered candidate pipeline**: this adds a manual step and requires matching the candidate result to the version commit. Rehearsing directly in the version commit's pipeline is what `--ship` was already waiting for.
- **Delete the tag after a failure and retag with the same version number**: deleting a remote tag is irreversible and requires separate authorization each time; the rehearsal stops failures before tagging.
