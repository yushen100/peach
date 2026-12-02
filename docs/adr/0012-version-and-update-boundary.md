<!-- translated-from: docs/zh-CN/adr/0012-version-and-update-boundary.md sha256:2ca35395fb6f -->

# ADR-0012: A single source for the version, and a check-only update boundary

**English** · [简体中文](../zh-CN/adr/0012-version-and-update-boundary.md)

- Status: Accepted
- Date: 2026-08-15
- Revised by: [ADR-0130](0130-macos-sparkle-in-app-update.md) ("check only, never install" no longer covers standalone packages: the macOS standalone package downloads, verifies the signature of, and installs updates in the app through Sparkle 2)
- Revised by: [ADR-0137](0137-release-sums-ed25519-signature.md) ("check only, never install" no longer covers standalone packages: the Windows standalone package updates in the app and verifies the Ed25519 signature of the release digest before installing)

## Context

Peach used to keep its version in three places at once: `pyproject.toml`, `peach.__version__`, and the FastAPI constructor arguments, with actual values of 0.2.0, 0.1.0, and 0.2.0 respectively. The tray's "Check for updates" ran Git directly on the Win32 message thread and then popped up a modal MessageBox; when the repository failed the ownership check on drive R:, it only showed "cannot read", and the confirmation box also blocked tray interaction.

The main repository now has a private GitHub remote (`origin`), with Dependabot and a GitHub Actions test workflow. But Codex/Claude still use separate worktrees, and automatically pulling or overwriting a worktree would break the parallel integration boundary, so the boundary that "Check for updates" stays read-only remains unchanged.

## Decision

- `src/peach/__init__.py::__version__` is the only version source; setuptools generates the package metadata through a dynamic attr, and the FastAPI health/OpenAPI and the tray all read the same value.
- Use pre-1.0 SemVer. Fixes bump patch; compatible features bump minor; breaking data or interface changes bump minor and must come with an ADR, a formal migration, and acceptance at the same time. Release commits use a local `vX.Y.Z` tag.
- The tray shows the package version, branch, eight-character commit, worktree state, and update channel. Every Git read explicitly passes a repository-level `safe.directory` and doesn't change the user's global Git configuration.
- Without `origin`, it reports "Local development build · no update source". Once one is configured, `git fetch --prune origin` runs in the background only when the user clicks explicitly, and then the current branch is compared with upstream for ahead/behind.
- The update check never checks out, merges, pulls, resets, or installs; when an update is found it only reports it, and integration happens in the main checkout after manual review following the worktree flow.
- Normal tray actions only use pystray's non-modal system notifications. Git, network, and comparison work must not run on the tray's message thread.

## Rejected alternatives

- **Keep syncing the three version strings by hand**: they have already drifted in practice and can't serve as a basis for releases.
- **`git pull` on click**: would overwrite or conflict with in-progress changes by the user and agents.
- **A self-built update server/installer**: there are currently no releasable artifacts or remote channel, so this is false complexity.
- **A modal MessageBox for reporting ordinary status**: blocks the notification area's message loop and also exposes scaling problems under HiDPI.

## Consequences

From 0.2.1 on, the version, API, and tray agree; the update check can genuinely distinguish not configured, up to date, behind, ahead, and diverged, while staying read-only. Once there are signed artifacts, download/signature verification/atomic switchover can be added in a new ADR; the current button can't simply be extended to overwrite the worktree automatically.

## Revision: the bump level is decided by the integration script (2026-09-05)

The SemVer rules above weren't followed from 0.7.x on: `scripts/agent_worktree.py integrate` only bumped patch automatically, so features and fixes were recorded at the same level, and the version went from 0.7.24 to 0.7.27 within one day. The decision now belongs to the script, based on commit types, and a person no longer picks the level each time:

| Level | When it moves | Criterion |
| --- | --- | --- |
| patch | Fixes that don't change behavior, refactors, copy, builds | None of the merged commits has `feat` or a breaking marker |
| minor | New features, or a change in data format | Any commit subject starts with `feat` or has `!`, or a file is added under `migrations/` |
| major | 1.0: the standalone distribution works out of the box for strangers, and the configuration and ledger formats are committed to compatibility | Manual `--bump major`, plus a separate ADR |

Both levels require that "the change made it into runtime artifacts": an integration that only touches documentation, skills, and tests doesn't change the version number. Breaking changes still only bump minor before 1.0, consistent with the decision above; an explicit `--bump` level is an override, and `none` means no change.

## Revision: the version number follows releases (2026-09-07)

The previous section handed the level to the script, but the timing of the bump stayed with integration: `integrate` bumped one step every time it touched runtime inputs. Dozens of integrations a day each used up a version number: in the three days from 2026-09-05 to 09-07 there were 85 `chore(release)` commits, 22 of them minor, while there were only 4 GitHub pre-releases in the same period. In SemVer, a "version" refers to a released artifact; the other 81 version numbers had no artifact at all, and the minor position recorded "how many features were written today".

