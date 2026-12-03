<!-- translated-from: docs/zh-CN/maintain/RELEASING.md sha256:e5f00c8cdecb -->

# Releasing

**English** · [简体中文](../zh-CN/maintain/RELEASING.md)

This document is for maintainers. It covers how to turn master into a downloadable version: when to release, the dependency update batch, freezing inputs and verification, cutting the version and reviewing release notes, tagging, signing, download mirrors and backups, Docker images, the release-side Sentry configuration, and switching the README direct download links to the new version. For how installers are built, see [Building installers](BUILDING.md); for the telemetry backend, see [Telemetry backend](TELEMETRY_BACKEND.md); for test entry points, see [Testing](../dev/TESTING.md). For project terms used here, see the [Glossary](../dev/GLOSSARY.md).

## Release path

Releases go only through GitHub Actions. `scripts/release_tag.py` is the only entry point: after the version commit `chore(release): 版本 X` is pushed to master, the Release workflow (`.github/workflows/release.yml`) runs a release rehearsal on that commit, which only builds and runs acceptance without publishing; `--ship` creates the tag only after Test turns green and the rehearsal succeeds; the tag triggers the same workflow, which fetches the artifacts rehearsed from the same commit and publishes them as is, without rebuilding. For the rationale, see [ADR-0121](../adr/0121-release-rehearsal-and-atomic-publication.md) and [ADR-0127](../adr/0127-verified-release-artifact-promotion.md).

| Workflow | Trigger | Purpose |
| --- | --- | --- |
| `test.yml` (Test) | Pushes and pull requests | `--ship` and late tagging both require the latest Test on the same commit to be green |
| `release.yml` (Release) | Version commits, `v*.*.*` tags, manual | Version commits and manual runs: build and accept candidate artifacts; tags: publish |
| `docker.yml` (Docker) | Image-related changes in pull requests and on master, manual | Only builds and accepts the image, without publishing |
| `upgrade-smoke.yml` (Windows in-place upgrade check) | Manual | Verifies upgrade-in-place with published artifacts |
| `gitgud-mirror.yml` (GitGud backup) | Pushes to master and tags, manual | Pushes code; when run manually with a tag, backs up that version's artifacts |
| `ghcr-mirror.yml` (Republish to GHCR) | Manual | Copies a version already published on Docker Hub to ghcr by digest |
| `dockerhub-readme.yml` (Docker Hub overview sync) | Overview changes on master, manual | Updates the Docker Hub overview text |

GitGud only stores code and release artifacts and doesn't run CI: `gitgud-mirror.yml` pushes with `ci.skip`, and the repository has no GitLab build or release pipeline; releases go only through GitHub Actions ([ADR-0183](../adr/0183-github-only-release-pipeline.md)).

## When to release

`scripts/agent_worktree.py integrate` doesn't change the version number; it only reports the current version and outputs a `release` field (`due()` in `scripts/changelog.py`). When `due` is true, propose a release; the reason is in `why`:

- The cadence is once a week (`DUE_DAYS`).
- A release comes early when user-visible change entries reach `DUE_ENTRIES`; only change entries count, not commits. This count is a conservative starting point chosen without samples; `due()` reports the actual entry count and groups each time, for calibration after a few real releases.
- Breaking changes and security fixes don't wait for the cycle.

The `Stop` hooks of Claude and Codex run `scripts/release_due.py --hook-event`: it prints a one-line reminder only in the main checkout, on master, with a clean working tree, when this master commit hasn't been reminded about yet, and `due` is true. Reminders are recorded in `<Peach data directory>/state/release-due.json`, and it reminds again only after master moves forward. To check manually, run `python scripts/release_due.py` without arguments; it's read-only and doesn't change the record.

## Dependency update batch

Dependency updates are a fixed batch before cutting the version. Release authorization covers checking, applicable updates, compatibility changes, derived artifacts, verification, and integration; you can't just list available updates and move on to cutting the version. If you find after cutting the version that dependencies need to change, first save the release notes draft, revert this round's uncommitted version changes, complete the update, and then cut the version again. For dependency admission rules, see [Dependency policy](../dev/DEPENDENCY_POLICY.md).

### Pre-release dependency review

Start with a read-only review, then decide the update plan, and only then run the full regression and build artifacts:

