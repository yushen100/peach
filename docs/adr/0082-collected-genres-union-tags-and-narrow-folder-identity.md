<!-- translated-from: docs/zh-CN/adr/0082-collected-genres-union-tags-and-narrow-folder-identity.md sha256:97bd2b6772bf -->

# ADR-0082: After new terms are collected, tags fill by union; human-approved tags are only added, never removed; directory names narrowly back up code recognition

**English** · [简体中文](../zh-CN/adr/0082-collected-genres-union-tags-and-narrow-folder-identity.md)

- Status: Accepted
- Date: 2026-09-27
- Revises: [ADR-0018](0018-narrow-auto-apply-for-empty-scraped-fields.md) (condition 3 gains a narrow directory name fallback when the file name has no readable code)
- Revises: [ADR-0079](0079-stale-decisions-rejudge-and-fc2-descriptive-names-auto-reject.md) (in decision 2, tags approved by a person are only added, never removed, and rows with `pending_genres` get tags filled in by union once the terms are collected)
- Related: ADR-0018, ADR-0038, ADR-0052, ADR-0079

## Context

After a round of clearing the review page on 2026-09-27, three kinds of rows remained that, under ADR-0052's "land automatically when evidence is sufficient", shouldn't have needed a person:

- **The new term was collected, but the tag didn't reach the ledger.** ADR-0038 lets tags land partially, and terms none of the three tables recognize are recorded in
  `note.pending_genres`. Once the term was collected, the review page hid the row by `genres_still_pending`, but automatic landing
  never re-judged rows with `pending_genres`, so the collected tag only disappeared from the page. Re-landing the whole set didn't work either: once tags had landed
  once, the current value was no longer empty, and unofficial sources like javbus can't change a non-empty current value (ADR-0033).
- **Tags a person approved went stale, with fewer candidates than the ledger.** The set of tags a source gives may shrink or stop using a source term; re-judging must not delete tags a person approved.
- **No code can be read from the file name.** The file name may contain only the numeric part of the code, while the immediate parent directory has the full code; but broad directory name parsing may mistake a forum compilation for a video identity.

## Decision

**1. After a new term is collected, fill in the collected tags by union.** When an automatically landed approval (note has `auto_applied`) carries
`pending_genres`, and some of those terms now have a destination but haven't been filled in yet, the candidate that was landed (identified by `candidate_key` or
`refreshed_candidate_key`, with genres folded by current decisions) is used to insert only the tags these terms were collected as; other tags
deleted by hand after landing don't come back. The attribution is `auto:metadata-tags@<time>`. The note's `pending_genres` stays as it is, terms filled in
are recorded in `collected_genres`, and tags filled in accumulate in `added_tags`; when a term is collected as non-content, only `collected_genres` is recorded.

**2. Tags approved by a person are only added to, never removed, when re-judged.** This revises the table in decision 2 of ADR-0079:

| Re-judgment result (renamed by the current term table) | Original decision | Action |
| --- | --- | --- |
| All candidates are in the ledger | Approved by a person | Truth isn't written; only `refreshed_candidate_key` is appended |
| Candidates have tags the ledger doesn't | Approved by a person | Only those are inserted, and none of the tags a person approved are deleted; `refreshed_candidate_key` and `added_tags` are appended |

If the ledger has no tags at all, or the landing gate doesn't pass (the asset was deleted, the source code doesn't match), it still goes to a person. Other fields don't change.

**3. When no code can be read from the file name, the immediate parent directory is a narrow fallback.** A group counts as having a recognizable code only when all of the following hold:

1. No file name in the group satisfies `_filename_carries_code`, and no file name yields any code through `release_code_from_filename`
   — if a different code is readable, it still goes to a person as before;
2. The code has an explicit shape (`is_jav_code`);
3. The immediate parent directory name contains the full code verbatim (case-insensitive), and the directory name isn't run through code parsing;
4. The file name of the same file contains the longest numeric segment of the code on its own, at least three digits; when tied, the last segment is taken.

The withdrawal rule is the same as decision 4 of ADR-0079: `revert_auto_landing.py --source auto:metadata-tags` deletes the tags filled in by union
and removes `refreshed_candidate_key`, `added_tags`, and `collected_genres` from the note,
and the next round starts over by the criteria at that time.

## Rationale

- Collecting a term is a judgment the user made; if the collected tag doesn't reach the ledger, that judgment only changed the page.
- ADR-0079 let supersets through on the grounds that "none of the tags a person judged are lost, and the new ones only fill gaps"; once nothing is deleted, the same reasoning holds
  for "the candidates are missing a few". A source not giving a tag this time doesn't show that the person judged wrongly at the time.
- The directory name fallback only accepts evidence where both kinds hold: the directory has the full code, and the file name has a sufficiently long numeric segment of the code.
  Two digits (the `17` of `WX-17`) leave too much room for coincidence; by not running the parser on directory names, cobbled-together codes can't get in.

## Rejected alternatives

- **Re-land the whole set after collection.** Unofficial sources can't replace a non-empty current value, so this path doesn't work for them; for the ones where it works,
  it would rewrite the whole tag set by source, bringing back tags the user deleted by hand.
- **Parse directory names with the file name rules too.** Compilation names like `[mtfdz.club]WX17.3` would be parsed into a plausible-looking code.
- **Extend automatic rejection of descriptive names to all codes.** This conflicts with decision 3 of ADR-0079 and with ADR-0025: the real names in amateur project codes
  can often be found elsewhere, so handing them to a person still makes sense. The scope isn't changed this time, and those rows are reviewed one by one as conflicts.

## Consequences

- When a source can't overwrite a non-empty current value, or identity within a group hasn't been confirmed, it still goes to a person for review.
- After the tags filled in by union are withdrawn, the new-term row doesn't return to the review page, and the next round fills it in again by the collection results at that time; to make it stop, first change
  the genre's collection decision, then withdraw.
