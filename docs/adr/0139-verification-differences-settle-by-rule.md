<!-- translated-from: docs/zh-CN/adr/0139-verification-differences-settle-by-rule.md sha256:1657d97e5e38 -->

# ADR-0139: Verification differences settle by deterministic criteria; the review page keeps only what needs a person

**English** · [简体中文](../zh-CN/adr/0139-verification-differences-settle-by-rule.md)

- Status: Accepted
- Date: 2026-11-04
- Revises: [ADR-0108](0108-nfo-verification-and-reviewed-overwrites.md) ("overwriting existing values requires review": verification differences settle by deterministic criteria, and only those the criteria can't decide, plus disagreements between the NFO and the chain-head source, still go to a person)
- Relations: The normalized comparison and source-priority trade-off rejected by ADR-0025 are opened up only within the scope this ADR defines; keeps community sources only filling empty fields from [ADR-0033](0033-online-sources-only-fill-empty-fields.md), the field priority chain from [ADR-0038](0038-field-priority-chain-settles-dissent.md), and revertible automatic landing from [ADR-0052](0052-entity-results-land-when-evidence-is-sufficient.md)
- Supplement: [ADR-0141](0141-review-page-reverts-settlement-writes.md) has the review page list the writes from these two rules item by item, preview selected ones, and revert them; overwrites now use one batch ID per settlement

## Context

On 2026-11-04 the review page had 2819 pending items, 2775 of them metadata fields. After checking them one by one, the vast majority were held at the same gate:

- Assets with an NFO go through verification mode as a whole (`library_processing._read_local_metadata` returns `nfo is not None`), and video completion in upgrade repairs runs the processing task with `recheck_existing=True`. On both paths, any value from an online source that differs from the ledger's current value is marked `requires_review`. The two rounds of upgrade repairs on 10-28 and 11-04 alone brought back 2533 items.
- The review page adds these rows back from outside the other filters (`overrides`), and the processing task always skips them. In the snapshot, 2591 items were held by this gate alone, regardless of source reliability or whether the values really disagreed.

ADR-0108 records the user's requirement from 10-17: "fill-ins need no review; overwriting existing values requires review." On 11-04, in a session about filling actress profiles, the user said: "allow filling, and this logic should be general: keep manual review to as little as possible." With both decisions standing side by side, this ADR's scope is: differences that deterministic criteria can decide no longer go to a person; when the conclusion needs to write to the ledger, only writes that can be rolled back as a batch are made, and anything that can't be rolled back still goes to a person.

Verification differences fall roughly into four kinds:

| Kind | Examples | Items in the snapshot |
| --- | --- | --- |
| No new information | Tag candidates are a subset of the current value; titles differ only in full-width/half-width forms, punctuation, or masking characters, or are a segment of the current value, or become one after removing 【】 decorations; the cast is the same set of people by entity | About 710 |
| Community source objections to a non-empty current value | javdb's distribution date is a few days earlier than the release date; FC2 promotional prefixes; compilation cast lists | About 590 |
| Additions with definite evidence that can be rolled back | Tag candidates the ledger doesn't have; titles and dates that official sources agree on | About 1070 |
| Real conflicts | Three sources give entirely different casts (ACC-006); maker and label mixed up (HOISW-002); inconsistent series naming; a maker entity missing an alias (`Deep's` and `ディープス`) | About 80 |

## Decision

**1. Verification differences go through one set of criteria only.** `metadata_auto_apply.verification_outcome` decides where a verification difference row goes: keep the current value, union, overwrite, or hand to a person. The review page, processing task settlement, and upgrade repairs call the same function; the review page shows only the "hand to a person" kind, and the other three don't occupy the queue. `metadata_auto_apply_candidate` no longer accepts verification differences, so chain-head overwrites (ADR-0035, 0038) can't bypass these criteria.

**2. Keeping the current value with zero writes.** In the following cases the ledger doesn't change and no decision is written:

1. The current value is owned by a person (`user:`, `review:`);
2. For the release date of a date-style code, the current value is the date in the code (ADR-0034);
3. No candidate brings anything new compared with the current value (`_adds_nothing`). Titles are compared after folding NFKC, case, whitespace, and punctuation; masking characters on the candidate side (`●`, `○`, `＊`, which can cover several characters) match any character, but a masked current value against an unmasked candidate doesn't count; or the candidate is a segment of the current value, or becomes one after removing 【】 or ［］ decorations. The cast is a subset of the current value by entity identity, or no stage name at all can be extracted from the whole entry (production names and forms of address). Makers and series differ only in spelling and codes, or the candidate appends a reading or a parent annotation to the current value (`E-BODY（イーボディ）`, `Flower/妄想族`). Tag candidates are a subset of the current value;
4. Only community sources propose something new (ADR-0033);
5. In the chain-head tier (local NFO, official sources, sources promoted to the chain head for the field), a source other than the NFO agrees with the current value;
6. The current value was written automatically by a source earlier in the chain (ADR-0038 already made that trade-off), for example `HHH` written by `auto:makers` isn't challenged by dmm's `ロイヤル`.

The fallback source javbus doesn't challenge existing values (ADR-0038 decision 3), and r18dev's English translations of makers and series (`Amateur Pussies` for `しろうとまんまん`) neither challenge nor serve as evidence; they're removed before judging.

The normalization here is only used to decide "keep the current value", and the conclusion isn't written to the ledger. What ADR-0025 rejected was using normalization to decide that two sources "agree" and then landing the result; on this side nothing is written, so the rejected risk doesn't exist.

**3. Only two kinds of revertible writes.**

- **Tag union.** Tags recognized among the evidence candidates that the ledger doesn't have are added in chain order, and none are removed. This reuses the union write of ADR-0082, and the tag rows are owned by the batch ID `auto:metadata-tags@<time>`. The decision records `rule: adr-0139-verified-tags-union`, `added_tags`, each round's `batches`, and the identity of all candidates at the time. When new terms are added to the vocabulary later, the next round fills them in the same way. For tag decisions a person approved that have since expired, ADR-0082 only adds and never removes, and the original decision only appends `added_tags` and candidate identities.
- **Title and date overwrites where official sources agree.** When the dissenting sources in the chain-head tier agree, the current value isn't owned by a person, no earlier source in the chain wrote it, and the code identity checks out (`_auto_apply_targets`), the value is overwritten with the first chain-head source and owned by `auto:<source>`. The decision records `rule: adr-0139-official-replaces-verified`, the batch ID, and each asset's value and ownership before the overwrite (`previous`).

`scripts/revert_auto_landing.py --source <rule name> [--batch …]` reverts by decision: a union removes the tags that row added, and an overwrite writes back the old value and old ownership as they were, leaving assets that someone changed afterward untouched. Both delete the decision, and the next round rejudges with the criteria at that time, so change the criteria first, then revert. Tags added by the union share a batch prefix with ADR-0082, so `--source auto:metadata-tags` can also remove them, but the rule name in the decision remains, and the next round will add them back.

Per-file candidate rows (`asset:<number>:<field>`) used to identify the file by "ID plus path". When a scan repoints a moved file by code, the ID doesn't change (ADR-0131), but the processing task reissues the same row with the old path, so in the real ledger on 2026-11-04, 697 rows couldn't be written no matter who approved them. The landing gate (`_landing_scope`, shared by manual approval and automatic landing) now works like this: if the path doesn't match but the ID still exists with the same code, it is still the same asset; if the ID is no longer in the library or now belongs to a different code, the row keeps the current value and isn't queued.

**4. Only these still go to a person.** The local NFO and a chain-head source disagree (whichever side is the current value; checking the NFO is exactly what ADR-0108 sets out to do); an official or chain-head source objects to the cast; chain-head sources disagree with each other; official objections on makers and series; the code identity doesn't check out; for a date-style code, the official date isn't the date in the code.

Makers and series are entities in the ledger: changing the value also changes the video's associations, and a revert can't restore them exactly. In the snapshot, this kind is mostly maker and label mixed up, inconsistent series naming, or entities missing aliases, which really do need a person, so they aren't overwritten.

**5. Existing items are settled once by upgrade repairs.** `upgrade_rules.VERIFICATION_SETTLEMENT` records the rule version. After the service starts, the background scheduler for upgrade repairs runs automatic landing once over candidate rows that carry the verification mark, backing up the ledger first, and records the result as `verification-settlement-<version>` in `ledger_upgrade_repair`; when the criteria change again, the version goes up by one. Thousands of rows take a minute or two, so this isn't in the pre-startup `prepare`: that step blocks `/healthz`, and the restart script waits only 60 seconds by default. `CATALOG` isn't advanced: that would rerun all collectors and, in verification mode, bring back a new batch of differences.

## Rationale

- Of the 2591 items, only a few dozen need human judgment. The rest either need nothing written, or write something with definite evidence that can be rolled back as a batch; handing them to a person only makes the person repeat a conclusion the code has already reached (ADR-0052).
- "Overwriting existing values requires review" guards against external sources changing a judgment without anyone knowing. The zero-write kinds change nothing; overwrites only happen when the current value isn't owned by a person, official sources agree, and no earlier writer in the chain exists, and the old value stays in the decision and can be restored with one command.
- The NFO is data the user organized themselves, and verification is meant to answer exactly "does it match the publisher?", so disagreements between the NFO and chain-head sources still go to a person; per ADR-0033, community source objections to the NFO don't count.
- The criteria live in the domain layer and are shared by the review page and the processing task, so rows that don't show on the review page aren't quietly skipped and left unlanded by the processing task.

## Rejected alternatives

- **Filtering only on the review page.** The processing task would still skip these rows, and tags and dates would never land; real users would keep accumulating this backlog.
- **Also overwriting makers and series when official sources agree.** The write would change associations between videos and entities and might create new entities; real examples in the snapshot are almost all choices between label and maker or missing aliases, so overwriting would mean making identity judgments for a person.
- **Replacing the verification tags of censored videos wholesale with JavDB's, per ADR-0100.** The replaced old tags aren't within the revertible scope; the union only adds and never removes, and old broad tags can still be removed by a person on the detail page.
- **Advancing `CATALOG` so the upgrade reruns the processing task.** Every video would bring back a new batch of differences in verification mode, exactly the kind this change is meant to clear.

## Consequences

- Replaying the 2026-11-04 snapshot: of 2775 items, 1449 keep the current value, 967 are tag unions, 100 are official overwrites, and 75 go to a person; another 184 aren't verification differences (expired decisions whose candidates changed, new terms waiting to be added to the vocabulary, descriptive forms of address that can't land as fill-ins) and don't fall under this ADR.
- Running the existing-item settlement on a copy of the real ledger: 829 tag union rows and 100 official overwrite rows, and the revert plan maps back item by item; the review page's metadata queue dropped from 2784 items to 255, 75 of which are verification differences. The 137 rows the union decided on but didn't write are tags that the same candidate had landed earlier and that later disappeared (most likely removed by hand), so they aren't re-added.
- The review page's metadata queue does one extra round of verification judgment each time; assets are looked up by code in one pass, and fetch time stays in the same order of magnitude as before.
- The processing task summary gains `kept` (the number of verification difference rows that kept the current value).
- New terms in verification rows that the source doesn't recognize yet are no longer shown separately on the review page; the terms still wait to be added to the vocabulary on fill-in rows as usual, and once added, the next round's union fills them in.
