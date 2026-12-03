<!-- translated-from: docs/zh-CN/adr/0156-interface-translation.md sha256:11ccfd9d0b92 -->

# ADR-0156: Interface translation uses zh-CN locale resources as the source, with the glossary and checks in the repository

**English** · [简体中文](../zh-CN/adr/0156-interface-translation.md)

- Status: Accepted
- Date: 2026-11-08
- Notes: Implemented in stages; stage 1 was merged with this ADR, stage 3's ① envelope and entry points (PR #544) were merged on 2026-11-09, and ② display tables and ③a task center explanation sentences (PR #600, #603) on 2026-11-12; stage 4 opened Weblate on 2026-11-12
- Revised by: [ADR-0159](0159-interface-text-lives-only-in-locale-resources.md) (point 1 "resource location", point 3 "backend interface copy", and point 7 "stage 3 batches": locale resources move to `resources/locales/`, the backend writes no original Chinese text, logs are in English, and the command line follows the system language)
- Relations: [ADR-0153](0153-content-translations-live-beside-originals.md) covers content translation and the fallback order of translation platforms, while this ADR covers interface copy; keeps the committed frontend build output of [ADR-0022](0022-frontend-vite-preact-strangler.md) and the React migration boundary of [ADR-0031](0031-frontend-react-boardui-tailwind.md). The request comes from issue #398.

## Context

Peach's interface is only in Chinese. The frontend source has about 7,000 hard-coded Chinese copy nodes across 335 files; the backend has about another 5,500 user-visible strings, scattered across API errors, task names, diagnostic explanations, and the tray.

Before translation work started, the English terminology had already been settled against real pages and measured widths: 166 Chinese terms each have one final wording, and 92 rejected wordings are marked as forbidden. The 849 pieces of copy visible on pages also have English drafts. What remains to be decided are engineering questions:

- Where the copy lives and how keys are named.
- How the interface language is chosen and where it's stored.
- Which path backend copy takes.
- How to keep new features from hard-coding Chinese.
- How terminology is changed later and who decides on new terms.
- How Weblate is connected.

## Decision

### 1. Source text and resource files

- The source language is `zh-CN`. Copy lives in `frontend/src/locales/<language>/<namespace>.json`, in i18next JSON v4 format, with `_one`/`_other` suffixes for plurals.
- Namespaces are divided by page group, one namespace per Weblate component: `navigation` (sidebar, management menu, and section names), `shell` (site-wide shell, shared components, sign-in and initial setup), `settings` (settings panel and configuration page), `cleanup` (library tools), `manage` (tasks, review, diagnostics, scraping, stats, and taste), `follow` (following), `catalog` (videos, catalog, people, JAV, player), and `onboarding` (new user guide and tutorials).
- Keys are stable semantic IDs written as `区域.对象.用途`, for example `sidebar.home`. Keys contain no Chinese and are named by feature section and meaning (such as `organize.rollbackLastBatch`); once written to resources they're fixed, and changing the wording doesn't change the key. A few shared short words go in the `shared` section of their namespace.
  - If only the Chinese wording changes and the meaning stays the same: the key stays, and Weblate marks the translations in every language as "Needs editing".
  - If the meaning changes: use a new key, so old translations aren't applied to the new meaning.
  - If the same Chinese means different things in different places (whether 「播放」 is a button or a section name, whether 「版本」 is the app version or a video version, whether 「镜像」 is a mirror site or an installation image): split it into different keys.
- English and `zh-CN` are maintained in the same PR: whoever adds copy drafts the English following the glossary, and keys must correspond one to one. Other languages come back through Weblate and may have missing keys; missing keys show `zh-CN`.

### 2. Runtime