1. Run `scripts/release_review.py` (add `--public-github` to read GitHub metadata anonymously). It covers the three Python manifests and locks, the two npm manifests, Docker images, GitHub Actions, runtime dependencies pinned by SHA, and registered reference sources. The report is written to `build/release-review.json`, with the commit, time, differences, and per-item errors. Network failures are recorded as "not obtained", and the other checks continue. Updates to Docker and GitHub Actions take Dependabot PRs as leads; an empty PR list doesn't prove everything is up to date.
2. Audit the repository root and `frontend` (`--prefix frontend`) separately with `scripts/npm_audit.py`. A high vulnerability without a verified patch, or any critical vulnerability, blocks the release.
3. Public reference text the user provides manually can be passed to this check with `--reference-evidence SOURCE=FILE`. The report records the evidence channel, the original URL, and the text's SHA-256; this parameter doesn't modify the source registry, snapshots, or the default checks of later releases. Reviewing and `accept`ing reference sources follows the `peach-reference-evidence` skill, and manual notes aren't overwritten by the web page.

Reviewed temporary npm backport patches are registered in `scripts/npm-backports.json`: the applicable directory, package name and version, advisory, pinned source, tarball path, SHA-512 integrity, and expiry. The audit still outputs the full report, and records `verified_backport` only when every high-severity item traces back to a verified patch package. Unregistered high or critical vulnerabilities, expired records, and missing or mismatched locks and tarballs still block the release. When an upstream fixed version is available, upgrade and remove the corresponding registration.

### Taking over Dependabot updates

Dependabot PRs are always taken over locally, never merged on the web:

- The two npm manifests each have a layer of derived artifacts: the root `package.json` corresponds to `web/vendor/**` and the version comments in `web/index.html`, and `frontend/package.json` corresponds to the main interface and standalone page bundles in `web/dist/`. Dependabot can't compute these, and the token its workflow gets is read-only, so it can't push back to `dependabot/**`; as a result, `npm run check:vendor` or the frontend artifact check fails. That doesn't mean the dependency itself has a compatibility problem.
- uv and github-actions have no derived artifacts, but master is integrated locally and is usually ahead of origin. Merging on the web would make the two diverge, and merging back would require a merge on master in the main checkout, which `scripts/githooks/` rejects.

The weekly updates are taken over all at once in an isolated [worktree](../dev/GLOSSARY.md):

1. Run `scripts/adopt_dependency_bump.py --all-open --co-author '<tool> (<model>) <vendor noreply>'` and look at the PRs it lists and their manifests.
2. Add `--apply`. It processes PRs in ascending number order, one commit per PR: it fetches the branch, three-way merges only its manifest changes, recomputes derived artifacts for npm, and runs `uv lock --check` for uv.
3. When two PRs change adjacent lines, the script stops, reports the conflicting files, and prepares the commit message in `build/adopt-pr-<number>.txt`. Follow the steps it prints to resolve the conflict, recompute, and commit, then run `--all-open --apply` again; PRs already taken over are skipped by their commit messages.
4. Run `test.ps1 full`, go through `ready` / `integrate`, push master, and then close the PRs one by one with the `gh pr close` commands it prints. The PRs show as Closed rather than Merged, because the commits were redone locally.
5. In the same round, run `scripts/check_reference_updates.py check --cadence weekly --diff` to check upstreams Dependabot doesn't cover: whether amane, pinned by SHA, has moved forward, and whether reference sources that Peach consumes directly or copies verbatim have changed. When amane moves forward, update it on a separate branch.

For a single PR, use `--pr <number>`; the flow is the same. `.github/dependabot.yml` combines minor and patch updates into one PR per ecosystem, and semver-major updates get one PR per package; read the changelog before taking one over. Major versions that require code changes are migrated and verified in an isolated worktree.

For dependencies that can't be updated, record the old and new versions, the specific compatibility problem, the failure evidence, and the condition for resuming, item by item, and finish the other updates. Runtimes follow the platform scope and official support cycles; changes in reference sources serve only as evidence.

## Freezing inputs and verification

