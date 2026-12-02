<!-- translated-from: docs/zh-CN/adr/0018-narrow-auto-apply-for-empty-scraped-fields.md sha256:ee9ea27334c5 -->

# ADR-0018: Fill-ins for empty fields land without review under narrow conditions

**English** · [简体中文](../zh-CN/adr/0018-narrow-auto-apply-for-empty-scraped-fields.md)

- Status: Accepted
- Date: 2026-08-24
- Revised by: [ADR-0025](0025-agreed-values-land-without-review.md) (`AUTO_APPLY_FIELDS` expands from the single field `release_date` to six P0 fields; the code is authoritative for the allowlist)
- Revised by: [ADR-0079](0079-stale-decisions-rejudge-and-fc2-descriptive-names-auto-reject.md) (how stale decisions are judged again)
- Revised by: [ADR-0082](0082-collected-genres-union-tags-and-narrow-folder-identity.md) (condition 3 gains a narrow directory-name fallback for when no code can be read from the file name)

## Context

`AGENTS.md` and ADR-0005 state that scraping and AI results can only be candidates with a source and confidence, and must not directly rewrite source-of-truth fields. The purpose of this rule is to prevent external sources from changing judgments already in the ledger without anyone knowing.

Real use exposed its limits. Of the 43 entries in the metadata review queue, 10 were release dates, and all of them shared the same set of traits:

- The target field is currently empty, so there's no "changing an existing judgment";
- Each has only one candidate (r18dev, classified as `official_mirror` under the current policy), so there's no second value to choose;
- The code appears verbatim in the file name (`PPT-018-1-uncensored.mp4`, `MIDE-925-4K.mp4`, `ABW-220.mp4`).

The interface shows "Approve / Skip / Reject", but there's nothing to judge: no alternatives, no conflict, no risk of overwriting. Here, review produces no judgment, only clicks.

The only real failure mode of scraping is misidentifying the code: a wrong code means a wrong value. But the review interface can't help with exactly that: it shows the code and the date side by side, and doesn't tell you whether the code matches this file. Doubts about codes are handled separately by the `code_creators` column.

## Decision

Add a **narrow exception**; this doesn't abolish ADR-0005. Three conditions must all hold, and if any one is missing the item goes back to manual review immediately:

1. The target field is currently empty: only fill empty fields, never overwrite existing source-of-truth fields;
2. The field has only one candidate: once a second value appears there's a choice to make, and making that choice is exactly what review is for;
3. The code appears verbatim (case-insensitively) in the file name of **every** asset under that code.

The source's level isn't a condition (the user decided this on 2026-09-04). Filling an empty field doesn't overwrite anything; the only risk is "does this value belong to this video", which condition 3 handles and which has nothing to do with source credibility. The cost of making `official` a condition was that, in practice, all 76 javbus fill-in candidates were stuck in manual review; they were all filling release dates that were empty in the ledger, with nothing to judge, yet someone had to click through them one by one.

The applicable fields are controlled by the explicit allowlist `AUTO_APPLY_FIELDS`, which currently contains only `release_date`.

Each automatic landing still writes a `review_decision`, whose `note` records `auto_applied`, the criterion identifier, the candidate key, the source, and the value. The trace is what ADR-0005 really wants to protect: afterwards, it must be possible to answer "who wrote this value, and on what grounds". The criterion identifier is written as `...-single-official-source` or `...-single-community-source` according to the source's actual level; when the two kinds of fill-ins need to be traced back separately later, `note` is the only place that keeps this distinction.

**Confirmed values aren't challenged by lower-level sources.** Rows whose current value was written by an `official` source and whose only challengers are `community` sources don't enter the review queue, and the ledger keeps the official value. Rows without a landing record enter the queue as usual: when the origin of the current value is unknown, a community objection is meaningful. When the current value doesn't match the record (it was changed by some other action), the row also goes back to manual review. **Only records that captured the value count.** The note written by a manual approval only has `candidate_key` and `source`, which can't prove that the current value in the ledger was written by it; treating it as confirmed would permanently keep out of the queue the fields that `metadata_decision_is_stale` should reopen.

The criterion is implemented in `metadata_auto_apply_candidate`; the execution entry point is `metadata_auto_apply.auto_apply_metadata`, called when a processing task wraps up (the call site is `library_processing._apply_finished_candidates`). It goes through the normal write transaction and is therefore subject to the same read-only-side gate.

## Rationale

- Condition 1 limits the risk surface to "making something out of nothing", ruling out the scenario this rule was originally meant to prevent.
- Condition 2 ensures that no choice is made by the machine in place of a person.
- Condition 3 is this shortcut's only identity guarantee, and it is evidence that can be verified on the local computer, stronger than what the review interface can actually provide.
- The source's level is instead handled by "confirmed values aren't challenged by lower-level sources": that rule governs overwriting, which is where source credibility really matters; filling an empty field has nothing to overwrite.

## Rejected alternatives

- **Allowing automatic landing for all fields.** The divergence between sources and the ledger for actresses and tags is real: r18dev gives Japanese names, while most canonical names in the ledger have been localized into Chinese, so automatically accepting them would turn canonical names back into aliases. These two kinds must stay manual.
- **Landing just because "the source is official", ignoring evidence from the code.** That would silently amplify code misidentification into wrong source-of-truth fields.
- **Landing in passing when the review page is read.** Read endpoints must not have write side effects, and the read-only side would also report errors because of it.
- **Keeping things exactly as they are.** Making a person click through entries that have nothing to judge drowns out the entries that really need attention; `_needs_review` made the same trade-off for covers and babepedia long ago.

## Consequences

- Candidates that meet all three conditions no longer enter the queue: in practice, 76 javbus fill-ins of release dates landed automatically as a result.
- The 20 conflicts where the current value was written by official and only community sources object also don't enter the queue, and the ledger keeps the official value.
- `review_decision` contains rows with `status='approved'` and `note.auto_applied=true`; audits can use these to tell automatic landings apart from manual approvals, and `note.rule` further separates the official and community kinds.
- Relaxing any of the conditions requires a new ADR; the allowlist must not be quietly expanded in the implementation.
