<!-- translated-from: docs/zh-CN/adr/0079-stale-decisions-rejudge-and-fc2-descriptive-names-auto-reject.md sha256:cd9d0143f751 -->

# ADR-0079: Stale decisions are re-judged by automatic landing, and FC2 descriptive names are rejected automatically

**English** · [简体中文](../zh-CN/adr/0079-stale-decisions-rejudge-and-fc2-descriptive-names-auto-reject.md)

- Status: Accepted
- Date: 2026-09-27
- Revises: [ADR-0018](0018-narrow-auto-apply-for-empty-scraped-fields.md) (how stale decisions are re-judged)
- Revised by: [ADR-0082](0082-collected-genres-union-tags-and-narrow-folder-identity.md) (in decision 2, tags approved by a person are only added, never removed, and rows with `pending_genres` get tags filled in by union once the terms are collected)
- Revised by: [ADR-0086](0086-fc2-honorific-and-bare-name-agree.md) (in decision 3, rows where `Xちゃん` appears alongside another source's `X` count as two sources agreeing)
- Related: ADR-0018, ADR-0052, ADR-0054, ADR-0072

## Context

Under ADR-0052, repeated items that already have a definite conclusion don't need to go to a person again:

- **Stale approvals.** The user approved a candidate; later the source gives a new candidate, the original `candidate_key` is no longer among
  the current candidates, and the review page puts it back as pending because it's stale. But the staleness criterion was written only in the review page (`web_review`), and the automatic
  landing side didn't recognize it: stale rows were neither re-judged nor landed, and could only wait for a person to click again.
- **FC2 descriptive names.** FC2 sellers write names like `みおちゃん` and `神スタイルの現役グラドル`
  in the performer field. ADR-0054 decided they don't become actress entities, but rows that couldn't land still went to manual review, where all a person could do was reject them one by one.

## Decision

**1. There's only one staleness criterion, in the domain layer.** `metadata_auto_apply.metadata_decision_is_stale`
distinguishes three cases by status: approved is stale when its `candidate_key` (and any appended `refreshed_candidate_key`) is no longer among the current
candidates; rejected with `auto_rejected` is stale when the current candidates include a key that wasn't there at rejection; manual
rejections by the user, skips, and free-text notes are never stale. The review page and `auto_apply_metadata` call the same function.

**2. Stale approvals are re-judged by the following rules, without rewriting the person's trail.**

| Re-judgment result | Original decision | Action |
| --- | --- | --- |
| Same as the current ledger value (tags compared as sets, performers and label/series by entity identity) | Any | Truth isn't written; status, updated_at, and the original note items stay as they are, and only `refreshed_candidate_key` is appended |
| Would change the value | Landed automatically (note has `auto_applied`) | Lands again as usual, overwriting that decision |
| tags are a strict superset of the current ledger value | Approved by a person | Only the new tags are inserted, attributed to `auto:metadata-tags@<time>`; note appends `refreshed_candidate_key` and `added_tags` |
| Others that would change the value | Approved by a person | Not landed; left on the review page for a person |

Rows whose note has `pending_genres` are still skipped.

**3. For performers of an FC2 code, when no stage name can be trimmed out of any candidate and no project name can be resolved either, `rejected` is written
automatically.** The note records `auto_rejected: true`, `rule: adr-0079-fc2-descriptive-performer`,
`candidate_keys`, and `rejected_values`; no entity is created and no source-of-truth field is written. When some candidates can't be trimmed, those are removed,
the rest are judged as usual, and the removed ones are recorded in `descriptive_dropped` in the landing note. These cases still go to manual review: a candidate that mixes a real name
with a descriptive name; a candidate left with only a two-character short name after removal (which, per ADR-0072, would match others); and rows a person approved. Non-FC2 codes
aren't covered by this point.

**4. Both kinds of automatic decision can be withdrawn by source in whole batches.** `revert_auto_landing.py --source
adr-0079-fc2-descriptive-performer` deletes this batch of rejections, and the rows return to the review page; `--source auto:metadata-tags`
deletes only the tag rows filled in by union and removes the two items appended to the note. Decisions have no batch id, so when `--batch` is given, none
match. Before withdrawing, change the criterion first; otherwise the next processing task will do the same thing again.

## Rationale

- With two copies of the criterion, the review page says "stale" while landing says "decided", and the row gets stuck between them; a person clicking again only
  repeats a conclusion the source has already given.
- What a person approved was that one candidate at that time. If the value hasn't changed after a source update, rewriting the note would only erase "a person confirmed this"; if the value would change,
  that's an automatic writer changing a person's judgment, which ADR-0052 doesn't allow. Tags that are only added, never removed, are the exception: none of the tags a person judged are lost,
  and the new ones only fill gaps.
- A descriptive name has no entity to create and no value to land; handing it to a person has only one answer: reject.

## Rejected alternatives

- **Always re-land stale approvals.** This would rewrite manual approvals as `auto_applied`, losing the manual trail.
- **On the ledger side, compare supersets only against tags from the same source.** This needs extra source filtering, and still can't protect tags from other sources or confirmed by a person.
- **Create entities for descriptive names too, and merge later.** ADR-0054 already rejected this: a descriptive name doesn't point to any one person, so there's nothing to judge a merge by.

## Consequences

- The processing task summary gains `auto_rejected` and `refreshed` counts; interface cards still show only the number of automatic landings.
- When two batches fill in tags on the same row one after the other, the note's `added_tags` keeps only the last one; withdrawing the earlier batch puts the row back in the queue,
  while tags added by the later batch remain in the ledger.