1. After targeted regression and any applicable preview confirmation, and before heavy verification, review dependencies and security updates again, record the commit, manifests, locks, and pinned sources, and freeze this batch's inputs. If checks are incomplete or security updates are still pending, deal with the inputs first and don't start the full regression or artifact builds; the freeze check can't be postponed until after integration, packaging, or a production restart.
2. Complete the official full runs on Windows and macOS and the applicable artifact verification against the frozen inputs, then go through `ready` / `integrate` and runtime verification. Valid test records from the same environment are reused according to the official entry point, and only checks affected by changes are added; whether artifacts can be reused is decided by the actual source, locks, build entry point, and target platform. Changes to documentation or the maintenance CLI don't trigger rebuilding the amane bridge and Docker verification artifacts when the runtime content hasn't changed.
3. Ordinary updates that appear after the freeze are registered for the next batch. When a security update that must be handled appears, add it separately, refreeze, and verify the parts actually affected, rather than rerunning the whole batch indiscriminately.

### What the release rehearsal accepts

The Release rehearsal triggered by a version commit completes the following acceptance on GitHub-hosted runners, and `--ship` creates the tag only when all of it passes. Ordinary pushes to master end at the `validate` job and don't build installers; manual runs only build and accept, without uploading public assets. A version release doesn't cancel runs in progress for the same target.

| Job | What it accepts |
| --- | --- |
| `ffmpeg` | Cross-compiles Windows FFmpeg, untrunc, and the corresponding source packages; the cache identity is bound to the pinned source, build scripts, toolchain, and platform, and they're rebuilt on a cache miss or verification mismatch |
| `windows` | Prepares the full dependencies with `uv sync --locked --all-extras`, shared by the install directory regression and the PyInstaller build; runs `test.ps1 -Scope packaging -Focus test_desktop_installer`, then builds and splits the release packages |
| `desktop-smoke` | Downloads only the candidate artifacts, without checking out the full source: the full ZIP, the directory rebuilt from the app update package and tool packages, silent install and uninstall of the installer, the lite installer, and in-flight task protection and resumption after overwriting with `smoke_update_tasks.py --apply` |
| `macos` | Apple Silicon (`macos-15`) and Intel (`macos-15-intel`) are built separately, with matching interpreter, dependencies, and target architecture |
| `macos-smoke` | Downloads only the candidate DMG: `hdiutil verify`, read-only mount, the Applications link, the license, `codesign` verification, the Sparkle framework, and native architecture, then runs `scripts/smoke_macos.py` outside the source tree |
| `docker` | Builds amd64 and arm64 on native runners, accepts them with `scripts/smoke_docker.py` using temporary volumes, and saves the images and image ID records |

The acceptance host loads helper modules from `scripts/` in the same checkout and checks the bundled amane runtime against the release lock; the app under test is started with `PYTHONPATH` cleared and a PATH with development tools removed. All data is in temporary directories.

Docker acceptance takes the upgrade starting points from the `latest` and `edge` actually published on Docker Hub, and tests only once when both tags point to the same image: it first completes first-time setup and a sample scan with the published image, then starts the candidate image on the original test volume and checks authentication, database records, pending migrations, and the pre-migration backup. For amd64, it also verifies a version-skipping upgrade once with an old image pinned by digest.

The following two items aren't part of the Release workflow; run them manually as needed:

- "Windows in-place upgrade check" in Actions: fill in the published starting version, the target version, and the full build commit of the target artifacts. It verifies in-place extraction of the ZIP and in-place installation of the installer separately, each covering both the default data directory and a directory set by `PEACH_DATA_ROOT`. It uses published artifacts and doesn't rebuild or publish.
- `scripts/smoke_online_update.py` verifies online updates and rollback on failure.

### Upgrade compatibility check for older clients

Installed standalone packages read the new version's release entries and update packages with their own code, which can't be changed at release time. `scripts/update_compat.py` reads this version with the update code, as is, from each published version tag within the supported range. It fails when an older client wouldn't select the new version, can't read the tool manifest, or finds a tool in the manifest that it doesn't recognize and that the runtime can't supply ([ADR-0120](../adr/0120-standalone-update-client-compatibility.md)).

The `windows` job of the Release workflow runs this check after splitting the release packages and generating delta packages, and before uploading the candidate artifacts; on failure the job aborts, and the tag has no rehearsal output to publish. For this, the job does a full checkout to get all version tags; if it can't get the tags, the check fails rather than being skipped. `tests/test_standalone_update.py` covers the same checking logic with synthetic artifacts. To check real artifacts locally, run this in a checkout with all release tags, against the split release directory:

```text
python scripts/update_compat.py --packages release --version <version>
```

## Cutting the version

Run this in the main checkout on a clean master:

```text
python scripts/release_tag.py --bump auto --apply
```

