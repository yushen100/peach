---
kind: howto
---

<!-- translated-from: docs/zh-CN/dev/DEVELOPING.md sha256:50ca258f027d -->

# Getting started with development

**English** · [简体中文](../zh-CN/dev/DEVELOPING.md)

This guide walks you through your first change to the Peach code: preparing tools, running Peach locally, the rules to follow when you change the backend or frontend, running tests, and committing and opening a PR. Each step gives the commands and expected results, and links to dedicated documents for details. For how to open an issue and what PR review looks at, see [Contributing to Peach](../../CONTRIBUTING.md). For the project terms used here, see the [Glossary](GLOSSARY.md).

You can complete a contribution with this guide without an AI agent. [`AGENTS.md`](../../AGENTS.md) and `.claude/skills/` are working conventions written for agents; the last section explains how to use them.

## Prerequisites

| Tool | Requirement | Notes |
| --- | --- | --- |
| Git | Any current version | Commit with your own `user.name` and `user.email` |
| [uv](https://docs.astral.sh/uv/getting-started/installation/) | At least the lower bound of `[tool.uv] required-version` in `pyproject.toml` | Manages the Python interpreter, virtual environment, and lock file |
| Python | 3.14 (pinned by `.python-version`) | You don't need to install it separately; uv downloads it automatically |
| Node.js | 24 or later (`engines` in `frontend/package.json`) | Needed only to change the frontend or run frontend tests; running Peach itself doesn't need it |
| FFmpeg | Optional | Used for previews, transcoding, demo data, and browser tests; for the lookup order, see [Configuration reference](../deploy/CONFIGURATION.md) |
| Google Chrome | Optional | Used by browser tests; when it's missing locally, these tests are explicitly skipped, but CI treats that as a failure |

On Windows, run commands in PowerShell 7; on macOS and Linux, run them in zsh or bash. Run all commands below from the repository root.

## Run Peach for the first time

For the full steps users follow to install from source, see [Run from source](../deploy/INSTALL_SOURCE.md). For development, take the shortest path below and use a separate data directory so you don't touch the Peach data you use day to day.

1. Clone the repository and go to its folder (contributors usually clone their own fork):

   ```text
   git clone https://github.com/peach-mitao/peach.git peach-app
   cd peach-app
   ```

2. Install all Python dependencies, including the optional development and test dependencies:

   ```text
   uv sync --locked --all-extras
   ```

   Expected: `.venv/` appears in the repository root. `--locked` refuses an outdated lock file. Don't use `uv pip install` to maintain project dependencies.

3. Install the frontend dependencies (recommended even if you only change the backend, because frontend tests use them):

   ```text
   npm --prefix frontend ci
   ```

   Expected: `frontend/node_modules/` appears.

4. Set a separate development data directory. Peach looks for the data directory in this order: the `PEACH_DATA_ROOT` environment variable, then `peach-data/` next to the project folder. After you set the environment variable, Peach doesn't use data from anywhere else:

   ```powershell
   $env:PEACH_DATA_ROOT = "$HOME\peach-dev-data"   # Windows (applies to the current terminal only)
   ```

   ```sh
   export PEACH_DATA_ROOT="$HOME/peach-dev-data"   # macOS / Linux
   ```

5. Prepare a few videos for testing. If you don't have any, use the demo data generator to write a small fictional collection (it writes only to the target folder and doesn't touch any database; `synthetic` mode doesn't go online and needs FFmpeg):

   ```powershell
   & .\.venv\Scripts\python.exe -X utf8 scripts\demo_dataset.py --output "$HOME\peach-dev-media" --count 12 --art synthetic
   ```

   On macOS / Linux, change the interpreter to `./.venv/bin/python` and the path separator to `/`.

6. Initialize the data directory. In the prompts, enter the folder from the previous step as the media folder, choose "This device only" for access, and press Enter for the rest:

   ```powershell
   & .\.venv\Scripts\peach.exe init        # macOS / Linux: ./.venv/bin/peach init
   ```

   Expected: `config.toml` and the database are created in the data directory. If you answer yes to scanning now, a scan summary is printed.

7. Start the service:

   ```powershell
   & .\.venv\Scripts\peach.exe serve --host 127.0.0.1 --port 8900 --no-auth
   ```

   `--no-auth` works only when Peach listens on the loopback address. It skips the sign-in page during local development and doesn't read or change the password file.

8. Open `http://127.0.0.1:8900/` in a browser. You should see the collection home page. `http://127.0.0.1:8900/healthz` returns the service status; `configured` set to `true` means the settings file was read.

For the tray, HTTPS, and LAN access used day to day, see [Run from source](../deploy/INSTALL_SOURCE.md) and [Network access](../deploy/NETWORK_ACCESS.md). You don't need them for development.

## Change the backend: data rules

The backend source is in `src/peach/`. To find files by capability, see the [Codebase map](CODEBASE_MAP.md); for search techniques, see the [Code search guide](CODE_SEARCH.md); for the overall structure, see [Architecture](ARCHITECTURE.md). The following rules are enforced by tests or review. Breaking them causes data problems that are hard to recover from.

**Media paths**

- Paths of media files in the database (`asset.path`) always stay in Windows form. On macOS and Linux, [`src/peach/platform.py`](../../src/peach/platform.py) converts them on read according to the path mapping in the settings. For how to write the mapping, see [Configuration reference](../deploy/CONFIGURATION.md).
- Don't rewrite this column as POSIX paths, and don't write it from the macOS side.

**Writing metadata**

- A video's [source-of-truth fields](GLOSSARY.md) (`catalog_title`, `original_title`, `release_date`, `studio`, `series`, `creator`, `code`) are written only through `peach.field_owners.write_owned_fields`, signed with an owner string: `user:manual`, `review:<source>`, `auto:<source>`, `scan:filename`, `script:<script name>`. Building your own `UPDATE asset SET …` bypasses the overwrite rules and lets automatic writes silently change the user's decisions.
- Automatic writes happen only when all three conditions hold: a code-level rule gives a definite conclusion, the write only fills empty fields and doesn't overwrite a human decision, and the write can be rolled back as a whole by source or batch. For the rationale, see [ADR-0052](../adr/0052-entity-results-land-when-evidence-is-sufficient.md).
- LLM output, scores, multiple candidates, and conflicts between sources only produce [candidates](GLOSSARY.md), which count as confirmed only after human review. Code must not mark them `approved` automatically.
- To merge [entities](GLOSSARY.md) such as people and labels, use `peach.entities.merge_entity`; don't write separate merge logic. Merges are irreversible.
- Physical deletion follows a fixed order: delete the media file first, then the database row. If a file can't be deleted, skip the whole entry and report it to the interface. The implementation is `stage_purge` and `commit_purge` in `peach.web_batch`.

**Database migrations**

- Migration files are in `migrations/`, named with four-digit numbers. Don't modify a migration file that has already been applied (it causes a checksum mismatch); every later change gets a new number.
- If you change migrations, run the full test suite (see "Testing" below).

**Scripts and test data**

- Operations scripts under `scripts/` must not have file, network, or database side effects when imported. Scripts that write data only preview by default, write only when you explicitly add `--apply`, and back up first.
- Tests use only temporary databases and temporary media folders, and never read or write real data. Call `.resolve()` on temporary directories before passing them to the code under test and to assertions, so path aliases don't cause false differences.

When an upgrade needs a one-time pass over existing data, reuse the existing upgrade repair mechanism; for the entry point, see the [Codebase map](CODEBASE_MAP.md#background-tasks-and-upgrade-repairs). For scope requirements, see "How fixes reach existing users" below. Before adding an external dependency, read the [Dependency policy](DEPENDENCY_POLICY.md): prefer reusing existing implementations, and pin dependencies to exact versions.

## Change the frontend

The frontend source is in `frontend/`. Build output goes to `web/dist/` and is committed to Git, because the Python service and the installers read it directly.

```text
npm --prefix frontend ci          # The first time, or after dependencies change
npm --prefix frontend run dev     # Watch the source and rebuild web/dist on save
npm --prefix frontend run build   # Produce a release build; required before committing
```

There's no separate development server: open pages from Peach's own port as usual, and refresh after a change to see the result.

- When you change `frontend/src`, rebuild and put `web/dist/` in the same commit as the matching source. CI rebuilds and compares; a mismatch fails.
- Write Node scripts and tests as `.ts` (the frontend source also has `.tsx` and a few `.js` files); Node 24 runs them directly. Don't create new `.mjs` or `.cjs` files; tests block them. Import local modules by full file name, for example `'../scripts/copy-check.ts'`.
- Don't interpolate database metadata into inline JavaScript event attributes: an apostrophe in a name causes a syntax error.
- When calling an API, check the HTTP status before reading JSON. Write endpoints return `409` and an error JSON on a read-only conflict; treating that as success makes the page silently drop the user's action.
- Register new routes in `ROUTES` in `frontend/e2e/smoke.test.ts`, with the page's main element.

For the folder structure, how the frontend is mounted, and the steps to add a page, see [Frontend](FRONTEND.md). For control choice and visual rules, see [Component contracts](UI_COMPONENT_CONTRACTS.md) and [Design guidelines](DESIGN_GUIDELINES.md).

## Interface text

Put interface text in `resources/locales/<language>/<namespace>.json` and read it in code with `t()`. Write the Chinese and English in the same PR, with English terms following `resources/locales/glossary/en.tbx`. Hard-coded Chinese in `frontend/src` is caught by `frontend/test/i18n.test.ts`. For Chinese that genuinely isn't interface copy (for example, a comparison with a server value), write `// i18n-exempt: <reason>` on the same line or the line above. For the full workflow, see [Interface text and translation](I18N.md); for wording rules, see [Documentation and interface copy](WRITING.md#interface-text).

## Testing

Each platform has exactly one test entry point. Commands you build yourself don't produce a valid test record:

```powershell
& .\scripts\test.ps1                 # Windows: choose the scope from changed files
& .\scripts\test.ps1 -Scope full     # Windows: full suite
```

```sh
./scripts/test.sh                    # macOS / Linux: choose the scope from changed files
./scripts/test.sh full               # macOS / Linux: full suite
```

Expected: the last line of output is always `Peach test exit: <exit code>`; `0` means passed.

- Run the full suite when a change spans several scopes, changes database migrations, changes shared test infrastructure, changes dependencies, or touches a large area. Otherwise, use the default automatic scope.
- In an ordinary clone, the entry point only checks that dependencies match the lock file; it doesn't install them for you. If packages are missing, it exits with `3`; follow the prompt and repeat steps 2 and 3 of "Run Peach for the first time".
- To fix a defect, first write a test that fails, watch it fail, then fix.

For the list of test scopes, targeted debugging, and what tests to write, see [Testing](TESTING.md).

## Commits and PRs

1. Stage files one by one, then check the staging area:

   ```text
   git add -- <file1> <file2>
   git diff --cached --name-status
   ```

   Don't use `git add .`, `git add -A`, directory paths, or wildcards.

2. Write the commit subject as `type(scope): <description in Chinese>`, for example `fix(web): 修正列表滚动`. [`scripts/commit_subject.py`](../../scripts/commit_subject.py) is the authoritative list of types.

3. Each commit does one thing that can be described on its own. Put an implementation and its tests in the same commit, and `web/dist/` in the same commit as the matching frontend source.

4. When you change behavior that users notice, add a line to the "Unreleased" section of `CHANGELOG.md` in the same PR. For how to write it, see [Contributing to Peach](../../CONTRIBUTING.md#commit-messages-and-changelog).

5. Push to your fork and open a PR. Fill in the PR template section by section: what changed, nature and behavior boundaries, related issues (use `Refs #<number>`, not `Fixes`), test results, AI involvement, and the affected surfaces table. For what each row of the affected surfaces table means, see [Contributing to Peach](../../CONTRIBUTING.md#filling-in-the-affected-surfaces-table).

In a PR from a fork, commit authors must not use the maintainer's identity; CI rejects such commits and gives you the commands to rewrite them.

## How fixes reach existing users

When you fix a defect, besides making new data correct, state whether users who have already upgraded get the fix automatically. Write this in the "Nature and behavior boundaries" section of the PR:

- **Fixes that take effect once code or resources are replaced, or after a refresh or restart**: run the matching behavior tests. You don't need an extra migration or separate checks for the fresh-install and upgrade paths.
- **Fixes where existing data, configuration, checkpoints, caches, or derived output need converting, repairing, invalidating, or recomputing**: reuse the upgrade repair mechanism, and verify with a temporary old sample. Keep metadata the user entered by hand and personal records. State where the bad data is, which upgrade repair handles it, and whether it's fixed automatically without manual review. Only blocking new bad data doesn't count as done; users who upgrade across several versions must also get the fix.
- **Fixes to scraping parsers, matching, or text processing**: check old source snapshots. When old results would block the fix, invalidate them in the upgrade repair, targeted by the affected sources and rules. Don't clear normal caches, and confirm that users can still fetch metadata again.
- **Changes to the installer, dependency distribution, data directory, or upgrade method**: verify the matching installer or image. Source code and unit tests don't replace acceptance of the built artifacts.

## Developing with AI agents

This section is optional. [`AGENTS.md`](../../AGENTS.md) and `.claude/skills/` are working conventions for AI agents: authorization boundaries, skills read per task, and delivery format. Claude Code also reads [`CLAUDE.md`](../../CLAUDE.md). When you have an agent work by them:

- "I / the user", the [database](GLOSSARY.md), production, and the [main checkout](GLOSSARY.md) in those files all refer to your own environment.
- Do code tasks in an isolated [worktree](GLOSSARY.md): create one with `scripts/agent_worktree.py create --agent <agent> --task <task>`, self-check with `preflight` and `ready`, and merge with `integrate --branch <branch>`. Your `integrate` merges only into your own master; getting changes upstream still requires a PR.
- When you use this workflow, commits go through an attribution check that requires the agent tool and model: `Co-Authored-By: <tool> (<model>) <vendor noreply address>`, with no blank lines inside the block and one blank line before it.
- If the tool you use isn't in the `VENDORS` list in [`scripts/co_author.py`](../../scripts/co_author.py), first make a separate commit that registers it (the tool name plus the vendor's public noreply address, not a personal email), and mention it in the PR.

When you commit directly with Git without the worktree workflow, you don't need an AI attribution; just describe it in the "AI involvement" section of the PR.
