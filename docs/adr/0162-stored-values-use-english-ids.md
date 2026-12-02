<!-- translated-from: docs/zh-CN/adr/0162-stored-values-use-english-ids.md sha256:1946031913f6 -->

# ADR-0162: Values stored in files and the ledger use stable English ids

**English** · [简体中文](../zh-CN/adr/0162-stored-values-use-english-ids.md)

- Status: Accepted
- Date: 2026-11-14
- Revises: [ADR-0159](0159-interface-text-lives-only-in-locale-resources.md) (point 3: values in developer tool output that are read back and compared switch to English ids)
- Relations: Supplements points 4 (content data) and 5 (converting old records) of [ADR-0159](0159-interface-text-lives-only-in-locale-resources.md); ledger migrations follow [ADR-0126](0126-upgrade-effective-repairs.md) and run automatically on upgrade after a backup

## Context

ADR-0159 keeps interface text only in locale resources, but there's another kind of Chinese that isn't interface text: values written to files or the ledger and later read back and compared by code. Examples are "竖屏 / 横屏" (portrait / landscape) in `asset.ctx_orient`, "速食 / 短 / 中 / 长" (quick / short / medium / long) in `ctx_length`, "低画质" (low quality) in `ctx_quality`, "官方网站 / 博客" (official site / blog) in `entity_link.label`, the "演员:" (performer) prefix of performer markers in `asset_tag.tag`, and the conclusion and source values in cover logs, candidate CSVs, and resource caches.

These values do two jobs at once: code compares them literally, and the interface also displays them directly. In the English interface, the sidebar says "竖屏" and profile page links say "官方网站"; changing the display means changing the data, and old rows then no longer match. For comparisons, the frontend keeps a string of Chinese literals in `frontend/src` that "aren't interface copy", and SQL has duplicated literals such as `NOT LIKE '演员:%'`.

## Decision

**1. Scope.** Values that are written to files (logs, review CSVs, and JSON caches in the data root) or to the ledger, are later read back and compared by code, and aren't themselves sentences for people to read use stable English ids. Values compared only within a single run and never read back by code after being written follow the same rule, but don't need compatibility with old values.

**2. How ids are written.** Lowercase English, with hyphens between words: `portrait`, `landscape`, `quick`, `short`, `medium`, `long`, `low`, `official-site`, `blog`, `needs-review`. A prefix is written as `<id>:`, and the performer marker is `performer:<name>`. Values that already use a common notation (`4K`, `1080P`, `720P`) don't change.

**3. Display always follows the interface language.** The interface no longer displays stored values directly: the backend provides codes (`label_code`, `message_fields`), and the frontend uses `t()`, `serverLabel`, `codedText`, or looks up the translation by id; the command line displays text from resources in the `cli` namespace. The Chinese and English copy is written in the same change as the id change.

**4. Compatibility with old values.**

- Ledger: rewritten once by a migration (this time `0057_stored_values_english_ids.sql`), and the writers and readers ship in the same version. The migration only changes rows with old values, and running it again changes no rows. Row snapshots kept for rollback (version-switch relocation, upgrade repair receipts) store rows as they were, and are rewritten as well.
- Files: old logs, CSVs, and caches in the data root aren't rewritten; when read, they're first normalized through a mapping table and then compared. The mapping table sits next to the constants that define the new ids, or goes into content data files (the "旧版账本取值" (legacy ledger values) and "旧版文件取值" (legacy file values) sections of `src/peach/catalog_vocabulary.py`, and `scripts/legacy_values.py`).
- URL parameters and input: old bookmarks, history URLs, the userscript, and hand-typed input may carry old values indefinitely, and they're accepted long term. They're normalized when read (`orient=竖屏` is treated as `orient=portrait`), and newly generated links only write ids. On the input side, old spellings synonymous with new ids are refused (tag names starting with `演员:` likewise can't be added as content tags).
- Old values in the bundled seed and in incoming data packages are normalized on import; published data packages aren't changed.

**5. Values this doesn't apply to.**

- Original wording from external site pages, and regular expressions and word lists that match the original wording (`公式サイト`, `ブログ`).
- Tag names, canonical genre names and aliases, technical tags (`横屏` and `低画质` as tag names in `asset_tag` are tags, not aspect values), `LENGTH_TAGS`, `TECH_TAGS`, and `素人`.
- Proper names such as label, company, and platform names (`T-POWERS`, `X @handle`), and real folder names (`云下载`).
- Values that take part in a hash or serve as a key (such as taste bookmark suffixes): changing them would break existing keys, so the stored side keeps the original value.
- Notes, source strings, and evidence sentences meant for people to read: they aren't compared, and follow ADR-0159 by using codes or keeping the original text.
- Historical values that are no longer written and are only kept for compatible reading (such as the old original-text prefixes of `download_task.failure_detail`).

## Not adopted

- **Add only a Chinese-to-English mapping layer in the interface and leave storage unchanged**: comparison and display stay bound to the same Chinese word, the frontend keeps its Chinese literals, and new writes are still Chinese.
- **Also normalize ledger values only when reading, without migrating**: every SQL statement would have to recognize both old and new spellings, and `LIKE`, `GROUP BY`, and index lookups would miss half of them.
- **Write the old-value mappings in each module**: this would raise the count for the backend Chinese gate (`check_backend_copy.py`); mapping tables are data and belong in content data files.

## Consequences

- In the English interface, the aspect in the sidebar, the buckets on the stats page, and the generic link names on profile pages display in English.
- On the first upgrade to this version, the migration rewrites these columns in the ledger. Measured on this machine: about 21,000 rows of aspect and length buckets, over 400 rows of quality buckets, 150 link names, and 5,700 performer markers, taking a second or two, with the usual full backup before the migration.
- A read-only client can't read a ledger with the new structure until the writing side has migrated and synced, the same order as for readers in ADR-0126. An older read-only client reading a migrated ledger shows `performer:` markers as ordinary tags.
- From now on, newly added values that are read back and compared are written as ids from the start, with translations provided separately for the interface.