It decides the bump from the range between the previous version tag and HEAD: a `feat` commit, a commit with the breaking marker `!`, or a new file in `migrations/` bumps minor, and everything else bumps patch. Major is bumped only once, at 1.0, by passing `--bump major` manually, with a separate ADR ([ADR-0012](../adr/0012-version-and-update-boundary.md)). The version number is defined only in `__version__` in `src/peach/__init__.py`, following pre-1.0 SemVer with one step per release, so every `X.Y.Z` has downloadable artifacts; the Git commit is the build identifier, and the `vX.Y.Z` tag is the release point.

`--bump` writes `__version__` and turns the `Unreleased` section of `CHANGELOG.md` into this version. Each entry is written as "English / Chinese"; the Release body puts English first and collapses the Chinese and the downloads section (`scripts/changelog.py`). It only writes files without committing, and prints the section for this version for a person to check; without `--apply`, it only prints the plan.

It refuses outright in these cases:

- The range doesn't change runtime content (only documentation, skills, tests, and the like changed), so the resulting package would be the same as the previous tag.
- The direct download links in the Chinese and English READMEs don't point to the current published version.
- For minor versions and above, the update notice for this version hasn't been written in `src/peach/release_notices.py` ([ADR-0152](../adr/0152-release-notice-after-upgrade.md)), or the record of reviewing the notice item by item, `build/release-notice-review.json`, is missing: each item must state why users will clearly notice it and why the registered meaning of its icon fits, and why the other entries aren't in the notice. It also refuses when the record doesn't match the digest of the current notice. The notice's `features`, together with the issue or PR numbers in `refs`, are the highlights at the start of the Release body, and older versions show only this group when checking for updates.
- Before writing files, it rechecks both npm audits and stops on any high vulnerability, leaving the version file untouched. `--apply` also runs `release_review.py` first, and when the checks are incomplete, the version file stays as is.

## Release notes review

When summarizing `Unreleased`, take the actual behavior of the last public release tag as the baseline. Use commit subjects and PRs to find omissions, and check user-visible changes by comparing the previous release with the candidate commit. Combine additions, changes, and same-version fixes of the same feature into a final description. For capabilities that already existed in the previous version, record only the behavior new in this version. When one PR contains several independent changes, they can be split into separate entries.

The in-app **Highlights** and the start of the Release share the same group of entries. Security fixes and breaking changes are selected automatically, followed by hand-picked entries and the `features` of the upgrade notice. When reviewing, give priority to fixes that restore startup, playback, collection, or data access, and to changes that would affect the decision to upgrade. Add `<!-- release-highlight -->` at the end of each selected bilingual entry; both displays reuse the original entry. Patch versions can generate highlights from the changelog alone. When a manual action is required after upgrading, write the steps in the notice's `attention`; when users need to prepare something before upgrading, write the action in the corresponding breaking change entry.

After cutting the version, run:

```text
python scripts/changelog.py --review <version> --to build/changelog-review.json
```

The checklist contains the previous release's original log, a link to the differences between the candidate and the baseline, and the history related to each entry's text or source numbers. For each entry, write in `change` the real change relative to the previous release. When you find duplicates or items wrongly listed as new, revise the changelog directly and regenerate the checklist. To generate the checklist for an earlier pinned release commit, specify the commit with `--review-ref`.

`--ship --apply` and late tagging both read this checklist: they refuse when it's missing, doesn't match the candidate commit and final log, or has entries without `change`, and they also refuse duplicate entries within this version.

## Tagging and publishing

### Releasing in one go: `--ship`

After a person has confirmed the version section, run:

```text
python scripts/release_tag.py --ship --apply
```

It runs these steps in order: commit `src/peach/__init__.py` and `CHANGELOG.md` (message `chore(release): 版本 <new version>`) → push master → check this commit's Test workflow every 30 seconds → after Test turns green, wait for the Release rehearsal on the same commit to succeed → recheck both npm audits → create and push an annotated tag → wait for the GitHub Release to finish uploading all artifacts used by the README direct download links, then separately commit `docs(readme): 下载直链指向 <tag>` and push. Without `--apply`, it only prints the steps.

