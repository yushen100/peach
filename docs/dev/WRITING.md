<!-- translated-from: docs/zh-CN/dev/WRITING.md sha256:3e735dded095 -->

# Documentation and interface copy

**English** · [简体中文](../zh-CN/dev/WRITING.md)

Peach uses [seiso](https://github.com/scarletkc/seiso) to check Markdown responsibilities, links, and rule exceptions. Chinese wording follows tech-doc-style-chinese; interface text must also be reviewed against the actual operations, error states, and available recovery options.

## Document responsibilities

`docs/` is divided into folders by reader. Each document serves one kind of reader and has one main nature; content written for two kinds of readers is split into two documents that link to each other. Every folder in the table below holds the English version; the Chinese source sits at the same path under `docs/zh-CN/` (see [Chinese source and English version](#chinese-source-and-english-version)).

| Folder | Reader | What goes there |
| --- | --- | --- |
| `docs/guide/` | Users | How to use features, which sources are supported, what to do when something goes wrong |
| `docs/deploy/` | Deployers | Installation, configuration, network access, Docker, routine maintenance |
| `docs/dev/` | Contributors | Getting started, architecture, codebase map, testing, frontend, API conventions, internal mechanisms, dependency policy, glossary |
| `docs/maintain/` | Maintainers | Releases, builds, triage, project board, scraping scripts, telemetry back end |
| `docs/adr/` | Contributors | Decision records, named by number, with the index in `docs/adr/README.md` |

The repository root also has a few entry documents: the [README](../../README.md) (what the product does, installation entry points, documentation navigation; in Chinese and English), [Contributing to Peach](../../CONTRIBUTING.md) (how contributors open issues and PRs), [`SECURITY.md`](../../SECURITY.md), the [changelog](../../CHANGELOG.md), the [third-party notices](../../THIRD_PARTY_NOTICES.md) (in Chinese and English), and [`AGENTS.md`](../../AGENTS.md), which is written for agents.

Where content goes depends on its nature:

| Nature of content | Where it goes |
| --- | --- |
| Usage steps | `docs/guide/`; in-app help picks sections from it according to `resources/help-routing.json` |
| Installation, configuration, and operations steps | `docs/deploy/` |
| Reference facts (settings, routes, APIs, commands, ports) | `docs/deploy/` for deployers, `docs/dev/` for developers; when code or a manifest can provide them, point to that directly |
| Design rationale | A few documents in `docs/dev/` (such as [Architecture](ARCHITECTURE.md)), explained in a paragraph or two, with details linked to ADRs |
| Decisions (what was chosen, what was rejected, the cost) | `docs/adr/`; other documents keep only a one-sentence conclusion and a link |
| Implementation notes (which function was reused, why the code is written this way, call order) | Code comments and commit messages; constraints that contributors will trip over if they don't read them become rules in the matching development document |
| Acceptance and measurements (what a particular test measured, values, sample counts) | PR descriptions and test records; documents only state criteria still in use and how to reproduce |
| Maintainer workflows (triage, releases, signing, scraping) | `docs/maintain/` |
| History (deleted implementations, incident accounts, deprecated practices) | The [changelog](../../CHANGELOG.md), ADR status lines, and Git history |
| Third-party licenses | `THIRD_PARTY_NOTICES.zh-CN.md` and its English version `THIRD_PARTY_NOTICES.md` in the root, with full license texts in `resources/licenses/` and `docs/licenses/` |
| Community credit | Git commit authors and release notes are authoritative; partially adopted patches are recorded in [`docs/maintain/ADOPTED_PATCHES.md`](../maintain/ADOPTED_PATCHES.md) |
| Unfinished work | The [public roadmap](https://github.com/orgs/peach-mitao/projects/7) |

Implementation notes, measurement logs, and history don't go into the body of `docs/`.

A file's seiso category (`kind`) is mapped by path in [seiso.toml](../../seiso.toml); when the path mapping doesn't fit the content, declare `kind` in the frontmatter.

Each fact is maintained in one place, and other pages link to the file or section. For versions, file counts, and deployment status, prefer pointing to the manifest, code, or a query entry point; when you keep an observed value, state the date it was verified. A code version can't be used to infer that a service has been updated.

The README keeps the information needed to get started. Keep existing section anchors; when you move content, fix the references at the same time.

## How to write a document

- **Opening paragraph**: say what the document covers, who it's for, and what it doesn't cover, pointing elsewhere for what it doesn't cover.
- **Order sections by the reader's tasks**: put what the reader needs to do first, and bring in explanation and reference through links. Don't append in the order things were written, and don't use dated section headings.
- **One kind of reader and one main nature per document**: write steps, reference, and rationale separately; when you find a document holding several of these, split it.
- **Don't restate numbers that change**: point to the manifest or code for dependency versions, constant values, and file counts; only state behavior and meaningful limits.
- **`docs/guide/` and `docs/deploy/` don't use internal terms**. The terms in the left column of the table below are used only in `docs/dev/` and `docs/maintain/`, and link to the [Glossary](GLOSSARY.md) on first use:

| Internal term | Wording for users and deployers |
| --- | --- |
| Ledger (账本、ledger) | Database |
| Candidate (候选) | Metadata awaiting confirmation |
| Entity (实体) | People, labels, series (name the actual object) |
| Gate, check (闸门、门槛) | Limit, check |
| Verdict, criterion, contract (判词、判据、契约) | Rule |
| Follow-up (后继) | Follow-up task |
| Receipt (回执) | Record, result |
| Affected surfaces, source-of-truth field, worktree, main checkout (影响面、真相字段、工作树、主检出) | Don't appear; when needed, rewrite them as the specific objects |

## Chinese source and English version

Chinese is the source, and English is the version shown by default. Opening `docs/` on GitHub shows English first; the Chinese sits at the same path under `docs/zh-CN/`. Change the Chinese first, then update the matching English in the same PR.

| Chinese source | English version |
| --- | --- |
| Every file under `docs/zh-CN/` (including ADRs and maintainer documents) | The same relative path under `docs/`, with the same file name |
| `CONTRIBUTING.zh-CN.md`, `SECURITY.zh-CN.md` | `CONTRIBUTING.md` and `SECURITY.md` in the repository root |
| `README.zh-CN.md` | `README.md`; for how it's maintained, see [README maintenance](../maintain/README_MAINTENANCE.md) |

Single-language files: `docs/reference-snapshots/` keeps the upstream originals; `docs/dockerhub/README.md` exists only in English; each `CHANGELOG.md` entry carries its own English and Chinese halves; `AGENTS.md`, skills, and the provenance records that sit next to code (`ORIGIN.md` and the asset notes under `resources/`) exist only in Chinese, because scripts and tests maintain them in Chinese.

How to write the English version:

- The number, levels, and order of headings match the Chinese source one to one, and tables keep the same rows and columns; commands, paths, and identifiers in code blocks don't change.
- Names of buttons, menus, and settings in the interface use the English of the same key in `resources/locales/en/`; don't translate them separately.
- Links in the English version point to English versions, and links in the Chinese source point to Chinese sources; when a link has an anchor, use the heading in the target's language.
- Each pair carries a language switch line below the top-level heading: the English version writes `**English** · [简体中文](…)`, and the Chinese source writes `[English](…) · **简体中文**`.
- Each English version carries a one-line source declaration recording the Chinese source path and the first 12 characters of the SHA-256 of its content. Put it at the start of the file (after the frontmatter, if there is one):

  ```text
  <!-- translated-from: docs/zh-CN/deploy/DOCKER.md sha256:0123456789ab -->
  ```

`tests/test_repo_hygiene.py` checks that the two sides correspond one to one, that every switch line is present, and that the digest in each source declaration matches the Chinese source's current content. When the Chinese source changes, the test gives the new declaration to write; first update the English according to the change, then change this line. When you add a Chinese source, add its English version at the same time; when you move or delete one, handle both sides.

## Public and private records

- Project descriptions use the "video scraping and media management" (影片刮削与媒体管理) positioning and describe actual features, access requirements, and limitations. Source names, protocol identifiers, dependency credits, and licenses stay accurate; general descriptions don't promote the product by its content genre.
- Screenshots, screen recordings, and attachments for the README, website, demo site, Releases, issues, PRs, and Discussions use demo material without explicit imagery, and keep source, credit, and license records. Don't publish images from your personal collection or directly playable media from it.
- Local handoffs, runtime state, personal to-dos, session retrospectives, collection inventories, and item-by-item review records are saved to `<Peach data directory>/state/project-context/`, `review/`, or `archive/`, and aren't committed to Git.
- Public documentation uses neutral accounts, placeholder paths such as `<project folder>`, and RFC 5737 documentation addresses. Hostnames, network layouts, media file names, and collection sizes aren't copied from real deployments.
- Public reference evidence keeps its source, license, and reproduction method; local sample lists, raw logs, and account information stay in private records.

## Interface text

- Use setting descriptions for conditions, extra time, resource use, or consequences the control itself does not explain. Put each cost beside its setting. Omit directions such as “see below” that only point to another part of the page.
- Buttons state the action and the object, such as "Save settings" (保存配置) and "Delete playlist" (删除播放列表). The same concept uses the same name in navigation, buttons, and messages.
- Empty states distinguish not yet created, no results for the filter, no permission, and failed to load. When you describe the next step, only mention actions the page actually provides.
- Error titles name the object; the body keeps the reason and explains a workable way to recover. A request timeout doesn't mean a background task has stopped; check the task status before deciding whether to retry.
- Confirmation text for deleting, clearing, uninstalling, and similar actions states the object, what's kept, and what can be undone; keep the existing safety conditions.
- The interface explains behavior to users. Database columns, internal status codes, and implementation details go in development documents; paths, domains, and fields needed for configuration stay accurate.
- These rules apply to Chinese text: use Chinese punctuation, and add spaces between numbers and units and between Chinese and English according to meaning. Code identifiers, API fields, URLs, original site names, quotations, and original third-party license texts aren't reworded.

For which language file interface text goes in, who writes the English, and which Chinese can be exempted, see [Interface text and translation](I18N.md).

Shared request errors come from [requestErrorMessage](../../frontend/src/core/index.ts), which React's [API wrapper](../../frontend/src/api.ts) reuses; pages add the object of the operation to the error title. Copy edits don't change field values, routes, task states, or the conditions for writing data.

The descriptions of external entry points on the configuration page are maintained in [configuration-copy.ts](../../frontend/src/configuration-copy.ts) and shared by the first-screen skeleton and the real form. When you change a description, the line breaks and height in both places must also match; browser geometry tests verify this.

## Checks and review

First install the locked development environment by following [Getting started with development](DEVELOPING.md#run-peach-for-the-first-time). Run the following command from the repository root to check all project Markdown:

```text
uv run --locked --extra dev seiso check
```

To see hints from experimental rules, and check facts and context one by one:

```text
uv run --locked --extra dev seiso check --preview --output-format concise
```

To see the actual categories, exclusions, and enabled rules:

```text
uv run --locked --extra dev seiso policy
```

The copy checks in the official test entry point run seiso's stable rules and keep the [final-state checker](../../scripts/check_copy_final_state.py). Preview rules are only for manual review and aren't a CI gate; passing seiso also doesn't prove language style, factual accuracy, or interface fit.

The final-state check shares `scripts/copy-rules.json`. It fails text that explicitly narrates an implementation change or test names that describe a change process; words that may be conditional statements only prompt a manual check. Legitimate conditional statements don't need an exemption marker. Incident text that explicitly needs to be kept still uses `copy-lint-disable-line` to explain the exception line by line.

In Markdown, the Chinese words "兜底", "落盘", "闭环", and "链路" are vague, and the check fails them; rewrite them as the specific mechanism, such as a fallback source, writing to disk, or the download flow. "链路本地" (link-local) is a category of network address and is kept. `对齐` and `复盘` are project terms and skill trigger words, and `DOM/CSS/JS` is the fixed wording for the evidence triple; all of these are kept. <!-- copy-lint-disable-line -->

The Python check reads AST strings, static parts of f-strings, and comments; for HTML it reads body text, comments, and visible attributes. For JS/TS, `frontend/scripts/copy-check.ts` uses Oxc to parse comments, strings, templates, and JSX, ignoring variable names, static property keys, and module paths. The frontend copy check runs with the frontend lint tests in the official entry point, and in CI through `web-bundle`; checking Python-only documentation doesn't require Node.

The commit template isn't finished prose, and `docs/reference-snapshots/upstream/` holds original third-party text whose relative links belong to the upstream repositories. Both are excluded in the configuration. Evidence summaries, ADRs, skills, and dependency source notes written by Peach itself are still checked; build folders and dependency install folders aren't project documentation.

For a necessary exception, follow [seiso's exception syntax](https://github.com/scarletkc/seiso/blob/main/docs/guides/checking.md#explain-an-exception) and state the full rule ID and the reason. Decide first whether a rule hint is valid; don't hide project problems by widening the exclusions.
