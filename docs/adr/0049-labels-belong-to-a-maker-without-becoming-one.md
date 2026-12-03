<!-- translated-from: docs/zh-CN/adr/0049-labels-belong-to-a-maker-without-becoming-one.md sha256:e882a5567ded -->

# ADR-0049: A label belongs to a studio but isn't treated as one

**English** · [简体中文](../zh-CN/adr/0049-labels-belong-to-a-maker-without-becoming-one.md)

- Status: Accepted
- Date: 2026-09-23
- Revised by: [ADR-0051](0051-labels-can-sit-under-a-label.md) ("only one level": a label can sit under another label; the other points are unchanged)

## Context

Labels in the ledger have only one level, `kind='studio'`. Labels under the same parent company are recorded in three ways in the ledger:

- each as an independent label, with no link between them (`BAZOOKA` and `K M Produce`);
- merged into the parent company through an alias (`PRESTIGE PREMIUM` under `Prestige`);
- "label/parent company" written as a single name (`ABC/妄想族`).

As a result, viewing all of a parent company's videos isn't possible. The merge script also swallows a label as another spelling of the parent company, and merging is irreversible.

The user's request on 2026-09-23 was "add a label level shown in the details, but don't treat it as a studio".

## Decision

Add a table `label_maker(label_id, maker_id, source, confidence, checked_at)`, with migration `0035`.

- **A label is still a label**: videos stay attached to the label itself, with no renaming, no merging, and no rewriting of the label field on videos. The table records only one more thing: which studio the label belongs to.
- **Only one level**: a label can't sit under another label, and a studio itself can't be another company's label. The install script refuses both cases.
- **The primary key is on the label side**: a label has only one current studio. When a label changes hands, the existing row is overwritten rather than a new row added; the approach is the same as `entity_membership`.
- **A studio can have no videos**: all of `妄想族`'s videos are attached to its labels, and it is itself a `studio` entity with no videos, created by the install script with `--create-makers`.
- **Relationships follow merges**: `merge_entity` migrates them in both directions. When a label merges into its own studio, that row would point to itself, so it's deleted.
- **On pages it's only links**:
  - in video details, a "Studio" group appears next to the label group;
  - on a label's profile page, the ownership cell links to the studio;
  - on a studio's profile page, a separate "Labels" row lists its labels.

  Video counts are computed separately; the studio page doesn't include the labels' videos.

The data comes from each parent company's official directory: KMP's `km-produce.com/label`, Prestige's `prestige-av.com`, and 妄想族's `mousouzoku-av.com`. The review CSV's columns are `label,maker,evidence`, installed by `scripts/install_label_makers.py`. The script defaults to dry-run, and `--apply` must be given together with `--backup`.

## Out of scope

- Filtering videos aggregated by studio. When needed, write a separate query that combines the labels, without changing the ownership itself.
- Splitting out labels already merged into the parent company as aliases (such as `PRESTIGE PREMIUM`). Splitting requires judging ownership video by video, which is a separate task.