- It refuses before doing anything when: not on master, the changelog lacks this section, the tag is already taken (locally or remotely), or the working tree has changes other than the two version files. The tag points to the release commit, so whatever gets included is what gets released.
- Each wait is at most 4 hours by default (`--timeout`, in seconds). This limit is set for the whole rehearsal: both macOS architectures may need to compile media tools from source.
- It stops immediately, rather than waiting for the timeout, when it's certain no result will come: Test has finished but isn't green; 5 minutes after the push there's still no Test or rehearsal run; or a self-hosted runner job is queued while no runner with those labels is online (listing runners requires admin permission; when it can't read them, it stops after 5 minutes in the queue). Queues on hosted runners are waited out as normal. The error states the job name, labels, and time waited.
- If it stops midway (network loss, CI still running, timeout), run the same command again: each step checks the current state first, so what's already committed isn't committed again, what's already pushed isn't pushed again, and it never tags unless Test is green.
- After tagging, the README still points to the previous release until the artifacts are complete; after an interruption, finish it with `--point-readme --apply`.

### Late tagging

For when the release commit is already pushed and only the tag is missing:

- `python scripts/release_tag.py` only checks: local and GitHub master match, the latest Test on this commit is all green, `CHANGELOG.md` has a section for this version, and the tag doesn't exist. Only with `--apply` does it create the annotated tag, and it pushes only this tag.
- If master has moved forward after the confirmed release commit was pushed, use `--release-sha <full commit SHA>` to check the release plan for the pinned commit: the version and changelog are read from the selected commit, and it checks main-line membership, the latest green Test on the same commit, usable rehearsal output, and whether the tag is taken; after confirming the output, add `--apply`. It pushes only the tag and leaves the current master as is.

The changelog section is a hard requirement; if it's missing, draft it with `--bump` first. Version tags aren't overwritten; for the next version, change `__version__` first. When a failed push leaves a local tag, confirm who it belongs to before handling it manually, and don't force-push. Tagging means a public pre-release; it doesn't mean replacing the local production entry point (see [Local runtime instance](LOCAL_RUNTIME.md)).

### Release announcements

Set `peach.releaseAnnouncementScript` in your local Git configuration to the absolute path of a trusted Python script, and the announcement runs after the GitHub release. `--ship`, late tagging, and `--point-readme` pass this run's `--repo`, `--tag`, and `--timeout` to the script; the script is responsible for waiting for the release to finish, sending, and deduplication, and returns a JSON record on standard output. On failure, the release result is kept with `announcement_error` attached and the process returns non-zero; after fixing the problem, finish it with `--announce-tag vX.Y.Z --apply`. Dry runs and checkouts without this setting skip the announcement.

### `release_tag.py` parameters

| Parameter | Effect |
| --- | --- |
| `--bump auto\|patch\|minor\|major` | Advances `__version__` and drafts the changelog |
| `--ship` | Commits, pushes, waits for Test and the rehearsal, tags, and switches the README direct links |
| `--point-readme` | Once the current version's artifacts are complete, switches the README direct download links to them and pushes master |
| `--announce-tag vX.Y.Z` | Runs the announcement for an existing GitHub version tag |
| `--release-sha <SHA>` | Late-tags a specified main-line commit that has passed CI |
| `--verify-sha <SHA>` | Only checks the specified commit's main-line membership and Test, for the Release workflow's `validate` job |
| None of the modes above | Late-tags the current master |
| `--apply` | Actually executes; without it, only prints the plan |
| `--timeout <seconds>` | Upper limit for each wait, 4 hours by default |
| `--reference-evidence SOURCE=FILE` | Only usable with `--bump`; provides reference text for this run |
| `--repo` | Target repository, `peach-mitao/peach` by default |

Mode parameters are mutually exclusive: `--release-sha` can't be combined with `--bump`, `--ship`, or `--verify-sha`.

### Tag pipeline

| Job | Depends on | What it does |
| --- | --- | --- |
| `validate` | — | Checks that the tag commit is in master's history, that Test passed on the same commit, that the tag matches `__version__`, and that the changelog has this version |
| `release` | `validate` | Uses `scripts/github_release_candidate.py` to fetch the desktop and macOS artifacts from the successful rehearsal of the same commit, generates and signs `SHA256SUMS.txt`, and creates a GitHub pre-release |
| `sparkle-appcast` | `release` | Generates and publishes the macOS update feed when the repository variable `SPARKLE_APPCAST_ENABLED` is `true` |
| `r2-mirror` | `release` | Copies to the R2 download mirror and registers the version index |
| `docker-publish` | `release` | Pushes the accepted image; skipped when the repository variable `DOCKERHUB_USERNAME` is empty |
| `project-board` | `release` | Triggers the project board sync |
| `gitgud-backup` | `release` | Triggers the GitGud artifact backup |
| `publication-report` | All of the above | Summarizes the "发布同步回执" (publication sync receipt) |