- Only the i18next core library is used, without `react-i18next`. There's a single instance for the whole page, which reads the interface language synchronously from the local preference cache at module evaluation, and copy is fetched with `t('命名空间:键')`. Legacy JS, React components, and the startup skeleton share this one `t`.
- Changing the language reloads the whole page, with no live switching. That way, code such as the navigation vocabulary that fetches copy at module top level doesn't have to become reactive.
- Resources are bundled into the main bundle at build time. Once everything is extracted, the two languages total about 520 KB (about 150 KB gzipped), the main bundle grows from 3.0 MB to 3.6 MB, and the sign-in and initial setup bundle grows from 2.5 MB to 3.1 MB. When a third language is added, this switches to per-language dynamic loading, with the entry point unchanged.
- `<html lang>` follows the interface language.
- The interface language is stored in `interfaceLanguage` in the shared settings, and like "Actress names" it follows the database, so all devices read the same value. The allowed values are `auto` and the languages registered as live, and the backend only accepts these; every registered language must have a resource directory, and there can be more resource directories than registered languages (see "New languages" in point 6).
- The default is `auto`, computed by each browser on its own: following the browser's language preferences (`navigator.languages`), it picks the first language with translations, with every form of Chinese counting as Simplified Chinese; if the browser has none, it uses the system language of the computer running Peach (`systemLanguage` from `/api/settings`, cached locally by the frontend); failing that, English. When the server needs the interface language L (ADR-0153), `auto` is computed from the system language.
- Language names use each language's own name for itself (简体中文, English) and aren't translated with the interface language.
- Copy with links or emphasis inside a sentence is written as several keys by whole sentences and combined in the component, so each language can adjust word order on its own; `react-i18next` isn't introduced.
- List joining and in-sentence quotes vary by language: use `joinList()` and `quoted()` (`frontend/src/i18n/index.ts`), and don't write 「、」 or 「」 in code.
- Values used for lookup or comparison don't use display text: settings sections use the id in the address (`sectionId()`/`sectionTitle()`), and Chinese compared against server return values, as well as protocol values written into addresses or request bodies, are kept as is and marked with an exemption comment (see point 5).

### 3. Backend interface copy

- Next to a sentence of interface text returned by the API, two fields are added: `message_code` is a stable semantic ID, and `message_params` holds interpolation parameters. The existing Chinese `message` (success) or `error` (failure) stays at the same level and is shown when there's no translation. Success and failure share these two field names. `code` isn't used, because `code` in responses already widely means the video code.
- The frontend translates by `server:<message_code>`, first confirming with `exists()` that a translation exists, and otherwise shows the server's original text. i18next returns the key name for missing keys, so the return value of `t()` can't be used to tell whether a translation exists. There's only one function that parses server text (`frontend/src/core/server-text.ts`), and `apiGet`, `apiSend`, and the legacy layer's `api()` all go through it.
- Errors the backend shows to people raise `peach.user_messages.UserFacingError` with `code` and `params`, which `api.py` converts into responses in one place. Routes and domain exceptions are migrated in batches by domain, and exceptions not yet migrated pass through the original text as before.
- Display tables (download failure categories, items under "Repairs", installation methods, and so on) that already have stable English ids carry the id in the response, and the frontend fetches copy by `server:<table>.<id>`, with the Chinese name kept as a fallback. The frontend no longer compares against Chinese from the server.
- For text that lands in the ledger (task names, progress, skip reasons), nullable columns are added to the run tables to store the code and JSON parameters. Old rows aren't backfilled and fall back to the Chinese originally stored when displayed; these tables only keep recent run records, so old rows age out naturally. Columns are added when the corresponding table is changed, not created ahead of time. A `task_run` row has two sentences: the progress explanation is stored in `progress_code`/`progress_params`, and the end reason in `error_code`/`error_params`, sent by the API under fields of the same names. Task names and trigger methods in the sentence don't go into the parameters; the frontend replaces them with names in the current language by `task_key` and `trigger`.
- Interfaces outside the browser (tray menus and notifications) use a small function that reads the same locale resources and fetches copy by `interfaceLanguage`.
- Command-line output and logs are for developers, stay in Chinese, and aren't translated.
- This point is implemented in batches in stage 3, in the order given in point 7.

### 4. Glossary

There's only one glossary: `resources/locales/glossary/en.tbx`, which is also the file Weblate's glossary component reads. TBX fields follow Weblate's mapping:

