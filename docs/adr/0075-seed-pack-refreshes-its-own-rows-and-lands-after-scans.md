<!-- translated-from: docs/zh-CN/adr/0075-seed-pack-refreshes-its-own-rows-and-lands-after-scans.md sha256:e82de57adb8c -->

# ADR-0075: The seed pack imports automatically after scans settle, replaces only the rows it wrote, and hands conflicts and duplicate identities to a person

**English** · [简体中文](../zh-CN/adr/0075-seed-pack-refreshes-its-own-rows-and-lands-after-scans.md)

- Status: Accepted
- Date: 2026-09-25
- Notes: for the distribution location, see [ADR-0117](0117-public-entity-seed-distribution.md)
- Revises: [ADR-0073](0073-entity-facts-ship-as-a-seed-pack.md) (point 3, "only fill gaps", point 4, "tables covered by withdrawal", and the open question "when to trigger")
- Revised by: [ADR-0106](0106-seed-correction-history-and-explicit-withdrawals.md) (set corrections and the version criterion)
- Revised by: [ADR-0122](0122-seed-performer-names-and-gallery-preparation.md) (the scope of seed consumption)
- Revised by: [ADR-0111](0111-private-context-and-seed-exports-stay-outside-git.md) (seed distribution location)
- Relations: the follow-up form of ADR-0040; `label_maker` from ADR-0049 / 0051; the attribution and withdrawal contract of ADR-0052

## Context

ADR-0073 made public entity facts into a seed pack that ships with the repository; import only fills gaps and is command-line only. On 2026-09-25 the user asked:
"How does the seed get updated later? Will changes we make update automatically? How do things like an actress changing agencies, retiring, or labels merging get updated?"
Under v1, none of the three changes would carry over: agency membership is one row per person, so if the other machine already has a membership it isn't touched; retirement is written in the profile table's
`active_until`, so if the other machine already has a profile row, the whole row isn't touched; which studio a label belongs to isn't in the pack at all, let alone label mergers.

Something else was found the same day: `Prestige` and `PRESTIGE PREMIUM` share the spelling `プレステージプレミアム`, so the seed recognized both
and skipped the whole record, counting it as "no match". Skipping is right (point 3 of ADR-0073), but it only gave a number, so a person wouldn't know whom to look at.
The ledger actually already had `label_maker` recording that PRESTIGE PREMIUM belongs to Prestige; the problem was just that the studio had an extra label alias
attached. Judgments of the kind "are these two entities one" lead to irreversible merges and must be handed to a person.

## Decision

**1. Rows the seed itself wrote may be replaced by a newer version of the seed.** Agency membership, a label's studio, and the profile table are facts that
change over time. On import, if the local row's `source` is `auto:seed@<any version>` and the pack points somewhere different, the whole row changes to the new batch; the profile table
has one more condition: the pack's `fetched_at` must be later than the local row's. Rows whose source is `user:manual`, `review:*`, or a local follow-up's `auto:*`
are never touched. This is the existing rule of ADR-0052: automatic writers can only overwrite what they wrote themselves, and can't change a person's judgment. Aliases, ids, and links are
sets and, as before, are only added to, never removed; things the local computer has that the pack doesn't aren't touched — absence isn't a fact.

**2. Disagreements with a person's judgment are recorded in `conflicts`, neither overwritten nor silent.** When the local row wasn't written by the seed and the pack says something different,
the import report gains an entry `{entity, field, ours, source, theirs}`. The follow-up writes these to `candidate_root/seed-landing.csv`,
and the activity page summary gives only the count. The review artifact is rewritten whole each time: seed import is a full import, so last round's items are either still there or already resolved.

**3. A pack record that matches two local entities is recorded in `duplicates`, for a person to merge.** The report carries both canonical names; the pack carrying the old name as
an alias is already enough to match, and entity merges aren't done by the seed. `matches` returns a set, and `match_entity` gives an id only when there's exactly one.

**4. `label_maker` goes into the pack, sharing one piece of import logic with agency membership.** Both tables are "the primary key is on its own side, and a transfer is an overwrite"
(ADR-0049). Before import, both ends must match uniquely; a label can sit under another label (ADR-0051), and anything that would loop back to itself when following the parent chain isn't written.
`scripts/revert_auto_landing.py --source auto:seed` withdraws across six tables together.

**5. The trigger is the settlement of scans and fetches, not startup.** Point 1 of ADR-0040 only lets task results declare follow-ups; `_entity_followups`
declares a `seed-import:<version>` first, ahead of the 64 slots. It's dispatched when either of two conditions holds: this round registered new
entities of the three kinds in the pack, or this version doesn't yet have a successful task record. On a new machine with an empty library, import does nothing (point 5 of ADR-0024); after the library is scanned and entities
are created, the next settlement fills them in; so the same version runs multiple times, and `land` is idempotent.

**6. Export is still an explicit command and a data commit.** Changes to the maintainer's ledger don't automatically become seed data; it's exported manually before a release,
and the file isn't changed if the content hasn't changed. Pack updates go by version, not timestamp: when content changes, a newer version string is required. `export` refuses to write when the content differs but
the version string isn't newer than the existing file's (the same, or the default current date falling before an already released `.1`), because the idempotency key in point 5 is
the version string, and machines that imported the old content would treat a new pack with the same version as already imported.

## What isn't done

- No "one click resolves it" conflict interface. The review artifact is a CSV, the same form as the alias and profile follow-ups.
- No merging entities, changing canonical names, or deleting any rows during import.

## Consequences

- Agency changes and retirement: once the maintainer's ledger changes, is re-exported, and released, memberships and profiles filled by the seed on the other machine change accordingly; those written by a person or a local follow-up
  don't change, and the pack's new claim appears in the review artifact.
- Label mergers: not carried over. After a merge, the old name goes into the pack as an alias; when both entities match on the other machine, they're listed in the duplicate identity details for a person to decide.
- After upgrading Peach, the user doesn't need to run the command line; the activity page gains an "Import entity seed" entry, whose summary shows how many were filled, how many replaced, and how many disagree.