When a publishing job fails, rerun that job; the tag stays as is.

After publishing, look at the "发布同步回执" (publication sync receipt) of the tag run, and check GitHub Release, Docker Hub and GHCR, the R2 fallback download, and the macOS update feed separately. GitGud and the project board only show "已触发" (triggered), so follow through to the final result of each workflow. The receipt also lists the app version and commit the online demo actually uses; when they differ from this release, decide whether to sync separately based on the demo scenarios this release's changes touch.

## Signing

### Windows update package signing

Windows standalone packages use built-in public keys (`PUBLIC_KEYS` in `src/peach/release_signing.py`) to verify the Ed25519 signature of each version's `SHA256SUMS.txt`, and clients with public keys install only versions whose signature verifies; when neither download source verifies, the client stays on the current version and prompts the user to download manually from the release page. For the trade-offs, see [ADR-0137](../adr/0137-release-sums-ed25519-signature.md).

- After the `release` job of the tag pipeline generates `SHA256SUMS.txt`, it passes the secret `PEACH_RELEASE_SIGNING_KEY` of the `release` environment to `scripts/sign_release.py` over standard input, and the signature file `SHA256SUMS.txt.sig` is uploaded with the Release. The `release` environment allows deployment only from `v*` tags.
- When the source already has a public key but the secret is empty, the job fails rather than publishing an unsigned version. When the source has no public key and no private key is given, signing is skipped.
- To generate a key pair: `scripts/sign_release.py --generate-key <private key file>`. The private key is written only to that file, which it refuses to overwrite if it exists, and the output contains only the public key; put the private key file in an offline backup and write it from standard input with `gh secret set PEACH_RELEASE_SIGNING_KEY --env release`.
- Rotation: append the new public key to `PUBLIC_KEYS`, put both the old and new private keys in the secret, one per line, and the signature file gets one line for each; once all clients that still need automatic upgrades recognize the new public key, delete the old private and public keys.

### macOS update feed (Sparkle)

The macOS app ships with Sparkle 2, with the version and digest pinned in `scripts/sparkle-macos.json`. When `PUBLIC_ED_KEY` in `src/peach/sparkle_update.py` has a value, the build writes `SUPublicEDKey` and the update feed address; when it's cleared, the build doesn't write these keys, and **Check for updates** in the menu bar goes back to version checks and system notifications. For the trade-offs, see [ADR-0130](../adr/0130-macos-sparkle-in-app-update.md).

Release-side settings:

1. The private key is in the secret `SPARKLE_ED_PRIVATE_KEY` of the `release` environment, and the maintainer keeps a separate offline backup. To import it into the Mac keychain, use `generate_keys -f <private key file>` from the Sparkle release package. The app is ad-hoc signed, so this key can't be rotated; if it's lost, installed clients can only be reinstalled manually.
2. The same environment needs the R2 secrets `PEACH_R2_ACCESS_KEY_ID`, `PEACH_R2_SECRET_ACCESS_KEY`, and `PEACH_R2_ENDPOINT`, and the variable `PEACH_R2_BUCKET`.
3. When the repository variable `SPARKLE_APPCAST_ENABLED` is `true`, the tag run runs the `sparkle-appcast` job: the official `generate_appcast` generates appcasts for both architectures, `scripts/sparkle_appcast.py` adds the migration number and writes English and Simplified Chinese release notes from `CHANGELOG.md`; after checking the version, download address, size, release notes, and signature, it uploads to `https://downloads.peach.video/sparkle/macos-<arch>.xml`. Without an appcast, Sparkle's check reports that the update feed is unavailable.
4. For each architecture, the job generates a delta package from the previous public disk image with a valid signature (`scripts/macos_update_delta.py`), actually applies the patch, checks the signature of the rebuilt app, and then signs. Delta packages are uploaded to the GitHub Release and backed up to `sparkle/deltas/` in R2; only after both are read back and verified does it publish an appcast pointing to the GitHub delta packages. When a delta package fails verification, this version's appcast offers only the full disk image.
5. Older versions without a public key can't upgrade through Sparkle to a version with a public key; they need one manual install.

macOS packages use local ad-hoc signing, without Developer ID signing and notarization, and aren't published as signed release packages.

## Download mirrors and backups