| Content | How it's written in TBX |
| --- | --- |
| Chinese term | `term` inside `langSet xml:lang="zh-Hans"` (Weblate's code for Simplified Chinese is `zh_Hans`; writing `zh-CN` doesn't match, and the Chinese term reads as empty) |
| Definition | `descrip` under `termEntry` |
| Final English wording | `term` inside `langSet xml:lang="en"` |
| Rationale and usage by location | `note from="translator"` |
| Rejected wordings | A separate entry, with `termNote type="administrativeStatus"` set to `forbidden` |
| Added to every language | Final entries carry `weblate-flags="terminology"` on `termEntry`; forbidden wordings apply only to English and don't carry it |

Who decides:

| Situation | Who proposes | Who decides | How it lands |
| --- | --- | --- | --- |
| A new feature adds copy | Whoever changes the code | No separate decision needed | The same PR writes `zh-CN` and English, with English following the glossary |
| A new concept appears (a new navigation item, section name, or object) | Whoever changes the code | The maintainer | The PR adds a glossary entry, merged only after the maintainer finalizes it |
| Changing a finalized term | Anyone | Only the maintainer | State the reason; the same PR changes all English containing the old wording, and the old wording becomes forbidden |
| A translator thinks a term is bad | The translator | The maintainer | Suggest or discuss it in the Weblate glossary, and once agreed, handle it as in the previous row |

English writing rules:

- American spelling: Canceled, color, organize.
- Buttons, labels, and menus capitalize only the first word; proper nouns stay as they are (Peach, JavDB, CloudDrive).
- Names of settings sections, navigation, and tool cards are mainly one word, written as A & B only when one word would mislead.
- Buttons, labels, badges, and column names have no period, while complete explanatory sentences do; full-width punctuation never appears in English.
- Measure words (部, 位, 个, 张) are left to plural rules and not translated literally.
- Interface translation doesn't change video titles, person names, maker names, tag values, or paths; these are handled per ADR-0153.
- Overflow is handled by control type: buttons, navigation, tabs, badges, and column names must fit within the measured width, so if they don't fit, tighten the wording first, then consider keeping only the icon; sentences such as explanations, confirmations, and errors are expressed in full, with the layout responsible for wrapping.
- 「本机」 = This device. If the sentence refers to the computer running Peach while the page may be open on a phone (listen scope, read-only computer, local paths), both Chinese and English are rewritten as 「运行 Peach 的电脑」/ the computer running Peach.

### 5. Checks

| Check | What it blocks | Location |
| --- | --- | --- |
| Frontend doesn't hard-code Chinese | Strings, templates, and JSX text in `frontend/src` containing Chinese characters or Chinese full-width punctuation (、。：；（）「」 and so on), without an `i18n-exempt` comment stating a reason on the same line or the line above | `frontend/test/i18n.test.ts`, with counting in `frontend/scripts/i18n-literals.ts` |
| Dates follow the interface language | Date and time formatting that doesn't pass a locale and formats by browser language | `frontend/test/i18n.test.ts` |
| Resources are consistent | English and `zh-CN` keys don't correspond one to one; interpolation placeholders differ; a namespace isn't registered in the entry point | Same as above |
| Forbidden wordings | When the Chinese contains a term, the English uses its forbidden wording | Same as above, reading the TBX |
| Language allowlist | The languages the backend accepts don't match the resource directories | `tests/test_web_settings.py` |
| In-place copy editing | Extracted copy can't be edited, or edits land in translation files | `tests/test_dev_copy.py` |
| Backend Chinese only decreases | The number of Chinese strings in route modules (`api.py`, `routes_*.py`, `web_*.py`) and Chinese messages in each module's `raise` without `message_code` exceeds the per-file baseline | `tests/test_user_messages.py`, with counting in `scripts/check_backend_copy.py` and the baseline in `scripts/backend-copy-baseline.json` |
| Backend codes have translations | A hard-coded backend `message_code` is missing from the Chinese or English of the `server` namespace; the Chinese of a display table doesn't match the `zh-CN` resources | Same as above |

Exemptions are only for Chinese that isn't interface copy: words compared against server return values, protocol values in address parameters and request bodies, and content such as site names. They're written as `// i18n-exempt: 理由`; the reason is required and reviewed item by item. Comments, `console` calls, object keys, and import paths aren't counted.

The following two don't run in every PR's CI:

