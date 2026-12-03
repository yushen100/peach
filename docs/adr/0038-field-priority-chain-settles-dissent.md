<!-- translated-from: docs/zh-CN/adr/0038-field-priority-chain-settles-dissent.md sha256:6a93e4c17195 -->

# ADR-0038: Disagreements settle automatically by a field priority chain; review only keeps identity questions

**English** · [简体中文](../zh-CN/adr/0038-field-priority-chain-settles-dissent.md)

- Status: Accepted
- Date: 2026-09-22

## Context

Since ADR-0018, the criterion for automatic landing has always been "no disagreement": if a field has any second value, the whole row goes to manual review.
ADR-0025, 0034, and 0035 each only punched one hole in that line (multiple sources agree, only javdb remains, only official sources remain), and what's left between the holes
is the same kind of row: both sources gave a value, neither is wrong, and neither is more worth asking the user about.

On 2026-09-22 the user's judgment was: "Peach should also aim for as little review as possible; nobody likes reviewing, and only things that are really wrong or can't be judged
need review."

Studio versus reseller conventions, a fallback source challenging the current value, planning names, unlisted tags, and identity conflicts need to be told apart. They can't all be handled as "a second value appeared, so hand it to a person".

The approach of the reference product amane matches this shape: `content_routes` sets the site order, `field_priority` holds sparse
exceptions, `field_blacklist` overrides everything, and scalar fields short-circuit along the chain to take the first valid value.

## Decision

**1. Each field takes its value by a source priority chain, and the highest-ranked source on the chain wins.**

The tiers of the chain, from high to low:

1. `local_nfo` (an NFO already on this computer), which is the result of a previous review or something the user wrote;
2. official sources (`SOURCE_SPECS[...].official`, including official_mirror);
3. `PREFERRED_COMMUNITY_SOURCE` (javdb);
4. other community sources;
5. `FALLBACK_SOURCES` (javbus).

Within a tier, sources are ordered by the existing `FIELD_SOURCE_ORDER`. Ties within a tier for `release_date` are first settled by the code date per point 3 of ADR-0034's
decision; other fields take the first non-empty value on the chain. Overruled values, together with their sources, are written to `overruled` in `review_decision.note`,
and the rule name records `adr-0038-chain-<winning source>`.

**When a single source gives two different values, nothing is settled.** That isn't a question of ordering between sources, and the chain can't answer it.

**2. Per-field preferred sources and blacklists are allowed**, namely amane's `field_priority` and `field_blacklist`:
`metadata_policy.FIELD_SOURCE_PRIORITY` moves a source to the head of that field's chain, `FIELD_SOURCE_BLACKLIST` silences a source
on that field, and the blacklist overrides priority. Both tables are sparse exceptions, live in the same layer as the existing metadata policy, and take effect through
`resolve_policy(profile=...)`. With no exceptions, both tables are empty.

**3. When a fallback source challenges a value the ledger already has, the whole row stays out of the queue.** When the current value is non-empty and all candidate sources are in `FALLBACK_SOURCES`,
there's nothing to judge in the row: ADR-0035 already ruled that its values don't count as evidence, and keeping the row only makes a person confirm again
that "this can't be clicked".

**4. Only `local_nfo` and official sources can still change values the ledger already has.** ADR-0033's "community sources only fill empty fields"
boundary is unchanged; the chain decides which value to take, not whether it can overwrite.

**5. Tags land partially.** Recognized tags are written straight to the ledger, and terms none of the three tables recognize are recorded in `note.pending_genres`.
The row still appears on the review page, with only those few terms left to judge; once the terms are listed (in the static table or `genre_decision`), the row
disappears on its own.

**6. A performer's planning name is first exchanged for the main stage name using local evidence.** By code, read the locally saved snapshots of the Seesaa 素人系総合 Wiki
and AV女優名鑑 (AV Actress Directory), then check `entity_alias` in the ledger. If exactly one main stage name comes out, it lands, the rule name records
`adr-0038-planning-alias-resolved-<evidence source>`, and the planning name is registered as an alias of that entity (the `source` of `entity_alias`
is `javinizer:planning-alias`), so the user can still find the name printed on the cover by searching. No sites are added
and no requests are sent; if it can't be resolved, it still goes to manual review.

**7. Only three kinds of items are left for manual review**: rows where a candidate's reported code doesn't match the file's code and the row has only such candidates (point 1 of ADR-0035's decision),
planning names none of the three paths can resolve, and the few terms the vocabulary doesn't recognize yet. Fields the user has changed by hand (attributed to `user:` / `review:`)
are never touched under any circumstances; this protection from ADR-0034 is unaffected.

## Rationale

- Differences between studio and reseller data are settled by the established source priority, so they don't need repeated item-by-item review.
- The tiers should rest on the nature of the sources, not on a list of site names. `local_nfo` is a conclusion a person has already written, official sources are facts the publisher
  wrote itself, javdb is the one community source that's been cross-checked, and javbus is the one that returns a near match when it finds nothing. These
  four sentences are the chain.
- Planning names can be cross-checked against saved source snapshots and aliases.
- A candidate row is the unit of landing; review should focus on the terms in it that haven't been judged yet.

## Rejected alternatives

- **Add an interface to `/scraping` for configuring field priorities and blacklists.** The two tables stay in the policy layer; an interface will be considered when there's a real configuration need.
- **Let the chain also govern overwriting, so a winning community source can change values the ledger already has.** That would break ADR-0033's ownership protection.
- **Guess the person's name from keywords in the promotional text for planning names.** ADR-0025 rejected this, and it isn't reopened here.
- **When one source gives two values, take the first by order of appearance.** That passes off the CSV's row order as a judgment.

## Consequences

- ADR-0034's rule name `adr-0034-empty-field-javdb-preferred` is no longer produced; the same kind of row now records
  `adr-0038-chain-javdb`, and tracing historical decisions requires pulling both prefixes.
- ADR-0035 decision 3's "only official sources remaining can replace the current value" is extended to include `local_nfo`.
- The external signature of `metadata_auto_apply_candidate` is unchanged, and the review page's **Approve** button and background tasks still go through the same
  implementation, so the chain and the manual queue don't judge separately.
