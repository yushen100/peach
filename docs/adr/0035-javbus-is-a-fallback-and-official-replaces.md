<!-- translated-from: docs/zh-CN/adr/0035-javbus-is-a-fallback-and-official-replaces.md sha256:0172d3e8f702 -->

# ADR-0035: javbus is only a fallback source; an official source speaking alone replaces the current value

**English** · [简体中文](../zh-CN/adr/0035-javbus-is-a-fallback-and-official-replaces.md)

- Status: Accepted
- Date: 2026-09-16
- Revises: [ADR-0033](0033-online-sources-only-fill-empty-fields.md) ("online sources only fill empty fields": when only official sources remain, they replace the current ledger value directly)

## Context

The rule ADR-0033 set was "online sources only fill empty fields": no automatic write touches a value the ledger already has. On 2026-09-16, while checking items one by one on the review page,
the user gave two judgments:

- "I found that a lot of javbus data is inaccurate; only use it as a fallback";
- "When there's a single source and it's official, accept the replacement directly".

Samples in the queue confirmed the first. The `259LUXU-891` row showed the current value 2017-11-26 and the challenger 2026-07-29;
opening the source showed that javbus had fetched it by `259LUXU-1891`, which is a different video (ラグジュTV 1879). The ledger's current value came from
the official mgstage page (`sources/metadata/javinizer-go/259LUXU-891/mgstage.json`, fetched on 2026-09-01,
ラグジュTV 853, 2017-11-26), and it was correct all along.

A read-only trial calculation on the queue's 148 rows at the time: 18 candidates reported codes that didn't match the code on their row (r18dev 11, dmm 3,
javbus 2, libredmm 2), and 14 rows had only such candidates; 19 rows had only javbus left; and in 68 rows the current value was non-empty
while all candidates came from official sources. Under the old rule, those 68 rows could only be clicked through by hand one at a time.

## Decision

**1. When a candidate's reported code doesn't match the code on its row, the whole candidate stays out of the queue.** The criterion is the existing
`peach.metadata.identifies_code`; the landing side has long refused on it (`_apply_metadata_candidate`),
but the review queue side didn't block until now. Rows whose candidates are all removed no longer appear in the queue; rows whose `candidates_json` was already empty
still show, since that means "the source gave nothing", not "the source gave the wrong thing".

**2. javbus is a fallback source (`metadata_policy.FALLBACK_SOURCES`).** When another source is available for the same field,
its value doesn't count as evidence. This step comes after the code-date criterion (point 3 of ADR-0034's decision): for `092415_001`, only javbus reports the release
date correctly, so the date is first settled by the date in the code, and only then is it decided who steps aside.

**3. When only official sources remain after the removal, automatic writes can replace a non-empty current value.** "Only official sources remain" means every source taking part in this field
satisfies `SOURCE_SPECS[...].official` (including official_mirror). Community sources still only fill empty fields.
The rule name records `adr-0035-official-replaces-single-source` or `adr-0035-official-replaces-N-agreed-sources`.

## Rationale

- Candidates with mismatched codes can't be written even if clicked: the block has long been on the landing side, and leaving them in the queue only makes a person confirm again
  that "this can't be clicked". Measured, such candidates made up twelve percent of the queue at the time.
- javbus's wrong values aren't random noise; they come from one mechanism, "when the search finds nothing, return the first near match": `AR-101`
  gives `STAR-101`, and `259LUXU-891` gives `259LUXU-1891`. When other sources are present, it adds no extra information.
- An official page is the publisher's own statement of the facts about the video. With the code already verified and the source level official, holding it
  on the manual side amounts to asking the user to confirm on behalf of a trust model that was settled long ago.

## Rejected alternatives

- **Disable javbus as a whole source.** For videos such as 1Pondo and HEYZO, it's the only source that can be queried on this computer (javdb and javlibrary are blocked by
  Cloudflare and 403), so disabling it would leave those codes without a single field filled.
- **Put javbus last in the field source order table.** The order table decides ranking, not abstention; a last-ranked source that is the only one present
  is still "the only source" and still goes into review-free writing.
- **Require a person to click even when an official source replaces the current value.** Those 68 rows are exactly the kind the user judged on the spot as "no need to ask again". Fields the user
  has changed belong to `user:manual`, and `write_owned_fields` already doesn't let automatic writes overwrite them; that protection is unaffected.

## Consequences

- The queue loses a batch of rows that can't be clicked, and a batch of false disagreements between javbus and other sources.
- For the first time, automatic writes change values the ledger already has. Only official sources can change them, and cells attributed to `user:` / `review:`
  still refuse; to trace them, pull records with the `adr-0035-` prefix from `review_decision.note`.
- Videos listed only by javbus are unaffected; it remains the only evidence for those codes.
- Replacements swap entity associations too: in the label, series, and performer cells, old associations imported from r18, javbus, and `legacy:asset`
  are deleted just like `javinizer:*`, while ones attached by hand stay. `ACC-006`'s r18 entry collided with a 2009 video with the same code,
  and after the field was replaced with DMM's value, that video's series and performers still showed on the page.
