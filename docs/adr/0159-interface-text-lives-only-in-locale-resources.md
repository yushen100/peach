<!-- translated-from: docs/zh-CN/adr/0159-interface-text-lives-only-in-locale-resources.md sha256:aa08dfe338da -->

# ADR-0159: Interface text lives only in locale resources; the backend writes no Chinese, logs are in English, and the command line follows the system language

**English** · [简体中文](../zh-CN/adr/0159-interface-text-lives-only-in-locale-resources.md)

- Status: Accepted
- Date: 2026-11-12
- Notes: Implemented in stages
- Revises: [ADR-0156](0156-interface-translation.md) (point 1 "resource location", point 3 "backend interface copy", and point 7 "stage 3 batches": locale resources move to `resources/locales/`, the backend writes no original Chinese text, logs are in English, and the command line follows the system language)
- Revised by: [ADR-0162](0162-stored-values-use-english-ids.md) (point 3: values in development tool output that are read back and compared switch to English ids)
- Relations: The request comes from issue #398.

## Context

The merged batches ①, ②, ③a, and ③b of stage 3 of ADR-0156 (PR #544, #600, #603, #604) gave backend text codes, but the original Chinese was still written in Python: task names, stage names, progress explanations, display tables, and errors each had one table in Python and another in `server.json`, kept identical word for word by tests. The same sentence was stored in two places, so changing wording meant changing two places, and the tests were only patching a hole in that structure.

The maintainer asked that the source code no longer hard-code Chinese: text shown to people in the interface should come from only one place, the locale resources; logs are for the maintainer to troubleshoot and should be readable by non-Chinese contributors too, so they switch to English; the command line is what the user sees in a terminal, so it follows the system language.

Locale resources currently live in `frontend/src/locales/`. All four release forms (Windows, macOS, Docker, wheel) carry only three directories, `web/`, `migrations/`, and `resources/` (`peach.bundle_resources`), so the backend can't read `frontend/src/` in an installed package.

## Decision

### 1. Locale resources move to `resources/locales/`

- Resource files live in `resources/locales/<language>/<namespace>.json`, and the glossary in `resources/locales/glossary/`. The frontend imports the same files through a build alias, the backend reads them through `peach.interface_text`, and all four release forms carry them along with `resources/`.
- When resources can't be read, service startup and `/healthz` report an explicit error, instead of waiting until some task runs into a missing key halfway through.

### 2. The backend only emits codes, and text is rendered from resources

- Text the backend shows to people is written only as codes and parameters; Python doesn't write the original Chinese and no longer maintains Chinese tables mirrored against the resources.
- The API still sends fields such as `message`, `error`, and `progress_label` at the same level, with their content rendered at the exit point by `interface_text` from the zh-CN resources. Browser caches that haven't updated, the userscript, and older read-only computers still read a complete sentence.
- New rows written to the database store only codes and parameters and are rendered when read; the same goes for `task_run` explanations, follow-up conclusions, and completion records.
- The Python renderer only supports `{{name}}` interpolation and dot nesting. The `server` namespace doesn't use plural suffixes or format options, which tests check.
- Codes used by the backend must be enumerable from registration tables in code (not by scanning concatenated strings), and tests check one by one that each has both Chinese and English translations.

### 3. Logs are in English, and the command line follows the system language

- Logs (including exception explanations written to logs) are always in English and don't switch with the system language. Logs go into diagnostic exports and remote reporting, and only with one wording per event can grouping by text and location and searching by keyword be reliable.
- Output of the `peach` command line follows the system language: Chinese on a Chinese system, English otherwise; the `PEACH_LANGUAGE` environment variable can set it. The text lives in the `cli` namespace of the locale resources and is rendered through `interface_text`.
- Development tools under the repository's `scripts/` are only for maintainers and contributors and don't go into installed packages. Their output is bilingual in Chinese and English, following the local language by the same criteria as the `peach` command line; the text lives in `scripts/locales/<language>/dev.json`, is rendered through `interface_text.dev`, doesn't go into installed packages, and is offered for translation as a separate component on Weblate. For a sentence that's both printed and written to a log file, the console line follows the local language, while the line written to the log is rendered in English from the same key. Values in output such as review CSV and JSON that code reads back and compares, or that are written to the ledger, use stable English ids, with compatibility for original Chinese values when reading old files (ADR-0162, revised 2026-11-14), while explanations only meant for people follow the local language. Revised 2026-11-13: development tool output was originally to be English only; the maintainer wanted development tools to be usable in Chinese too, and to accept community translations. Logs remain English only.
- Source comments and docstrings aren't covered and still use Chinese per the project convention.

### 4. Content data isn't interface text

Tag vocabularies, kanji conversion tables, field names on Japanese site pages, and conventional prefixes in data (such as `演员:` for tags) are content or data formats, not interface text, and are allowlisted by file to stay in the code.

### 5. Old records are converted once at upgrade

Chinese that has already landed in the database or on disk (task row explanations and conclusions, follow-up completion records) is converted to codes once at upgrade through the "Repairs" entry point, with a backup before conversion. After conversion, the code keeps no logic for recognizing old original text.

- Conversion works backward from templates: progress explanations and end reasons are recognized from the zh-CN resources; the official wording of conclusion paragraphs may be rewritten, so conversion recognizes the wording old versions wrote into the database, which is stored in `resources/upgrade/interface-text-legacy.json`, read only by the conversion and not on Weblate.
- Original values before the change are recorded item by item in the receipt: task rows by id, completion records by file name. Anything that doesn't match a template (file names, original exception text, wording from even older versions) keeps its original text, which the interface shows as is.

### 6. Checks

- `scripts/check_backend_copy.py` counts Chinese strings in the `src/peach/` source per file, with the upper limit recorded in `scripts/backend-copy-baseline.json`, only allowed to decrease; the count covers all strings (including those that already carry codes, and log and command-line output), excluding docstrings, and content data files (tag vocabularies, kanji conversion tables, vocabularies for code and title rules, original page terms, and so on, registered in the script's `CONTENT_FILES`) are excluded entirely. Under ADR-0156, only Chinese without a code in route modules and in `raise` errors was counted; the new rule is broader, so counts rise the first time they're recorded under it, which is a change of rule.
- The same script counts Chinese strings in the development tools under `scripts/` by the same rule, with the limit recorded separately in `scripts/dev-copy-baseline.json`, only allowed to decrease; scripts consisting entirely of data are registered in `DEV_CONTENT_FILES`. What remains is content data mixed into scripts, plus a few scripts that are distributed with the source package or copied outside the checkout to run and can't read `scripts/locales`. `tests/test_dev_text.py` checks that the keys and placeholders of the Chinese and English `dev.json` correspond one to one, that keys written literally in scripts all exist, and that any Chinese in the English is only quoted original text. `--write` only lowers the limits, never raises them.
- The frontend's "zero hard-coded Chinese" and full-width punctuation checks remain as before.

### 7. Stages

| Stage | Content |
| --- | --- |
| 1 | This ADR; resources move to `resources/locales/`; the `interface_text` renderer and startup check; `scripts/backend-copy-baseline.json` re-records each file's Chinese string limit under the new rule in point 6. Interface behavior is unchanged |
| 2 | The Python Chinese tables from ②, ③a, and ③b of stage 3 of ADR-0156 are replaced with rendering from resources, asserting word for word before deleting each table that the rendered result matches the original table; `UserFacingError` and `message_fields` only accept codes and parameters |
| 3 | Follow-up conclusions (formerly ③c) are redone per this ADR; one-time conversion of old task rows and completion records |
| 4 | Logs switch to English; `peach` command-line output moves into the `cli` namespace and follows the system language; `scripts/` development tools switch to English (the largest volume, can be its own batch) |
| 5 | ④–⑥ originally planned in ADR-0156 (routes and domain exceptions, tray and server-side HTML, taste analysis and the rest) are done directly in this ADR's style; cloud download explanations and Chinese values in storage (formerly ③e, ③f) are handled with their domains |

## Not adopted

- **Keeping Chinese in both Python and resources, aligned by tests**: this is the current state this ADR removes, where changing wording means changing two places.
- **Copying resources into `web/dist/` at build time**: one more generated artifact, and after changing wording, a rebuild would be needed before the backend could read it.
- **The API sending only codes, not rendered text**: browsers and the userscript caching an old frontend bundle would be left with only a string of codes.

## Consequences

- Changing a sentence of interface text only means changing the locale resources; backend tests no longer check Chinese tables.
- The file paths of the Weblate components move to `resources/locales/` along with the resources (Weblate isn't open yet, so there's no migration cost).
- During stages 2 to 4, some modules still have Chinese literals; each time Chinese is extracted, `check_backend_copy.py --write` lowers those files' limits.

## Verification

- `resources/locales/` can be read in installed packages and the Docker image, and `/healthz` reports an error when resources are missing.
- The Chinese string limit for each file in `scripts/backend-copy-baseline.json` goes down with each merge; commits that add Chinese strings (docstrings excepted) outside content data files (`CONTENT_FILES`) are rejected by `tests/test_user_messages.py`.
- In the English interface, text in the task center, settings, and errors is the same as before the change, or more complete.
