<!-- translated-from: docs/zh-CN/adr/0013-folder-names-are-candidate-evidence.md sha256:31c67413e015 -->

# ADR-0013: Directory names are only candidate evidence for creators

**English** · [简体中文](../zh-CN/adr/0013-folder-names-are-candidate-evidence.md)

- Status: Accepted
- Date: 2026-08-15

## Context

The old importer wrote directory components directly into `asset.creator`, and the canonical entity migration then projected them into creator relationships with `source='legacy:asset'` and `confidence=0.8`. In practice, the directories include carefully organized creator directories, collection directories, publishing-site directories, and titles chosen to attract traffic. For example, "足交仙人" is a collection name, while the file watermarks and file names both point to `suzuq`; and `B:\MVP\捅主任\TokyoDolls` can't be attributed to 捅主任 just because of the parent directory.

## Decision

- The new scanner doesn't automatically establish creator truth from directories.
- Directory components only generate candidates; persistent attribution needs at least one of: a watermark, a code, release metadata, a public link, or user confirmation.
- User confirmation and file-level evidence use their own `source`, confidence, and evidence summary, and aren't overwritten into the vague `legacy:asset`.
- Batch corrections only handle path subtrees with clear boundaries; the remaining historical relationships are exported item by item to CSV for review, not rewritten wholesale by directory.
- The compatibility field `asset.creator` must be re-projected from the canonical relationships and must not diverge from `asset_entity`.

## Rejected alternatives

- Treating every `创作者\名字` directory or every directory with the same name as inherently reliable.
- Clearing all videos of a creator with the same name because one error was found.
- Using face recognition instead of evidence from watermarks, codes, and release sources.

## Consequences

The old data needs one fairly large review queue, but it won't keep growing. Automation is a little slower than writing directly from directories; in exchange, the identity decision process is explainable, reversible, and doesn't spread collection names into creator-level tags.
