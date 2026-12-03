<!-- translated-from: docs/zh-CN/adr/0073-entity-facts-ship-as-a-seed-pack.md sha256:49b3b8998f61 -->

# ADR-0073: Public entity facts ship with the repository, and import only fills gaps in existing entities

**English** · [简体中文](../zh-CN/adr/0073-entity-facts-ship-as-a-seed-pack.md)

- Status: Accepted
- Date: 2026-09-25
- Notes: for the distribution location, see [ADR-0117](0117-public-entity-seed-distribution.md)
- Revises: [ADR-0024](0024-mark-manifest-not-bundled-bytes.md) (point 4, "maintainer conclusions in the shared manifest don't automatically upgrade the local ledger's truth")
- Revised by: [ADR-0075](0075-seed-pack-refreshes-its-own-rows-and-lands-after-scans.md) (point 3, "only fill gaps", point 4, "tables covered by withdrawal", and the open question "when to trigger")
- Revised by: [ADR-0111](0111-private-context-and-seed-exports-stay-outside-git.md) (seed distribution location)
- Relations: point 5 of ADR-0024 (a newly created empty library doesn't thereby get another user's entities) still holds; the legal person / natural person boundary of ADR-0026; the attribution and withdrawal contract of ADR-0052

## Context

Canonical identities, aliases, ids, and text profiles from public sites can be checked against their sources. Reusing a reviewed fact pack can cut down on repeated requests; the maintainer accepts publishing the combination of entities included, and the distribution boundary is in ADR-0117.

On 2026-09-25 the user asked: "actress image links, the matching minnano-av json data and social media info, label logo links, and so on,
things that are fairly fixed — can't those work?" The answer has three layers: how to find them (parsers, rate limits, criteria) was already in the code; label logo bytes
already ship with the repository under ADR-0026; the middle layer, "facts that were found", lived only in the maintainer's ledger, out of reach of other users.

Point 4 of ADR-0024 says maintainer conclusions in the shared manifest don't automatically upgrade local truth; when it was written, the concern was things like image addresses and identity changes,
which go stale and need human confirmation. The fact layer is different: aliases, site ids, and official site addresses have definite sources, can be rechecked, and can be withdrawn in whole batches;
ADR-0052 already allows code to land this kind of conclusion directly. This ADR changes point 4 to: **facts that carry a source and batch, only fill gaps, and can be withdrawn in whole batches
can ship with the repository and be imported directly; image addresses and anything that requires looking at the picture to judge still don't upgrade automatically.**

## Decision

**1. What ships is text facts, grouped by entity.** A single `resources/seed/entities.json`, generated read-only from the local ledger by `scripts/seed_pack.py export`.
One record per actress, label, and agency: canonical name, aliases (with their original source strings), site ids, official site and
social media links, the columns and tags of the actress profile table, and agency membership. Not exported: `entity.metadata_json` (local snapshot paths, review items),
the profile's `raw_json` (scraping fragments), the `evidence` text of links, links marked `is_sensitive`, directory page and source reference links,
and Stash ids (row numbers in another database). Entities with only a name aren't included in the pack.

**2. Why text facts can ship with the repository and likenesses can't.** ADR-0026 draws the line between legal persons and natural persons, aimed at images:
distributing a likeness amounts to obtaining what a person looks like on the user's behalf. A stage name, debut year, agency, and the person's own public social media addresses are facts about this person's
public activity under a stage name, already publicly indexed by various sites; every record in the pack states which site it came from, so anyone reading it can check it against the source. The profile table's
birthday, measurements, blood type, and birthplace are also content from public profile pages on the sites, but they're closer to personal data; this ADR includes them because
the ledger's profile feature is exactly these columns, and including half amounts to including none. **Whether to push this pack to the public repository is for the user to decide by looking at the field names**; merging the exporter
and importer doesn't mean the data pack is published, and the data pack is a separate commit.

**3. Import only fills gaps in existing entities and doesn't create entities (point 5 of ADR-0024).** Each record in the pack is matched to a local entity in this order: canonical name verbatim, a unique hit on any spelling,
a unique hit on a site id; records that match two people or none are skipped and counted. For the one matched: actress aliases go through
`performer_alias_followup.land` (the three criteria of ADR-0055: not taken, already present, held), and label and agency aliases only check whether another entity of the same kind
is using them; an id is written only if no one has registered that id and this person has no id under that source; links are normalized by current host and then
`INSERT OR IGNORE`d; profiles are written only for people with no profile row; agency membership is written only if the local computer already has that agency and this person has no membership,
without creating agencies. A profile the local follow-up just scraped is newer than the seed, so the whole-row replacement of `write_profile` isn't used here.

**4. Attribution and withdrawal follow point 2 of ADR-0052.** The attribution string is `auto:seed`, and the batch is `auto:seed@<version>`. The `source` columns of aliases, profiles,
and agency membership store the batch id directly; ids and links record `source` and `batch` in `metadata_json`.
`scripts/revert_auto_landing.py --source auto:seed [--batch …]` withdraws across five tables together, and this ADR adds
`entity_membership` to it. Rows the seed itself wrote aren't exported again, so importing back and forth between two machines doesn't snowball.

**5. Version and determinism.** The version is given explicitly with `--version`, defaulting to the current date; the time of the run isn't used. Output is sorted by kind and normalized name
with ordered keys, so two exports of the same ledger at the same version are byte-for-byte identical, and the file isn't changed if the content hasn't changed.

**6. The import logic lives in `src/peach/seed_pack.py`; the script is only the command line.** The packaged EXE doesn't include `scripts/`
(point 6 of ADR-0052). `import` defaults to dry-run (one pass on an in-memory copy of the read-only ledger, reporting counts), and `--apply` requires `--backup`.

## What isn't included

- Avatar addresses and digests. No table takes them, and feeding them into the avatar follow-up would mean changing the path of ADR-0040; see "Open questions".
- Label and agency logos. ADR-0026 already distributes the bytes themselves, and carrying the addresses as well would be a second channel.
- Any image bytes, local paths, the contents of review CSVs, or any data from the `asset` layer.

## Open questions

- When to trigger import. v1 only has the command line; when it's hooked to first-time setup or to processing task settlement, it should take the form of an ADR-0040 follow-up,
  with the activity page stating what was filled in.
- Whether avatar source pointers (`source_url` and sha256) go into the pack depends on whether the avatar follow-up can consume them.
- Whether to narrow the profile columns in the pack (keeping only stage name, debut year, and agency) is up to the user when deciding to push the data pack.

## Consequences

- After a new machine finishes scanning its library, the people and labels in its ledger that match get aliases, ids, links, and profiles after the next import, without each machine making thousands of
  requests all over again; nothing happens for those that don't match.
- If a criterion gets a batch wrong, withdrawal is one command.
- The repository gains a JSON file, measured in MB; data pack updates are an explicit export and commit, not something that changes with every fetch.
