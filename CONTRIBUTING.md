<!-- translated-from: CONTRIBUTING.zh-CN.md sha256:2a4c6820f362 -->

# Contributing to Peach

This guide is for people who want to report a problem, suggest an idea, or submit a change: how to open an issue, what to prepare before a PR, and what reviews look at. For step-by-step instructions on setting up a development environment, running Peach, testing, and committing, see [Getting started with development](docs/dev/DEVELOPING.md). For how maintainers handle issues and PRs, see [Triage and labels](docs/maintain/TRIAGE.md). 简体中文: [CONTRIBUTING.zh-CN.md](CONTRIBUTING.zh-CN.md)

## Welcome and license

Peach is a single-user, self-hosted app maintained by one person. Issues and PRs are welcome. The maintainer's own changes follow the same process and go through PRs to keep a record of review and verification.

- Small fixes (bug fixes, copy changes, documentation, tests) can go straight to a PR.
- For complex bugs and large changes (new features, new pages, new connectors, default behavior, interface contracts or the data layer, or any direction covered by an [ADR](docs/adr/)), open an issue to discuss first. If a related issue already exists, continue in that issue instead of opening a new one.

By submitting a contribution, you agree to license it under AGPL-3.0-or-later.

## Opening an issue

Write issues using the templates in [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE/): `bug_report.md` for bugs and `feature_request.md` for suggestions. You can write in Chinese or English.

- The easiest way is to choose a template from **New issue** on the web.
- Keep the template's section headings and their order, and fill in each section. You can delete optional sections that have no content. Put extra information, such as your analysis of the cause, after the template sections.
- Issues opened by people other than repository members and collaborators are closed automatically if template sections are missing. This applies whether you submit through the web, the command line, or the API, and even if you've already set a type. Once you add the missing template sections, the issue reopens automatically.

When you submit with an AI tool or the command line, copy the template file, remove the leading `---` front matter block and the `<!-- -->` comments, fill it in, and submit:

```text
gh issue create --repo peach-mitao/peach --title "<title>" --type Bug --label area:web --body-file <filled-in template>
```

For suggestions, replace `Bug` with `Feature`. If you don't have permission to set a type, omit `--type`; issues written with the template sections get a type added automatically. `area:web` applies only to the web interface. For other problems, choose a label for the actual module or leave it out.

Write the body for maintainers and other users, in general technical language. The terms and delivery format in [`AGENTS.md`](AGENTS.md) and `.claude/skills/` are only for changing code, not for issues.

### Reporting a bug

Include the Peach version or build, the OS version and architecture, the installation method, steps to reproduce, the expected result, and the actual result, and attach the full error.

- If you can't reproduce it reliably, describe when it happens. You don't need to determine the root cause yourself.
- The Python version is useful only for source deployments and is optional. The `/healthz` response is also optional; if the service can't start, write "unreachable".
- You don't need to troubleshoot with AI before reporting.

### Requesting a feature

