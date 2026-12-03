<!-- translated-from: docs/zh-CN/adr/0153-content-translations-live-beside-originals.md sha256:fa5730f00bf1 -->

# ADR-0153: Content translations live beside the originals, and interface translation doesn't change content

**English** · [简体中文](../zh-CN/adr/0153-content-translations-live-beside-originals.md)

- Status: Accepted
- Date: 2026-11-08
- Notes: Not yet implemented
- Relations: Works with the interface i18n plan (zh-CN source text, stable semantic IDs, i18next, Hosted Weblate; a separate ADR); keeps the ownership, landing, and rollback contracts of ADR-0018, ADR-0025, and ADR-0052, and the tray migration of ADR-0091; the seed packages of ADR-0073 and ADR-0117 are reserved as a future distribution channel for translations.

## Context

Interface translation only translates copy that Peach writes itself; video titles, person names, maker names, tag values, and paths are left alone. How this content is displayed by language is decided separately by this ADR. The current state of the four kinds of content:

- **Titles**: `asset` has two columns, `catalog_title` and `original_title`, both source-of-truth fields written only through `field_owners.write_owned_fields`. `catalog_title` actually stores the original title in the region of release, mostly Japanese for JAV and English for Western and some amateur videos. `original_title` only has a value when a source gives both a translated title and the original title, such as `<originaltitle>` in an NFO, and is almost always empty. The frontend's `javPreferredTitle` picks whichever of the two columns contains Japanese. Neither column has a language dimension.
- **r18.dev English titles**: titles and series on the `dvd_id` page are mostly machine-translated (`title_en_is_machine_translation`). `sources/r18dev.py` and `metadata.original_wording` only take the Japanese from the combined page, and the English wording stays in the snapshot and doesn't enter the ledger. The series entity for ABW-358 once had English as its canonical name because the English page was landed, so this boundary needs to keep holding.
- **Tags**: the Chinese canonical name is at the same time the identity in `asset_tag.tag`, `genre_decision.peach_tag`, `entity(kind='tag').canonical_name`, and the eight groups of vocabularies in `catalog_rules`. The vocabularies ship with the code, and `genre_taxonomy` projects source genres (including r18's English category names) onto Chinese canonical names. The ledger also has free-form tags outside the vocabularies, from folders, creator credits, and platform names, about a tenth of usage.
- **Series**: the canonical name of `entity(kind='series')` takes the source's original text; it's an open set that differs for every deployment.
- **Person names**: `performerNameLanguage` switches between `zh-CN` and `ja`, a read-only projection by `performer_name_display` that changes neither canonical names nor video credits.

PR #443 replaced the Chinese canonical names in `catalog_rules` and `genre_taxonomy` with English in place. That changes the identity keys: existing ledger data and `genre_decision` no longer match the new vocabularies, and adding another language would mean changing the code again. This ADR doesn't take that approach and only uses its English wording as a reference.

## Decision

### 1. Three display switches, each covering one layer

| Switch | What it covers | Values and default | Stored in |
| --- | --- | --- | --- |
| Interface language | Interface copy, translated names in the tag vocabulary | Decided by the interface i18n ADR, default `zh-CN` | Decided by the interface i18n ADR |
| Title language `contentTitleLanguage` | Video titles, series names | `original` (default), `interface`, `interface-machine` | `profile.settings_json` |
| Name language `performerNameLanguage` | Actress and creator names | `zh-CN` (default), `ja` | `profile.settings_json`, unchanged |

The title language defaults to `original`, so existing users see the same titles after upgrading. `interface` means picking a human or source translation by the interface language; `interface-machine` additionally allows machine translations to be shown, with a label. None of the three is derived from another: switching to the English interface doesn't automatically change the title language or name language.

### 2. `catalog_title` is the original title, and translations go in a separate table

`catalog_title` is defined as the video's original title in the region of release, in any language; it isn't renamed or migrated. Organizing, renaming, NFO export, code matching, and deduplication only read it.

Translations go into a new table, `asset_title_translation`:

| Column | Meaning |
| --- | --- |
| `asset_id` | Foreign key, cascades on video deletion |
| `language` | BCP 47 language code, such as `en`, `zh-CN`, `zh-Hant` |
| `title` | Translated title |
| `quality` | `human` (filled in or confirmed by the user), `source` (a non-machine translation in a language the source declares), `machine` (marked as machine translation by the source, or generated by MT or an LLM) |
| `owner`, `batch` | The same ownership strings and batches as `field_owners`, so `revert_auto_landing.py` can roll back whole batches |
| `evidence`, `updated_at` | Source snapshot or address, write time |

The primary key is `(asset_id, language)`, storing only one winning translation per language; other wordings stay in snapshots and review records.

- Writes have a single entry point, `peach.content_translations.write_title()`. It doesn't go through `write_owned_fields` or bump `mutation_revision`, because translations aren't source-of-truth fields; the protection check reuses `field_owners.is_protected`: `user:manual` isn't overwritten by automatic writes, and automatic writes only fill empty values or replace old values from the same source at a tier no higher than their own.
- When the source declares the language and a machine translation flag, the translation lands directly without review: r18.dev English page titles are written as `en` with `auto:r18dev`, and the tier reads the source's own `title_en_is_machine_translation`: `machine` if true, `source` if false. It only affects display and can be rolled back as a batch, meeting the landing conditions of ADR-0052.
- MT and LLM output can only be written as `machine`; promotion to `human` requires the user's confirmation, consistent with "LLM output only produces candidates".
- `original_title` is retired: the migration turns non-empty rows into "original title + translation". When `original_title` differs from `catalog_title` and contains kana, the former becomes `catalog_title`, and the latter is written to the translation table by the criteria in the next item; rows where the criteria can't determine a language are kept as review candidates. The column is then dropped and removed from `FIELD_SOURCE_ORDER`, and NFO `<originaltitle>` is remapped to `catalog_title`, with `<title>` going into the translation table when it differs.
- The language criteria are only used when the source doesn't declare a language: containing kana means `ja`; pure ASCII means `en`; no kana, containing kanji, and different from the original title means Chinese, recorded as `zh-CN` if `simplify_kanji` doesn't change the glyphs, and as `zh-Hant` otherwise.

### 3. Display picks by language and falls back to the original title when a translation is missing

Picking is done in one place on the server, `content_translations.pick()`, shared by lists, details, search results, and the userscript API. The request carries the interface language L, the API returns the selected title, its language, and its tier, and the frontend's `javTitleParts` only receives the result.

| Title language | Tried in order |
| --- | --- |
| `original` | `catalog_title` → cleaned file name |
| `interface` | `human` for L → `source` for L → `catalog_title` → cleaned file name |
| `interface-machine` | `human` for L → `source` for L → `machine` for L → `catalog_title` → cleaned file name |

- Language matching compares exactly first, then by primary language subtag, so for example `zh-CN` can use `zh-Hant`. When the original title is already in L, the original title is shown directly.
- When a translation is shown, the detail page keeps the original title under the title; machine translations carry a Board UI badge, "Machine translation". Cards only show the selected one.
- The `asset_search_source` view includes translated titles in all languages, so search isn't affected by the title language setting. Sorting by title still uses the original title, as a known limitation.

### 4. Series names use the same mechanism and don't go to a translation platform

Series translations are stored in `entity_name_translation(entity_id, language, name, quality, owner, batch, evidence, updated_at)`, with the same structure and write rules as point 2; the first batch only writes `kind='series'`. Display follows the title language.

- `entity.canonical_name` isn't replaced by the translation.
- Not on a translation platform and not in the repository: series are an open set that differs for every deployment; pushing them to a public platform would publish the user's library, and translators couldn't keep up with additions anyway.
- Sources: series names from the r18.dev English page and user edits. The tier reads `series_name_en_is_machine_translation`, with the same rules as titles. Human translations for public videos may later be distributed with seed packages, which this ADR doesn't design.
- Makers and labels use brand names and aren't translated; `tag` entities follow point 5; actresses and creators follow the name language.
- `merge_entity` migrates translation rows, keeping the higher-tier one on conflict; when foreign keys are off, child table rows are deleted explicitly.

### 5. The tag vocabulary is a separate translation component, translated in the repository through PRs

Tag identity doesn't change: it's still the Chinese canonical name. Translated names are only for display and don't take part in matching in `canonical_tag_name`, `resolve_genre`, or `genre_decision`: once an English translation has the same form as some English source genre, it would silently change the projection result.

- **Export**: `scripts/export_tag_vocabulary.py` generates `frontend/src/locales/zh-CN/tags.json` from the grouped vocabularies in `catalog_rules`, each entry carrying its group and code comments as translator context. A test checks that the generated file matches the export result, and fails when the vocabulary changed without re-exporting.
- **Keys**: the Chinese canonical name is used directly, with no separate semantic ID. The canonical name is already the identity in the ledger, and a separate ID would mean maintaining another mapping. When a rename is registered through `RETIRED_TAGS`, the export script moves the old key's translations in every language to the new key in the same commit (without overwriting translations the new key already has). Canonical names may contain `.` or `:`, so `tagLabel()` passes `keySeparator: false` and `nsSeparator: false` when calling `t()`, so keys aren't split on separators.
- **Hosting**: not on Hosted Weblate. Its terms of service (effective 2024-11-01) prohibit distributing pornographic, obscene, or vulgar content, the provider can terminate the agreement without giving a reason, and the free open-source plan requires manual approval. The tag vocabulary consists mainly of terms for sexual acts and adult themes, which are a direct target of that clause. Crowdin's terms likewise prohibit uploading vulgar or obscene content.
- **Contribution**: translators edit `frontend/src/locales/<lang>/tags.json` directly and open a PR, which is merged after normal review and shipped with the frontend build, without writing the ledger. The file stays as i18next monolingual JSON, so moving to self-hosted Weblate or another platform later needs no format conversion. A similar precedent is EhTagTranslation: the Chinese translation database for E-Hentai tags is a GitHub repository, and the community submits through a web editor under their own GitHub identities. When the vocabulary grows large and editing JSON directly becomes too high a bar, an editor can be added the same way, with the backend still writing to GitHub.
- **Display**: `tagLabel(name)` looks up the `tags` namespace and shows the original value when nothing is found. Free-form tags outside the vocabulary and `peach_tag` values in `genre_decision` outside the vocabulary are shown as is. The "Map to" selector on the review page shows translated names, but still submits canonical names.
- **English first draft**: the export script also produces a suggestion file, drawn from English source genres reverse-looked-up through `genre_taxonomy` (r18's translated DMM category names) and the English wording of PR #443. It's only a starting point for the first English PR, merged only after each entry is revised by a person; source translations aren't used directly as translations.
- **Terminology**: the plot-setting tags listed in `AGENTS.md` are also written in English as settings or roles. Spelling and capitalization follow the interface glossary.
- **Out of scope for this ADR**: searching tags with English input, and writing translated names in NFO export. NFO keeps writing canonical names.

### 6. Person names: only the boundary is drawn

The name language keeps two values, `zh-CN` and `ja`, independent of the interface language and title language, and person names don't go into the translation tables. Showing romaji in the English interface would mean extending the name language values and reusing r18.dev's `name_romaji`, which will be decided separately.

### 7. Division of labor with interface translation

| Layer | Source | Stored in | Translation channel | How it gets in |
| --- | --- | --- | --- | --- |
| Interface copy | zh-CN source text in code | `locales/<lang>/<namespace>.json` | Weblate interface component | PR |
| Tag vocabulary | Exported from `catalog_rules` | `locales/<lang>/tags.json` | Direct editing in the repository | PR |
| Titles, series | Sources and the user | Two translation tables in the ledger | Scraping, user edits, seed packages later | Automatic landing or user edits |
| Person names | Original text on profile pages | Read-only projection | Name language setting | None |

Interface namespaces don't hold content values; the `tags` namespace doesn't hold interface copy. Hosted Weblate only hosts interface components; controlled content vocabularies (currently only tags) are always translated on GitHub through PRs and never go to any hosted translation platform.

Platform choice for interface components (checked 2026-11-08):

- First choice: the Hosted Weblate free open-source plan. LANraragi's interface translation is there, which shows that the interface of an adult-related project can pass approval.
- If approval is refused or terminated, first fall back to POEditor's free open-source plan: it's for projects under OSI-approved licenses, and its terms have no adult content restriction. Then fall back to self-hosted Weblate, which isn't bound by hosted terms, at the cost of running a public service ourselves. All of them support i18next JSON, so switching needs no format conversion.
- Not Codeberg Translate: its terms prohibit sharing projects whose code is mainly written by generative AI, which Peach's commit history matches exactly.

### 8. Ledger impact and migration

- One new migration: create the two translation tables and their indexes; rebuild the `asset_search_source` view and its triggers, and add FTS refresh triggers on the translation tables; process `original_title` per point 2, then drop the column. `catalog_title`, `asset_tag`, `genre_decision`, and entity canonical names aren't rewritten.
- The tray migrates at startup per ADR-0091, backing up first.
- Upgrade repairs backfill English titles and series names from r18.dev snapshots already on disk, with the tier reusing the machine translation flag read by `r18_legacy_repair._english_machine_translation`, owned by `auto:r18dev`, in batch `content-translation-backfill-<date>`, revertible with `revert_auto_landing.py`. Videos without snapshots wait for the next scrape. The default title language is `original`, so the backfill doesn't change what anyone currently sees.
- `asset_title_translation` is added to `ASSET_REFERENCE_TABLES`, and `purge_assets` cleans it up along with the rest.

## Not adopted

- **Replacing canonical names in place** (the approach of PR #443): it changes identity keys, so the ledger and review decisions all stop matching.
- **One column per language** (`title_en`, `title_zh`): every new language needs a migration, and there's nowhere to record tier and ownership.
- **A JSON column on `asset`**: the FTS view, per-item ownership, and batch rollback would all have to parse JSON.
- **Series on a translation platform**: see point 4 for the reasons.
- **Putting the tag component on Hosted Weblate or Crowdin**: both terms prohibit obscene and vulgar content; see point 5 for the reasons.
- **Showing machine translations by default in the English interface**: machine translations appear only after the user chooses `interface-machine`.
- **Letting language detection decide everything**: source declarations take priority, and detection is only used for NFOs and old data without a declaration.

## Review conclusions

Confirmed by the user on 2026-11-08:

1. The tag component's keys use the Chinese canonical names, with no separate semantic IDs.
2. Machine translations aren't shown by default and appear only after the title language is set to `interface-machine`.
3. `original_title` is dropped after being migrated into the translation table, and isn't kept as an NFO-only column.
4. The Hosted Weblate terms were checked on 2026-11-08: they prohibit pornographic, obscene, or vulgar content, so the tag component is translated in the repository through PRs instead (point 5), and the other decisions in this ADR aren't affected.
5. Hosted Weblate only handles interface localization; content vocabularies such as tags are translated separately on GitHub.
6. The fallback order for the interface platform is Hosted Weblate, the POEditor open-source plan, then self-hosted Weblate; Codeberg Translate isn't used (point 7).

## Verification

Implementation uses only temporary databases and temporary media:

- Before and after migration, `catalog_title`, `asset_tag`, `genre_decision`, and entity canonical names are unchanged row by row; the three kinds of old `original_title` samples (original titles containing kana, Chinese translated titles, and cases where the criteria can't determine a language) land in the original title, the translation table, and review candidates respectively.
- Backfilled rows can be rolled back as a whole batch; `user:manual` translations aren't overwritten by automatic writes.
- Picking covers the three title languages, missing translations, primary language subtag matching, and the case where the original title is already in L.
- The test fails when the exported file is out of date; after a rename, the old key's translations move with it; tags outside the vocabulary are shown as is; English translations don't affect `resolve_genre`.
- After entity merges, translation rows are migrated and `PRAGMA foreign_key_check` returns 0; after a video is deleted, no orphan translation rows remain.