- The version number only advances at release points, through `scripts/release_tag.py --bump {auto,patch,minor,major}`. The level criterion is unchanged (`bump_part_for()` in `scripts/version_bump.py`), and its input is the range "from the previous version tag to HEAD"; when that range only touches documentation, skills, and tests, the release is refused, since such a package would be byte-for-byte identical to the previous tag.
- `integrate` doesn't touch `__version__`; the `version` in its result is only the current value. Which build runs on the main line is identified by commit: `build-info.json` ships with the package, and the tray uses it to work out how many commits it is behind.
- `/healthz` reports `build_commit` (null when running from source), and `deploy_windows_tray.py` uses it to check the production entry point. There are many builds under the same version number, so comparing only the version number can't prove the binary was replaced.
- Releases must come with a changelog. `CHANGELOG.md` is maintained following Keep a Changelog 1.1.0; `--bump --apply` finalizes the unreleased section under the new version number and writes it back to the file without committing; `--apply` requires that section to exist before tagging.
- The body of the Release page is exactly that section plus an installation note, generated by the workflow on the tagged commit with `changelog.py --notes`; without that section nothing is released, and no fixed text stands in for it. Users only read the Release page; a log written in the repository but never delivered there might as well not have been written.
- Only one point in the whole release chain needs human judgment: whether the wording of that section is right. `--bump --apply` carries it unchanged in its output, and after confirmation, `--ship --apply` does the commit, push, wait for Test to turn green, and tagging in one go. The criteria are still enforced by the script (it refuses when not on master, when the section is missing, when the tag is taken, or when the workspace carries other changes, and it never tags if Test isn't green), so a person doesn't need to remember which step the process is on. Handing "follow these four steps" to a person outsources what the machine should do: the steps themselves involve no judgment; the judgment is only in the wording.
- Pre-release suffixes (such as `0.29.1-beta` or `0.0.1a`) aren't used. 0.x itself is the initial development stage declared by SemVer item 4; in the specification, a suffix means "a series of candidates for the same target version" and only makes sense with a target version, and the only time it should be used is the `1.0.0-rc.N` round before 1.0. PEP 440 also normalizes `0.29.1-beta.1` to `0.29.1b1`, so the package metadata and the tag wouldn't be equal, which is exactly the kind of drift the first section of this ADR sets out to eliminate. "Still in testing" is expressed by the GitHub pre-release flag, the pre-1.0 note in the README, and the tray's update channel, not in the version number.
- Released tags and version numbers already used are never changed: SemVer item 2 requires version numbers to only increase, and item 3 requires released content never to be modified. Numbers like `0.28`–`0.29` that have no artifacts are simply left empty, and the next release moves up from the current `__version__`. `CHANGELOG.md` back-fills only the versions that have artifacts, without renumbering, changing tags, or replacing artifacts; the body of an already published Release can be filled in with the corresponding section of `CHANGELOG.md`, since the description text isn't part of the released artifact.

## 1.0 gate (2026-09-07)

What 1.0 lacks isn't a feature list but a **commitment surface**: after 1.0, every breaking change must bump major, and without a clear commitment surface the major position is just decoration. `1.0.0` is released only when all eight items below hold; the candidate round before it is written as `1.0.0-rc.N`.

| # | Item | Status (2026-09-07) |
| --- | --- | --- |
| 1 | Windows and macOS both have standalone artifacts that run without a local source installation | Windows has one; macOS still runs from source |
| 2 | Standalone packages can update themselves and roll back on failure | Windows already downloads, installs, and rolls back from within the page; macOS lacks an artifact |
| 3 | A real out-of-the-box acceptance from the artifact on a brand-new machine (no `peach-data`) | ADR-0023 tested this in source form; it needs to be rerun in artifact form |
| 4 | Ledger schema commitment: after 1.0, a migration that requires export and rebuild to upgrade counts as a breaking change and bumps major | Not declared |
| 5 | `config.toml` key names are frozen; a rename must come with a migrator and keep compatible reading for one version | Not declared |
| 6 | HTTP API split into public and private: state which paths are external contracts; the rest can change shape at any time | Not declared |
| 7 | The bilingual READMEs are aligned, plus a SFW demo dataset | The READMEs are aligned; the dataset is on the to-do list |
| 8 | To-do item 14, "Artifacts and update channels", is closed | Not closed |

Items 4, 5, and 6 are pure declarations and need no code, but once declared they can't be taken back, so they must be confirmed in the same batch as items 1, 2, and 3.

"Leaving the testing stage" is a definite action in this repository, changing three places together: remove `--prerelease` from `release.yml`, remove pre-1.0 from the README, and change the tray's update channel text to the stable channel. It can happen before 1.0 (for example, starting official releases from some 0.x), or at the same time as 1.0; but don't tie it to "the features are complete": what decides it is the commitment surface, not the number of features.
