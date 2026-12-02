<!-- translated-from: docs/zh-CN/adr/0086-fc2-honorific-and-bare-name-agree.md sha256:14e073d9cee5 -->

# ADR-0086: An FC2 performer's `Xちゃん` and another source's `X` count as two sources agreeing

**English** · [简体中文](../zh-CN/adr/0086-fc2-honorific-and-bare-name-agree.md)

- Status: Accepted
- Date: 2026-10-01
- Revises: [ADR-0079](0079-stale-decisions-rejudge-and-fc2-descriptive-names-auto-reject.md) (in decision 3, rows where `Xちゃん` appears alongside another source's `X` count as two sources agreeing)
- Related: ADR-0025, ADR-0038, ADR-0052, ADR-0072, ADR-0079

## Context

In the performer field of FC2 amateur videos, javdb often writes `みおちゃん` while fc2ppvdb and fc2cmadb write `みお`. ADR-0079 treated
the form with an honorific as a descriptive name from which no stage name can be trimmed; when only a two-character short name remained after removing it, the whole row went to a person: identifying someone by a single short name alone,
as ADR-0072 said, would match others.

## Decision

**1. For performers of an FC2 code, a candidate that meets all of the following conditions is compared as `X`:**

1. The whole candidate has only one person, written as `X` plus `ちゃん`;
2. Another source's candidate in the same row trims to a stage name that is exactly `X`;
3. A stage name can be trimmed from `X` itself (`stage_name(X) == X`);
4. `X` doesn't resolve to an entity in the ledger, or resolves to the one whose canonical name is `X` (`_names_only_itself`).

The folded candidate is compared with the other source as usual. When they agree, `agreed_sources` counts two sources, and the landing attribution is still taken by the field priority chain:
fc2cmadb and fc2ppvdb come before javdb. The folded candidate keeps only the name; the id of the javdb actor page doesn't land with it.

**2. Rule name and trail.** The `rule` in the landing note is `adr-0086-fc2-honorific-<n>-agreed-sources`,
and `honorific_agreed` records the folded source and its original spelling.

**3. Cases not covered still go to a person or are judged by ADR-0079:** rows where only one source writes `みおちゃん`; the name before the honorific is only one person in
another source's multi-person list; `X` is someone else's alias (`夏希` resolves to `夏希南`); non-FC2 codes; other honorifics such as `さん`.

## Rationale

- Two sources independently give the same name; the honorific is javdb copying the name from the seller's title, and doesn't amount to a different claim. Under
  ADR-0052, sufficient evidence should land automatically.
- ADR-0072's concern is "identifying someone by a single short name". Condition 2 requires another source to give the same name, and condition 4 keeps short names from landing under
  someone else; the remaining risk is amateurs with the same name from different sellers sharing one entity, which was already the case in the ledger before this.
- The rule name is separate, so if it goes wrong, the whole batch can be identified by it from `review_decision.note`.

## Rejected alternatives

- **Trim `ちゃん` in `stage_name`.** This function is also used for project name judgments and alias registration.
  `超バドミントン部あかりちゃん` would trim to `超バドミントン部あかり`, which the descriptive term table doesn't recognize, so it would become a stage name.
- **Relax the short single name threshold and let the javdb entry be removed as a descriptive name as before.** The landing would then record a single source,
  with javdb listed in `descriptive_dropped`, contrary to the fact that "two sources agree".

## Consequences

- `みお` from different sellers continues to share one entity. Separating them would require creating identities by seller or site id, which is outside the scope of this ADR.
