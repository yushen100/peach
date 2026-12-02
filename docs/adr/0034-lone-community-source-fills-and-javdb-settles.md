<!-- translated-from: docs/zh-CN/adr/0034-lone-community-source-fills-and-javdb-settles.md sha256:6a7f9c05737e -->

# ADR-0034: A lone community source still fills empty fields; javdb settles disagreements among community sources

**English** · [简体中文](../zh-CN/adr/0034-lone-community-source-fills-and-javdb-settles.md)

- Status: Accepted
- Date: 2026-09-16
- Revises: [ADR-0030](0030-community-sources-need-cross-checks.md) (point 1 of its metadata decision is superseded: a lone community source still fills empty fields, and javdb is used when community sources disagree)

## Context

Even when an official source has a page, it may lack the performers or series; if empty fields are refused only because there aren't enough community sources, reliable fields stay stuck in the manual queue.

The user's two decisions on 2026-09-16:

- "If there's only one, that's still better than nothing; also use values that only javdb or another single source has";
- "I checked, and javdb's data is more accurate than javbus's, so prefer it".

## Decision

**1. When only one community source remains, it still fills empty fields.** `_evidence_candidates` no longer
returns nothing just because the only source is a single community site. Landing still only fills empty cells (ADR-0033), and the other gates (the file name must yield a recognizable code, MIB only trusts the official site, fields the user has decided
aren't touched, a stage name must be extractable from the performer) are unchanged.

**2. When community sources disagree, javdb is used.** When everything present is a community source and javdb itself gives only one value, javdb's
value lands, and the rule name in `review_decision.note` records `adr-0034-empty-field-javdb-preferred`. Disagreements where an official source
or a local NFO is present still go to a person.

**3. For date-style codes, only the date in the code counts as the release date.** Studios using `MMDDYY-NNN` / `MMDDYY_NNN` number releases by release date,
so only candidates equal to the date in the code count; if anyone gives that date, it lands (rule name `adr-0034-empty-field-code-date`),
and if no one does, it goes to a person.

## Rationale

- Filling empty fields overwrites nothing. If an empty cell gets a wrong value, the cost is one correction by the user, after which the field belongs to `user:manual`
  and automatic writes never touch it again; the cost of leaving it empty is that the whole row sits in the queue waiting for a person.
- Preferring javdb is the user's conclusion after checking item by item, and the examples in the local queue bear it out: for `MAAN-545`, AVBase gives the label
  `DOC` and javdb gives `プレステージプレミアム` (Prestige Premium).
- The date in the code is the studio's own numbering rule, which is firmer than any transcribing site. In the queue, for `092415_001`, javdb gives the release date
  2016-06-16 and javbus gives 2015-09-24, and the code says the latter; javdb's date is a reseller's listing date, and without the third point
  it would land in the ledger.

## Rejected alternatives

- **Keep the gate requiring two sources to agree.** The `ABW-358` listing-date problem ADR-0030 worried about is real, but that gate leaves large numbers of videos listed only by
  javdb stuck in manual review forever; here the choice is to have a value first.
- **Take the highest-ranked source by the field source order.** The order table governs precedence among official sources, and AVBase isn't in the table at all;
  writing "among community sources, defer to javdb" into the order table would also change the attribution logic for official sources.
- **Also use javdb when it disagrees with an official source.** The user compared javdb with javbus and didn't say javdb is more accurate than official sources.

## Consequences

- For videos listed only by javdb, empty fields are filled directly; wrong values can only be fixed by hand after the user notices them.
- Wrong values like `ABW-358`'s, where "javdb gives the MGS listing date", will land, and the release date field is less accurate than when two sources corroborate each other.
- To trace values written from community sources: the `rule` in `review_decision.note` distinguishes single-source filling (`adr-0018-...-single-community-source`),
  javdb settlement (`adr-0034-empty-field-javdb-preferred`), and code dates (`adr-0034-empty-field-code-date`).
