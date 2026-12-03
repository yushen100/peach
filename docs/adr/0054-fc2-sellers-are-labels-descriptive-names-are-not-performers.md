<!-- translated-from: docs/zh-CN/adr/0054-fc2-sellers-are-labels-descriptive-names-are-not-performers.md sha256:295ae34a623f -->

# ADR-0054: FC2 sellers are recorded as labels, and descriptive names don't create actress entities

**English** · [简体中文](../zh-CN/adr/0054-fc2-sellers-are-labels-descriptive-names-are-not-performers.md)

- Status: Accepted
- Date: 2026-09-24
- Related: ADR-0018, ADR-0029, ADR-0038, ADR-0052

## Context

Automatic landing under ADR-0018 (a single community source fills empty fields) and ADR-0029 (local NFO files fill empty fields) created two kinds of entities that shouldn't
exist.

- **Sellers became labels.** amane's FC2 crawler fills the seller name into studio, and when the NFO it writes lands through the local NFO rule,
  the seller is wrongly created as a label entity.
  Peach's own FC2 parser has long pinned the label to `FC2-PPV` and put the seller in `label` (`sources/fc2.py`),
  but that convention only held in that one parser, and every other entry point did its own thing.
- **Descriptive names became actresses.** Amateur entries on fc2cmadb and javdb often fill the performer column with descriptions taken from the title:
  `145cm色白お嬢様` (145 cm fair-skinned young lady), `人気焼肉店の看板娘` (the face of a popular yakiniku restaurant), `美女6名` (6 beauties). Copying them verbatim produces an actress entity that will never find an avatar
  and will never match records anywhere else.

## Decision

**1. The label for FC2 codes is always `FC2-PPV`.** Other names a source gives are treated as the seller and recorded in the candidate's `label` instead;
`label` is only evidence, not a source-of-truth field. Normalization happens in the layer that parses candidates (`_fc2_seller_as_label`),
which both the review page and automatic landing go through, and the landing entry point adds one more safeguard. Local NFO files, the amane bridge, javdb, and any
sources added later all go through this same place. The platform's own spellings such as `FC2` and `FC2 PPV` are still folded into `FC2-PPV`, but don't count as sellers.

**2. Descriptive names aren't stage names.** `metadata_alias_resolve.is_descriptive` recognizes these forms:

- height and head counts (`169㎝`, `6名`);
- exclamation marks;
- words for appearance and identity (`スレンダー`, `女子`, `看板娘`, `先生`, `ギャル`, `OL`…);
- promotional phrases (`の様な`, `働く`, `人気`…).

For these forms, `stage_name` returns None: the whole performer candidate first goes through planning-name resolution (ADR-0038), which uses the amateur
wiki snapshots to exchange it for the official stage name; if that fails, it goes to manual review, and no entity is created. Manual approval isn't bound by this gate.
`OL` is case-sensitive, so that it doesn't collide with
`Ssol` or `Cola酱`.

**3. The backlog is reworked under the new criteria.** `scripts/repair_fc2_sellers_and_descriptive_names.py` only lists
the plan by default, and writes only with `--apply --backup`:

- change the label of FC2 videos to `FC2-PPV`, moving the relationships over;
- delete seller label entities that no longer have any videos;
- delete descriptive-name actresses only when all their relationships were written by automatic landing, together with their `演员:` tags;
- withdraw the corresponding automatic approval decisions, so these videos are queued for manual review again under the new criteria;
- move avatar files into `avatars-superseded/` rather than deleting them.

## Consequences

- Newly scanned FC2 videos no longer sprout seller labels or descriptive-name actresses.
- The performers of those videos reappear in the review queue, and those with snapshots are automatically exchanged for official stage names.
- The vocabulary is an enumeration, so some descriptive names will slip through; those missed will still be created as entities, and the fix is to add the terms per this ADR and rerun the backlog script.
