<!-- translated-from: docs/dev/GLOSSARY.md sha256:e018d16bc5d7 -->

# Glossary

This glossary is for contributors and maintainers who read `docs/dev/`, `docs/maintain/`, the ADRs, code comments, and [`AGENTS.md`](../../../AGENTS.md): terms that Peach uses internally and whose meaning isn't obvious from the words, one term per entry. Entries are grouped by topic and, within each group, ordered by when readers meet them. Each term gives the English wording first and the original Chinese term in parentheses, so you can match it to code comments and the Chinese documents. User-facing interface terms and their translations in each language aren't listed here; see the termbase under `resources/locales/glossary/` (the Glossary component on Weblate).

User and deployer documentation (`docs/guide/`, `docs/deploy/`) doesn't use the internal terms here. For the writing rules, see [Documentation and interface copy](WRITING.md).

## Data and metadata

| Term | One-line definition | More |
| --- | --- | --- |
| Data root / Peach data directory (数据根／Peach 数据目录) | The folder that holds the settings file `config.toml`, the database, covers, caches, and runtime state. It's looked up in this order: the `PEACH_DATA_ROOT` environment variable, then `peach-data/` next to the project folder. Documents write it as `<Peach data directory>` | [Configuration reference](../deploy/CONFIGURATION.md), `src/peach/settings_file.py` |
| Ledger (ledger／账本) | `database/ledger.db` in the current instance's data directory; the single source of truth for all metadata | [ADR-0017](../../adr/0017-dual-host-local-runtime-and-sync-boundaries.md) |
| Source-of-truth field (真相字段) | A column that directly makes a metadata assertion, such as a video's title, release date, label, series, or code (release ID). It's written only through `peach.field_owners.write_owned_fields`, which records ownership | [Getting started with development](DEVELOPING.md#change-the-backend-data-rules) |
| Entity (实体 entity) | The canonical identity of an actress, label, creator, or series, with aliases and external links | [ADR-0005](../../adr/0005-canonical-entities-and-compatibility-projection.md) |
| Compatibility projection (兼容投影) | Flat fields derived from entities, such as `asset_tag` and `creator` and `studio` on a video; convenient to read, but not a source of truth | [ADR-0005](../../adr/0005-canonical-entities-and-compatibility-projection.md) |
| Candidate (候选 candidate) | An assertion with a source and confidence that the user hasn't reviewed yet. LLM output, scores, multiple candidates, and source conflicts only produce candidates | [ADR-0052](../../adr/0052-entity-results-land-when-evidence-is-sufficient.md) |
| Land / write to the ledger (落库) | Writing a result into the ledger so it becomes official metadata. Results with a definite criterion that only fill empty fields and can be rolled back by source and batch land automatically; everything else becomes a candidate first | [ADR-0052](../../adr/0052-entity-results-land-when-evidence-is-sufficient.md) |
| Criterion (判据) | An explicit condition in code that decides a conclusion; the same input always gives the same conclusion. Landing automatically requires a definite criterion | [ADR-0052](../../adr/0052-entity-results-land-when-evidence-is-sufficient.md) |
| Verdict (判词 verdict) | The name of the criterion recorded with a result when it lands automatically; it also expresses confidence, for example `ok` or `padded-wordmark` | [ADR-0052](../../adr/0052-entity-results-land-when-evidence-is-sufficient.md) |
| Review artifact (复核产物) | A replayable file, usually CSV, that carries item-by-item decisions; writes are made from it after human review | [`peach-ledger-write`](../../../.claude/skills/peach-ledger-write/SKILL.md) |
| Receipt (回执) | A checkable record of the result left after an operation ends, for example the source and batch recorded by an automatic landing, the output of the integration entry point, or the notice shown in the interface after an operation completes | [Component contracts](UI_COMPONENT_CONTRACTS.md) |

## Tasks, sources, and media

| Term | One-line definition | More |
| --- | --- | --- |
| Follow-up (后继) | A follow-up task declared when a task run ends and dispatched centrally by the scheduler, for example filling in avatars after scraping finishes | [ADR-0040](../../adr/0040-tasks-declare-followups-at-the-end.md), [ADR-0053](../../adr/0053-followups-dispatch-when-a-run-settles.md) |
| Source chain (来源链) | The lookup order table that decides, by content type, which sites to ask about a code and in what order, and when to stop; maintained by `peach.metadata_routes` | [How the source chain works](SCRAPING_INTERNALS.md) |
| Cooldown (冷却) | A period during which requests to a whole site pause after the source rate-limits or refuses; recorded in the cooldown file in the data directory, and extended, up to a limit, when refusals continue | [How the source chain works](SCRAPING_INTERNALS.md), `src/peach/scraping_access.py` |
| Bridge, amane bridge (桥（amane 桥）) | `tools/amane-bridge/`, a thin wrapper that calls amane as a subprocess to scrape sites; each run prints one line of JSON and doesn't stay resident | [ADR-0043](../../adr/0043-amane-sites-via-thin-bridge-subprocess.md), [ADR-0125](../../adr/0125-packaged-scraping-runtime.md) |
| Frame sampling (抽帧) | Using FFmpeg to sample still frames from a video at given points in time | [Video previews](VIDEO_PREVIEWS.md) |
| Contact sheet (九宫格) | A single summary image made of nine sampled frames, used to judge a video's content quickly | [Video previews](VIDEO_PREVIEWS.md) |
| Not obtained (未取得) | The fixed wording when evidence gathering or a request fails. It means "didn't get it", not "doesn't exist", and isn't replaced with guesses | [`AGENTS.md`](../../../AGENTS.md) |

## Frontend

| Term | One-line definition | More |
| --- | --- | --- |
| Shell (壳) | The application shell of the legacy layer: it owns navigation, the address bar, page containers (such as `#stats` and `#grid`), and the top bar, and tells pages when to open and close | [Frontend](FRONTEND.md), [ADR-0031](../../adr/0031-frontend-react-boardui-tailwind.md) |
| Island (岛) | A piece of React interface mounted in one of the shell's containers, for example the follow page or an entity profile page | [ADR-0031](../../adr/0031-frontend-react-boardui-tailwind.md) |
| Surface (面) | A piece of interface drawn by the React route tree into a shell container. It can be a page, a block attached to a page, or a resident component. Each surface has its own error boundary, so an error in one surface doesn't affect the others | [ADR-0031](../../adr/0031-frontend-react-boardui-tailwind.md) |
| Resident component, resident surface (常驻组件（常驻面）) | An interface layer that doesn't belong to a particular page and is registered in the resident table, for example the `stage`, the `sidebar`, and the settings panel. Closing it unmounts only the component, not the host | [Frontend](FRONTEND.md), `frontend/src/react/application-residents.ts` |
| Generation (代次) | A sequence number a page receives each time it opens. When the generation changes, the page remounts and refetches data; when it doesn't, the page only updates in place | `frontend/src/history/managed.ts` |

## Development and delivery

| Term | One-line definition | More |
| --- | --- | --- |
| Main checkout (主检出) | The maintainer's main repository folder on their computer. It stays on master and is used only for integration and running; code isn't changed directly in it | [Getting started with development](DEVELOPING.md#developing-with-ai-agents) |
| Worktree (工作树) | An isolated Git worktree created with `scripts/agent_worktree.py create`, with its own virtual environment; code changes are made here | [`peach-worktree`](../../../.claude/skills/peach-worktree/SKILL.md) |
| Coordinator (协调者) | The party responsible for merging, integration acceptance, and overall delivery | [`peach-worktree`](../../../.claude/skills/peach-worktree/SKILL.md) |
| Worker (工作者) | The party that carries out a specific task in an isolated worktree; it doesn't integrate on its own or make real writes | [`peach-worktree`](../../../.claude/skills/peach-worktree/SKILL.md) |
| Affected surfaces (影响面 surface) | The data layer, APIs, pages, contracts, tests, and documents a change touches; filled in item by item in the PR template | [Contributing to Peach](../../../CONTRIBUTING.md#filling-in-the-affected-surfaces-table) |
| Gate (门槛) | A refusal by a script, test, or hook that fails when its condition isn't met; as opposed to a convention that's only mentioned in documentation | [Testing](TESTING.md) |
| Issuing a test record (签发) | Writing a valid test record after the official test entry point finishes; delivery entry points use it to decide whether verification is complete. Test commands you build yourself don't sign off | [Testing](TESTING.md) |
| Re-verification (补验) | Rerunning affected tests after a branch is rebased during integration, or running additional tests according to the actual impact when new failures appear mid-run | [Test runner](TEST_RUNNER.md) |
| Test slot (名额) | A machine-wide shared test concurrency slot; test entry points on the same machine queue for slots so they don't overload each other | [ADR-0172](../../adr/0172-machine-wide-test-slots.md) |
| Rehearsal (演练) | A full release run triggered by a version commit: full tests, build, and install and upgrade acceptance, without publishing. The tag is created only after the rehearsal succeeds | [ADR-0121](../../adr/0121-release-rehearsal-and-atomic-publication.md), [Releasing](../../maintain/RELEASING.md) |