### Where clients get updates

The version check in standalone packages reads both GitHub's public release records and the public version index on R2, and picks the highest downloadable version, preferring GitHub for the same version; release notes always point to GitHub. When either source is unavailable, it still checks the other, and when neither is obtained, it shows that the check failed. When downloading an update package, a full package, or a lite installer's tool packages fails or doesn't verify, it fetches the same-named file of the same version from the other source, verifying each time against the size and SHA-256 in the original release record; it doesn't switch to another version or loosen verification. So the R2 mirror is the only update source for clients that can't reach GitHub.

### R2 download mirror

After the Release is public, the `r2-mirror` job of the tag pipeline downloads its artifacts, `SHA256SUMS.txt`, and the signature, and hands them to `scripts/release_r2.py`, which uploads them to R2 as is. Only after downloading each one in full from `https://downloads.peach.video` and checking its size and SHA-256 does it rewrite the public version index `releases.json`. Credentials are the R2 secrets and variables in the `release` environment, shared with Sparkle.

- The mirror keeps only the latest three versions (`KEEP`): after a new version is registered in the index, older version directories are deleted; artifacts on GitHub aren't affected. Uploading versions older than the retention range is refused.
- Before uploading, it estimates the peak as the bucket's actual usage plus this run's files, and stops when that exceeds 8 GB by default (adjustable with `PEACH_R2_MAX_BYTES`). This check can't limit other buckets in the same account and doesn't replace protection against request-based billing.
- Version files are set to long-term caching, while the public version index is cached for only one minute. Overwriting uploads of version files is forbidden, so rerunning the job must write the same bytes.
- When the job fails, clients that can't reach GitHub stay on the previous mirrored version; just rerun this job.
- Public download traffic from R2 is free, while storage and requests are billed against the account's shared quota. Budget alerts only notify and don't stop the service, and R2 offers no zero-cost hard cap. Deployments that must never incur usage-based charges shouldn't enable R2 publishing.

### GitGud backup

GitGud is only a backup and doesn't run acceptance:

- After pushes to master and version tags, `gitgud-mirror.yml` pushes the same ref to GitGud with `ci.skip`, without force-pushing; if the two sides diverge, it reports an error and stops.
- After the Release is published, the `gitgud-backup` job manually triggers this workflow's artifact backup for the tag. Artifacts are uploaded by GitGud's own Linux runner, because Cloudflare in front of GitGud rejects files over 100 MB uploaded from GitHub Actions with a 413. The workflow pushes `.github/gitgud-backup.gitlab-ci.yml` as the only `.gitlab-ci.yml` to GitGud's `release-backup` branch, triggers the pipeline through the API with `PEACH_BACKUP_TAG`, and waits for it to finish.
- The pipeline takes scripts from the master synced to GitGud and runs `scripts/publish_gitlab_release.py --github-release <tag>`: it downloads the GitHub Release's artifacts, `SHA256SUMS.txt`, and the signature, checks each one against the SHA-256 recorded by GitHub, stores them in the GitGud package registry, and registers a Release, keeping the checksums and signature as is. When GitGud already has a Release for this version, it skips directly.
- For older versions, run "GitGud backup" manually in Actions and fill in the version tag to store them retroactively.
- The credential is the repository secret `GITGUD_MIRROR_TOKEN`: a project access token on GitGud with the `api` scope and the Maintainer role; once it expires, both pushes and backups fail. A project bot token can't create new project tokens, so creating or renewing one has to be done on the web with the project owner's account.

R2 keeps only the latest three versions, while GitHub Release and GitGud keep all versions.

## Publishing Docker images

The image content is determined by the [Dockerfile](../../Dockerfile): the Python base image and uv version are pinned in it; the app and the separate amane environment each use their own `uv.lock`; the app is installed as a non-editable package that includes the web and migration resources; the image runs as UID/GID 1000 by default, and both architectures include FFmpeg, FFprobe, OpenSSL, the separate amane environment, cloudflared, and untrunc; uv and Git are used only in the build stage. The build context allows only code and resources, and excludes worktrees, media, real databases, and credentials.

