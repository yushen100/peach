<!-- translated-from: docs/zh-CN/adr/0033-online-sources-only-fill-empty-fields.md sha256:3f369fdd31d2 -->

# ADR-0033: Online sources only fill fields that have no value in the ledger

**English** · [简体中文](../zh-CN/adr/0033-online-sources-only-fill-empty-fields.md)

- Status: Accepted
- Date: 2026-09-15
- Revised by: [ADR-0035](0035-javbus-is-a-fallback-and-official-replaces.md) ("online sources only fill empty fields": when only official sources remain, they replace the current ledger value directly)

## Context

Scraping may be missing only one field but still get the full record. If candidate generation doesn't check the current value, it produces candidates with the same value, candidates that differ only in language or spelling, and candidates that genuinely fill an empty field, all at once, and duplicates that need no judgment end up in the review queue.

ADR-0029 already decided the same question for local NFO files: the difference between an English machine translation and the original Japanese title is wording, not a factual disagreement.
That rule only covers fields the NFO provides; values the ledger already has fall outside it.

## Decision

**1. Online sources no longer produce candidates for fields that already have a value in the ledger.** Online sources only fill empty fields, consistent with the boundary ADR-0029
set for local NFO files.

**2. Performers and tags are judged empty by their associations in the ledger.** These two fields aren't on the `asset` table; when a row is fetched, they're read from
`asset_entity` and `asset_tag` at the same time, so existing canonical relationships aren't mistaken for empty.

**3. Candidates whose value equals the current value never enter the queue, local NFO files included.** When the values are the same, there's nothing to judge.

To replace an existing value with a source's wording, still edit it manually on the details page, or clear the field first and then scrape again.

## Rationale

- The value of review lies in a person judging disagreements in place of the machine. Same-value and wording questions only use up attention, and they bury the few dozen items that really need judging
  among thousands.
- The criterion sits at the candidate generation step rather than in a review page filter: what isn't generated isn't written to the CSV and isn't seen by the automatic landing
  path, so one place controls everything downstream.
- Where a value already in the ledger came from (an old import, a scan, a user edit) doesn't need to be distinguished here. In a single-user self-hosted library, the user knows which field
  they want to change, and clearing it and scraping again is far simpler than maintaining a "who can override whom" ranking.

## Rejected alternatives

- **Only filter candidates judged to be English.** Language detection needs its own set of thresholds, and it doesn't solve same-value candidates.
- **Only hide them on the review page.** Candidates are still written to the CSV and the automatic landing path; the problem is just hidden.
- **Decide whether to produce candidates by field ownership (only for unowned fields).** Non-empty fields without historical ownership still produce candidates, so duplicate review isn't solved.

## Consequences

- Scraping only produces candidates for empty fields.
- The behavior of asking r18 once for every video goes away with it: videos with complete performers and tags no longer trigger online requests.
- Values that were already written wrongly won't get corrections proposed by scraping anymore; the user has to clear the field or change it on the details page.
- The automatic landing and disagreement rules of ADR-0018/0025 are unchanged; only fewer candidates reach them.