- `npm run i18n:terms` lists frequent Chinese fragments not yet in the glossary, for the maintainer to periodically pick out new concepts.
- Overflow measurement: swapping English into real pages and measuring the width of each control takes time; it goes into the repository in stage 4 and is run manually as a release check.

In-place copy editing (`src/peach/dev_copy.py`) brings `frontend/src/locales/zh-CN/*.json` into the editable scope. Extracted copy can still be clicked and edited on the page, which changes the source text; English and other translations aren't in the editable scope. Values with `{{名字}}` placeholders are looked up in reverse by the whole sentence shown on the page; when editing, placeholders are written as `{名字}` and must be kept as they are when saving.

### 6. Weblate

- The platform is chosen in the order of point 7 of ADR-0153; the current one is the [Peach project](https://hosted.weblate.org/projects/peach/) on Hosted Weblate.
- One component per namespace: monolingual i18next JSON v4, with the template `resources/locales/zh-CN/<namespace>.json` and the file mask `resources/locales/*/<namespace>.json`; all components share the repository copy of the `navigation` component. New namespaces don't need components created by hand: `navigation` has the "Component discovery" add-on, matching `resources/locales/(?P<language>[^/.]+)/(?P<component>[^/]+)\.json`, which automatically creates components with the settings above when it pulls a commit containing new files, and never deletes components; the "AI draft" label on a new component's source strings still has to be added by hand. Directory names for new languages use BCP form (`ja`, `pt-BR`, `zh-Hant`). Written-back JSON is indented with 2 spaces and keys aren't sorted, matching the repository.
- Text for development tools (`scripts/locales/<language>/dev.json`, point 3 of ADR-0159) is a separate component, with the template `scripts/locales/zh-CN/dev.json` and the file mask `scripts/locales/*/dev.json`, other settings as above; the component discovery add-on only recognizes `resources/locales/`, so it won't create this component automatically, and it has to be created by hand.
- The glossary component uses TBX, with the file mask `resources/locales/glossary/*.tbx`. The local glossary Weblate created with the project has been deleted, so the repository holds the only copy of the terminology.
- A bilingual TBX has no template for new languages, so when Weblate opens a new language it only creates an empty `<language>.tbx`, and since the glossary component's progress only counts languages with entries, an empty glossary shows as 100%. So all finalized terms carry the `terminology` flag, and Weblate's terminology sync adds them to every language with empty translations, including languages opened later. The sync requires "Manage strings" to be on for the glossary component, and it's turned on only for that one component.
- Entries added by the sync are set to read-only by Weblate: it copies the read-only state of the source string, and source strings in a bilingual glossary are always read-only. This state is recorded only in Weblate's database, while the entries in the file are waiting for translation. So each time a new language is opened or terms are added, check that the language's glossary shows "Untranslated"; if it's read-only, an administrator clicks "Rescan" under "Operations → Repository maintenance" in the glossary component, and Weblate restores the state from the file.
- Repository to Weblate: the repository's push webhook points to `https://hosted.weblate.org/hooks/github/`, pulling on every commit to master. New keys appear as untranslated; when the Chinese wording changes but the key doesn't, translations in every language are marked "Needs editing"; deleted keys are removed from every language file by the "Cleanup translation files" add-on. Components have "Manage strings" turned off, so keys are only added and removed in the repository.
- Weblate to repository: the version control is set to "GitHub pull request", and Weblate's bot opens PRs from its own fork, without needing write access to the repository. "Squash Git commits" merges by author, so each translator keeps commits under their own name, which count toward GitHub contributors after merging.
- Components carry the `i18next-interpolation` flag, and the interpolation check is enforcing, so translations with wrong placeholders can't be saved. Repository tests additionally check that other languages don't add placeholders the source doesn't have.
- Suggestions and voting are on, without automatic acceptance; reviews are on, with approval by reviewers. The commit filter stays at "commit all translations": translations not yet approved are still written back to the repository and don't disappear from the files because reviews are on.
- English is governed by the repository: PR authors maintain it, and English edits on Weblate also come back through PRs. The existing English was drafted by agents and carries the "AI draft" label on Weblate, so contributors can filter for it to review, suggest, and vote.
- New languages: opening a new language on Weblate only creates a resource directory and doesn't add it to the interface language options. Once it's usable, the maintainer registers it in two places, `INTERFACE_LANGUAGES` in the frontend and `web_settings.INTERFACE_LANGUAGES` in the backend; when registering a third language, switch to per-language dynamic loading as in point 2.
- The first version doesn't use the `max-length` flag; overflow is judged by measurement, and screenshots are connected in stage 4.

### 7. Stages

| Stage | Content |
| --- | --- |
| 1 (this ADR) | i18next integration, the interface language setting, the `navigation` and `settings` namespaces, the glossary, the checks, in-place copy editing |
| 2 | Frontend copy is extracted whole, by page group. The library tools group is one PR, and the other five groups (management area, following, settings, videos and catalog, site-wide shell) plus the new user guide are extracted together in one PR, bringing the check down to zero. All Chinese in a file is extracted at once, visible or not; the roughly 850 pieces visible on pages use drafts written with the finalized terms and measured for width on whole pages, the rest are drafted in the same PR, and item-by-item review is left to Weblate. At the same time, same-word-different-meaning cases are split, and half-sentences assembled by concatenation are rewritten |
| 3 | Backend copy changes to `message_code` plus `message_params`, and the tray reads locale resources. Six batches, see the table below |
| 4 | Open Weblate: apply for the platform, create components and the glossary component, connect screenshots; the overflow measurement script goes into the repository |

After stage 2 is merged, the number of hard-coded Chinese strings `test/i18n.test.ts` allows in the frontend drops to zero, and new code, like old files, can't hard-code Chinese. Backend interface text is handled in stage 3: ① adds `scripts/check_backend_copy.py`, which counts per file the Chinese strings the backend sends to the interface that don't yet carry a code (all Chinese in route modules and Chinese error messages in `raise`), with the upper limit recorded in `scripts/backend-copy-baseline.json` and only allowed to decrease; after that, each merged batch lowers the limit once to the new count.

| Stage 3 batch | Content |
| --- | --- |
| ① Envelope and entry points | `UserFacingError` and response fields, the `server` namespace, the single frontend parsing function, the backend baseline check; HTTP default errors and first-access refusals carry codes; the two display tables for installation methods and "Repairs" are translated by id |
| ② Display tables and update notes | Task names, download states, failure categories and organizing states, storage categories, backup purposes, person categories; version check channels, results, and Docker steps; update notes are keyed by version and entry id (`releaseNotes.v<version with dots as hyphens>`). The same batch fixes frontend sentence assembly with full-width punctuation and date formats that don't follow the interface language, and both go into the checks |
| ③a Task center explanation sentences | `task_run` gets four columns per point 3; "task name: item" for follow-ups queued and in progress, skip and interruption reasons, and explanations of waiting to continue carry codes; the frontend drops comparisons that cut out items by task name prefix |
| ③b Stage names | Stage names are centralized in `peach/task_stages.py`, the state dictionary adds `stage_code` next to `stage`, and when only the original text changes without a code, `BackgroundJob.update` clears the old code; when projected through `jobs` into a progress explanation, it carries `stage.<scope>.<name>`. Batch operation names use `batchOperation.<operation>`, and post-processing steps of cloud downloads and the "title · stage" of automatic repairs carry codes too. Stage rows on each frontend page and the checks for media repair and file scanning switch to codes; three places in Python that check stages switch to comparing codes, and checkpoints from before the upgrade map back to codes through a table. When paused, the task card shows the control state, and the "Paused · stage" sentence carries no code |
| ③d Progress message sentences | `message` progress sentences in each domain's state (follow source lookup, dead links, resource sync, taste analysis, standalone installer updates, about 100 places in all); reasons that `JobPaused`/`JobDeferred` write into progress explanations; explanations when command-line entry points register tasks |
| ③c Follow-up conclusions | `outcome` in result summaries switches to ids plus parameters, including a few reasons assembled by concatenation; the frontend drops the Chinese keys in `OUTCOME_LABELS` and checks against original words in summaries; failure details of cloud downloads and organizing explanations are handled too |
| ④ Routes and domain exceptions | The route layer and domain exceptions switch to `UserFacingError` in 4 to 6 PRs by domain; diagnostic check items, mount states, and JAV browser state sentences go with their domains |
| ⑤ Tray and server-side HTML | The tray and notifications read locale resources; page `<title>`, `lang`, and server-side text on the first-start and sign-in pages. Before starting, confirm whether the release package includes the language JSON |
| ⑥ Taste analysis and the rest | Taste categories switch to ids, and the snapshot cache gets a version; organizing template presets; conclusion sentences in content modules |

## Not adopted

- **Using the original Chinese as keys**: changing one character breaks the translations in every language, and same-word-different-meaning cases can't be distinguished. The tag component in ADR-0153 uses Chinese canonical names as keys, but that's a content vocabulary, which differs from interface copy.
- **Introducing `react-i18next`**: switching languages reloads the whole page, so its reactivity isn't needed; sentences with links are combined from several whole-sentence keys in the component, so `Trans` isn't needed either.
- **Live language switching**: all code that fetches copy at module top level would have to become reactive, in exchange for saving one refresh.
- **A CSV glossary**: Weblate's CSV glossary import doesn't carry the forbidden flag.
- **The backend rendering copy in each request's language**: text that lands in the ledger would mix several languages, and two translation pipelines, frontend and backend, would need maintaining.
- **Running overflow measurement on every PR**: it needs a sample instance and a browser measuring page by page, which is too slow.

## Review conclusions

Confirmed by the user from 2026-11-07 to 11-08:

1. Settle the terminology first, then the copy; the first batch is English only; overflow is handled by control type; English is drafted by agents from the finalized terms, with PR #443 only as a reference.
2. 18 key concepts are finalized. The user changed the wording of four of them: 目录 = Directory, 本机 = This device, 喜欢／不合口味 = Like / Dislike, 出演者 = Performers.
3. 「本机」 follows the writing rule in point 4: when it refers to the computer running Peach, rewrite the sentence instead of hiding the ambiguity by swapping the term.
4. Item-by-item copy is left to Weblate community voting and reviewer approval, and the user only rules on terminology; new concepts and changes to finalized terms are decided by the user.
5. The interface language is detected automatically by default: browser language first, then system language (2026-11-09). Chinese users whose browser prefers English will see English and can pin Simplified Chinese in the settings.
6. In stage 2, the five page groups other than library tools (management area, following, settings, videos and catalog, site-wide shell) plus the new user guide were extracted together in PR #536, closing the gap where "changing Chinese in old files isn't blocked"; backend copy follows in stage 3 (2026-11-09).
7. The backend field names are `message_code` and `message_params`, leaving `code`, which means the video code, alone; codes for run tables are stored in newly added nullable columns, and old rows aren't backfilled (2026-11-09).
8. The user created the Hosted Weblate project and asked for full two-way sync between the repository and Weblate; the existing English is an AI first draft, and contributors should be able to keep editing, adding to, and voting on it (2026-11-12).

## Verification

- Frontend: `test/i18n.test.ts` covers resource consistency, placeholders (including other languages coming back from Weblate), forbidden wordings, reading and falling back the interface language, and counting hard-coded Chinese and exemption comments in the frontend; `test/appearance/settings.test.ts` covers syncing the interface language; `test/react/settings-panel.test.tsx` covers both successful and failed saves.
- Backend: `tests/test_web_settings.py` covers storing and reading the interface language, rejecting invalid values, and every accepted language having a resource directory; `tests/test_dev_copy.py` covers in-place copy editing writing to the `zh-CN` resources without touching English; `tests/test_user_messages.py` covers the envelope fields, the single exit point, codes having translations, and the number of Chinese strings without a code in each backend source file not exceeding the limit recorded in `scripts/backend-copy-baseline.json`.
- Server text: `frontend/test/server-text.test.ts` verifies, in the English interface, translation by code, falling back to the original text when a translation is missing, English protocol values not shown directly, and reasons given by data-fetching entry points not being replaced with a generic sentence when processed again by the page.
- Pages: after switching the interface language to English, all of the frontend's own copy is in English; the only Chinese left is content (titles, person names, tag values) and backend text not yet migrated in stage 3.