untrunc (GPL-2.0-or-later) statically links the FFmpeg libraries it uses for repair (LGPL-2.1-or-later). The image's `/usr/local/share/doc/untrunc` contains both licenses, the original source archives, pinned hashes, the build script, and the build configuration. To rebuild offline, copy that directory to a Debian build environment of the same architecture and prepare the same Python, build-essential, NASM, and pkg-config as the image. In the copied directory, create `rebuilt/sources`, copy the two archives from `sources/` into it, and run `bash scripts/build_untrunc_linux.sh "$PWD/rebuilt"`. The resulting program is `rebuilt/untrunc`. [Source lock](../../scripts/untrunc-sources.json)

- The `docker` job in the rehearsal builds candidate images on native amd64 and arm64 runners, without QEMU emulation, and saves the images and image ID records after acceptance.
- `docker-publish` on the tag runs after the GitHub Release succeeds: it checks the image IDs of the two candidates, pushes `<version>-amd64` and `<version>-arm64`, then assembles a multi-architecture index that the version number, `edge`, and `latest` all point to, and reads back to check the digest and architectures. Docker Hub (`longmeidao/peach`) is pushed first, then GHCR (`ghcr.io/peach-mitao/peach`) gets the same image ([ADR-0147](../adr/0147-image-also-published-to-ghcr.md)). When the desktop packages weren't published, the Docker version number, `edge`, and `latest` all stay as they were.
- Docker Hub publishing uses the repository variable `DOCKERHUB_USERNAME` and the secret `DOCKERHUB_TOKEN`; GHCR uses the workflow token. When the variable is empty, `docker-publish` is skipped entirely, and build acceptance in the rehearsal runs as usual.
- When a version has been pushed to Docker Hub but not to GHCR, run "Republish to GHCR" manually; it copies by digest as is, without rebuilding.
- The Docker Hub overview text comes from [docs/dockerhub/README.md](../dockerhub/README.md). When the image, ports, directories, or Compose examples change, update that file in the same batch; after merging into master, "Docker Hub overview sync" updates the text and short description and reads them back from the public API to check. To sync again, run it manually on master. It prefers the overview-specific secret `DOCKERHUB_DESCRIPTION_TOKEN` and falls back to `DOCKERHUB_TOKEN` when that isn't configured; when Docker Hub refuses the update, check whether the dedicated token has permission to edit descriptions.

## Release-side Sentry configuration

### Where the DSNs come from

`release.yml` reads `PEACH_SENTRY_DSN` and `PEACH_LIBRARY_SENTRY_DSN` from GitHub repository variables in the workflow-level environment, and PostHog's `POSTHOG_PROJECT_TOKEN` and `POSTHOG_HOST` are also read from repository variables. At build time, `scripts/write_reporting_config.py` writes them into `sentry.json` at the package root: on Windows it's called by `build_windows.ps1`, on macOS by `build_macos_standalone.py`, and the Docker image receives them as build arguments of the same names, with the file in the wheel's `peach/_resources/`.

All three builds in the Release workflow, Windows, macOS, and the image, use the enforcement switch (`-RequireReporting`, `--require-reporting`, `PEACH_REQUIRE_REPORTING`): the release build fails when either DSN is missing, invalid, or both point to the same project. When running the Release workflow manually on a fork, configure these two repository variables first too. Local builds without the switch write empty values. For the receiving projects and how to query them, see [Telemetry backend](TELEMETRY_BACKEND.md).

### Source maps

The official frontend build generates matching JavaScript, source maps, and deterministic Debug IDs in `build/sentry/browser/`, and the public `web/dist` contains only the official JS/CSS. The Windows and macOS build jobs each run `npm --prefix frontend run sentry:upload` after their build: it needs the secret `SENTRY_AUTH_TOKEN` and the repository variables `SENTRY_ORG` and `SENTRY_PROJECT`, and skips the upload when any of them is missing. Before uploading, it checks that the private JS and the distributed JS match byte for byte and that maps correspond to Debug IDs. Whether the maps can be used for Sentry symbolication has to be checked against new events received by the backend; a successful build doesn't mean symbolication works online.

## README direct download links

The direct download links in the Chinese and English READMEs (`README.md`, `README.zh-CN.md`) point to the current published version:

- Before cutting the version, `--bump` checks that both READMEs point to the current version and refuses if they don't.
- After tagging, `--ship` waits for the Release to finish uploading all artifacts used by the direct links, then separately commits the link switch and pushes; after the switch commit, it checks that both READMEs on the remote master point to the new version.
- When the link switch is interrupted, finish it by running `python scripts/release_tag.py --point-readme --apply` on master for that version: links already switched aren't switched again, and a commit that was made but not pushed is only pushed.