Describe the problem and your use case. Open requests are on the [public roadmap](https://github.com/orgs/peach-mitao/projects/7). For design boundaries, see [Architecture overview](docs/dev/ARCHITECTURE.md#explicitly-out-of-scope). For proposals involving multiple users, cloud hosting, microservices, or PostgreSQL, first discuss whether a new ADR is needed.

### Security issues

Don't open a public issue. Report privately as described in the [security policy](SECURITY.md).

### Screenshots, logs, and privacy

- Public screenshots, screen recordings, and attachments should use demo material without explicit images, with private information masked.
- Don't upload videos, original cover images, or databases.
- Before you paste logs or diagnostic reports, mask local paths, network addresses, accounts, and credentials.

For the full requirements on public content and asset licenses, see [Documentation and interface copy](docs/dev/WRITING.md#public-and-private-records).

## Before you open a pull request

Read [Getting started with development](docs/dev/DEVELOPING.md) first and go through it from installing dependencies to committing. The three easiest rules to trip over:

1. Stage only the files for this change. Don't use `git add .`, `git add -A`, directory paths, or wildcards.
2. Put the implementation and its tests in the same commit.
3. One PR covers one goal that can be accepted on its own. Put the implementation and tests for the same goal, plus any necessary CI fixes and upgrade follow-up fixes, in the same PR, split into logical commits. Submit unrelated requests as separate PRs. If you really need to split one goal, explain why in the PR.

### Filling in the affected surfaces table

At the end of the PR template there's an "Affected surfaces" (影响面) table. Fill in each row with what this change actually affects. For rows that aren't affected, write "not applicable" (不适用) and a one-sentence reason. Don't leave rows empty.

| Row | What to write |
| --- | --- |
| Data layer (数据层) | Whether database tables, migrations, or reading and writing of existing data changed; what happens to existing data after an existing user upgrades |
| API | Whether requests, responses, or error statuses of `/api/*` changed |
| Pages (页面) | Which pages, shared components, or interface text are affected; for layout changes, whether you checked desktop and phone widths |
| Contracts (契约) | Interfaces and behavior agreed between modules: component parameters and interaction conventions, data formats shared by frontend and backend, and the arguments and output of scripts and the command line |
| Tests (测试) | Which tests you added or changed, and which test scope you ran |
| Docs (文档) | Which documents you changed; if usage changed but you didn't update the docs, explain why |

## Nature of the change and behavior boundaries

Fill in the "Nature and behavior boundaries" (性质与行为边界) section of the PR template according to the actual change:

- **Fix**: Describe the specific trigger, the actual error, and what supports the existing expectation. A fix that restores an existing expectation goes through normal verification and merging.
- **New feature, or an intentional change to default behavior or design**: Describe the use case, what existing capabilities lack, and the trade-offs, and get the maintainer's agreement on the direction.
- **Mixed PR**: Describe each part separately. Neither a title containing `fix` nor passing tests alone shows that it's a fix.

Judge scope by the actual resources and operations, and verify shared resources and separate resources separately. When you change image content, data ownership, or processing scope, describe the impact on existing users. Design controls for actual scenarios; not every behavior needs a new toggle.

## AI involvement and responsibility for submissions

You may use AI to help with design, code, tests, documentation, and PR text. If you do, briefly describe in the "AI involvement" (AI 参与) section of the PR what it was involved in and what you actually checked. You don't need to provide prompts or model names. When you commit directly with Git, you don't need to add an AI attribution. Developing with an AI agent through the project's worktree workflow has separate attribution requirements; see [Developing with AI agents](docs/dev/DEVELOPING.md#developing-with-ai-agents).

Always commit with your own Git identity (`user.name`, `user.email`). Don't copy the maintainer's identity from the repository history. If a PR from a fork contains commits authored as the maintainer, CI rejects it and gives you the commands to rewrite them.

The submitter is responsible for the final content: you can explain the design and trade-offs, and you have checked the code, the description, and the verification results. In the "Test results" (测试结果) section of the PR, list separately any tests you didn't run, items you skipped, samples you couldn't obtain, and parts waiting for acceptance in the original environment. Don't present guesses as verified conclusions. The maintainer reviews according to impact and risk.

Whether AI was used isn't inferred from writing style, labels, or the submission channel. Feedback is handled on facts, context, and traceable evidence.

## Testing

Each platform has exactly one test entry point. Don't build test commands yourself:

```powershell
& .\scripts\test.ps1            # Windows (PowerShell)
```

```sh
./scripts/test.sh               # macOS / Linux
```

Without arguments, it chooses the test scope from the changed files, and runs the full suite when it can't decide. Use `full` to run the full suite when a change spans several scopes, changes database migrations, changes shared test infrastructure, changes dependencies, or touches a large area. The entry point finds the virtual environment itself; don't build venv paths by hand. The Python test framework is the standard library `unittest`. For the list of test scopes, exit codes, and targeted debugging, see [Testing](docs/dev/TESTING.md).

## Frontend

`frontend/` needs Node 24 or later; running Peach itself doesn't need Node. After you change `frontend/src`, run `npm --prefix frontend run build` and commit `web/dist/` in the same commit. CI checks that the build output matches the source. For the development loop, see [Getting started with development](docs/dev/DEVELOPING.md#change-the-frontend). For directories and how the frontend is mounted, see [Frontend](docs/dev/FRONTEND.md).

## Commit messages and changelog

- Write the commit subject as `type(scope): <description in Chinese>`, for example `fix(web): 修正列表滚动`. Types are limited to `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `chore`, `build`, `ci`, `style`, and `revert`. The scope is optional. [`scripts/commit_subject.py`](scripts/commit_subject.py) is the authoritative list.
- For breaking changes, add `!` to the subject (such as `feat(web)!: …`), or write a `BREAKING CHANGE:` footer in the body.
- When you change behavior that users notice (new features, fixes, changed defaults), add a line to the matching group in the `## [Unreleased]` section of [`CHANGELOG.md`](CHANGELOG.md) in the same PR. Changes that only touch documentation, tests, refactoring, builds, or CI don't need an entry.

How to write changelog entries:

- One entry per line, English first, then simplified Chinese after ` / `. Both halves start with the same area label, for example `- **Interface**: … / **界面**：…`. The group headings and available area labels are described at the top of `CHANGELOG.md`.
- One sentence per entry: where users see what change. Leave reasons and implementation details to the commit message and the PR.
- If there's a related issue, end both halves with the same number, for example `(#123).` and `（#123）。`. Without an issue, don't add a number; the merged PR is added at release time.
- Tests check the format and length of this section, and a PR that doesn't comply fails the tests. The maintainer reviews the wording before each release.

## Writing and interface text

- For what each document is responsible for, where facts go, and how to write interface messages, follow [Documentation and interface copy](docs/dev/WRITING.md).
- Write documentation, comments, interface text, and test names in Chinese. Keep code identifiers, commands, protocol names, and library names in English.
- Write documents under `docs/` in Chinese first, in `docs/zh-CN/`, and update the English version at the default path under `docs/` in the same PR. `AGENTS.md` and the agent skills exist only in Chinese; AI agents read Chinese without trouble.
- Describe only the current state. Don't write "before and after" comparisons, and don't keep rejected approaches. Tests check this rule. When you really need to record the original text of an incident, add `copy-lint-disable-line` to each such line to allow it.
- Put new interface text in `resources/locales/<language>/<namespace>.json` and read it in code with `t()`. Write both Chinese and English in the same PR. Hard-coded Chinese in `frontend/src` is caught by tests. For the full workflow, see [Interface text and translation](docs/dev/I18N.md).
- New output from development tools under `scripts/` uses `t()` (`from peach.interface_text import dev as t`), with the text in `scripts/locales/zh-CN/dev.json` and `scripts/locales/en/dev.json`. Write both in the same PR. A line written to a log file uses the same key, rendered in English through `dev_log`. Tests check that the two files match.
- Don't commit media, databases, credentials, logs, build caches, or personal information (LAN addresses, hostnames, account names, personal directories).

## Translation

Interface translation happens on [Hosted Weblate](https://hosted.weblate.org/projects/peach/). You don't need to change code; just sign up for a Weblate account to take part.

- The source language is simplified Chinese. English is written into the repository by whoever changes the code, along with the feature. The current English is an AI first draft and is tagged "AI draft" on Weblate. If you find something inaccurate, you can make a suggestion or vote on other people's suggestions, and reviewers accept them.
- Translate other languages directly on Weblate. If a language doesn't exist yet, you can create it. Once a translation is usable, the maintainer adds it to the interface languages in preferences.
- Translate terms according to the project glossary (the Glossary component on Weblate), and don't use forms marked as forbidden. A new language's glossary lists all finalized terms automatically. We suggest translating the terms first, then the interface. If you disagree with a term, comment on that entry and explain why.
- Keep interpolation placeholders such as `{{count}}` exactly as they are: don't translate, add, or remove them. Weblate doesn't save translations with incorrect placeholders.
- Don't bypass Weblate by editing translation files directly in a PR; it would conflict with translations on Weblate. For new interface text added while changing code, write Chinese and English in the same PR as described in "Writing and interface text" above.

Weblate pushes translations back to the repository as PRs, with each translator as the commit author. These PRs change only translation files under `resources/locales/`. The maintainer merges them after CI passes, without squashing, to keep each translator's attribution.
