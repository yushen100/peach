<!-- translated-from: docs/zh-CN/adr/0025-agreed-values-land-without-review.md sha256:ba4c18464e39 -->

# ADR-0025: Fill-in candidates with agreeing values land without review

**English** · [简体中文](../zh-CN/adr/0025-agreed-values-land-without-review.md)

- Status: Accepted
- Date: 2026-09-06
- Revises: [ADR-0018](0018-narrow-auto-apply-for-empty-scraped-fields.md) (`AUTO_APPLY_FIELDS` expands from the single field `release_date` to six P0 fields; the code is authoritative for the allowlist)

## Context

ADR-0018 opened a narrow exception: when empty field + only one candidate + code in the file name all hold at the same time, the value lands directly without review. It put the applicable fields under the control of the `AUTO_APPLY_FIELDS` allowlist, which at the time contained only `release_date`.

When multiple sources give the same value, judging disagreement by the number of candidates creates duplicate reviews. Metadata batches run in batches by code, and reading only the latest CSV also makes unreviewed rows from older batches invisible.

The performer field has a specific obstacle of its own: the official pages of amateur (素人) labels put age and occupation into the performer column (`本庄美奈子 30歳 元カフェ店員`, `アミ 26歳 社会人（研究職）`), so copying them verbatim would turn the whole phrase into an entity name. Of the 92 values that needed handling, 70 were the standard three-part form "stage name, age (年齢), occupation (職業)", and cutting at the age marker gives the stage name; 22 were promotional copy (`りほちゃん 22歳 歯科衛生士`, `超バドミントン部あかりちゃん 23歳 潮吹き部長`), which still aren't stage names after cutting.

## Decision

Make three revisions to ADR-0018's three conditions; everything else stays the same.

**1. Condition 2 changes from "only one candidate" to "only one candidate value left after deduplication".** A choice exists only when there's a second value. Candidates from unregistered sources (not in `REGISTERED_SOURCES`) are removed before comparing: they don't count as evidence, and keeping them would only turn "one valid value" into a disagreement. The landing is attributed to whichever source ranks first in `FIELD_SOURCE_ORDER`.

**2. The allowlist expands to all P0 fields**: `title`, `original_title`, `performers`, `studio`, `series`, `release_date`. `tags` isn't among them: it's a multi-valued set, "values agree" is meaningless for it, and disagreements between sources over classification granularity really do need judgment.

**3. Performers get a shape gate.** The stage name runs up to the age marker (`30歳`, `(22歳)`) or a slash segment; if what's left after cutting still contains whitespace or separators, or ends with `ちゃん`/`さん`, it goes back to manual review, because where to cut is itself a judgment. The landing writes the cut stage name, and the original text is recorded in `raw_value` in `review_decision.note`.

Alongside this, the queue dropping batches is fixed: `metadata_fields` reads all batches and deduplicates by `item_key`, with newer batches taking priority. Other categories keep reading only the latest one, because each of their batches reruns the same set of objects, so older batches are stale snapshots, and reading them in would only put already-invalidated evidence back on the table. The distinction lives in `MULTI_BATCH_CATEGORIES`.

`note.rule` separates two kinds: single-source still records `adr-0018-empty-field-single-<kind>-source`, and multi-source agreement records `adr-0025-empty-field-<n>-agreed-<kind>-sources`. The two have different evidence strength, and when they need to be traced back separately later, the note is the only place that keeps this distinction.

## Rationale

- What ADR-0018 guards against is "external sources changing judgments already in the ledger without anyone knowing". Filling an empty field doesn't overwrite anything, and this revision doesn't touch that risk surface.
- Agreement among multiple sources is stronger evidence than a single source, yet was harder to land than a single source; that's a problem with the shape of the criterion, not a trade-off.
- Performers were originally excluded on the grounds that "sources give Japanese names, while most canonical names in the ledger have been localized into Chinese, so automatically accepting them would turn canonical names back into aliases". In this batch, that doesn't hold: none of the 70 cut stage names had an entity with the same name in the ledger; all were newly created, so there were no canonical names to turn back. Five of the names appeared repeatedly across multiple works, which cross-checks where the cuts were made.
- The shape gate only recognizes shapes and doesn't guess at semantics. If the boundary of a stage name can't be recognized, the value goes back to manual review; no attempt is made to extract a person's name from promotional copy.

## Rejected alternatives

- **Normalizing values before comparing** (case, full-width/half-width, whitespace). That would count two values that "differ by one character" as agreeing, when the difference is exactly what a person needs to look at. Only `strip` is applied.
- **Automatically picking one by source priority when values disagree.** Priority governs attribution, not choice; the 35 disagreements are exactly the only part of review that really has something to judge.
- **Reading all batches for every category.** Cover logs, creator tags, and the like rerun the same set of objects in each batch, so older batches are stale snapshots.
- **Writing a separate fallback when the cleaning rules can't recognize a performer** (such as taking the first CJK name fragment). That would be guessing a person's name from copy, and a wrong guess would write a promotional title as an entity.

## Consequences

- 630 fill-in candidates no longer enter the queue, and the review queue keeps only rows that really have something to judge: 35 value disagreements, 22 caught by the performer shape gate, and overwrite conflicts where the field isn't empty.
- `review_decision` contains rows whose `rule` starts with `adr-0025-`; rows whose performers were cut carry `raw_value`.
- Unreviewed rows from older batches become visible again, and the `metadata_fields` queue takes in all historical batches at once.
- Relaxing the allowlist or removing any of the conditions still requires a new ADR.
