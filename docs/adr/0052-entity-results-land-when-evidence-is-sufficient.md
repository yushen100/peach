<!-- translated-from: docs/zh-CN/adr/0052-entity-results-land-when-evidence-is-sufficient.md sha256:38a5d691f4c5 -->

# ADR-0052: Entity-level results land when the evidence is sufficient

**English** · [简体中文](../zh-CN/adr/0052-entity-results-land-when-evidence-is-sufficient.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0040](0040-tasks-declare-followups-at-the-end.md) (point 7, "the first batch of follow-ups has only one kind, filling avatars, and uses only existing criteria")
- Revised by: [ADR-0122](0122-seed-performer-names-and-gallery-preparation.md) (the preconditions for automatically changing canonical names)
- Relations: revises the "AI results only produce candidates" rule in AGENTS.md

## Context

The field level has long had a review-free path: values on which sources agree for an empty field land directly (ADR-0018, ADR-0025). The entity level had none.
For avatars, label official sites, label logos, label ownership, aliases, and renames, the criteria for each kind had actually all been written, living in one
command-line script after another: first run collection to produce a review CSV, have a person look it over, then run the install with `--apply --backup`. This process
just about works on the maintainer's own machine, but for other users it means that after scanning the library, label pages are a sea of initial letters, and filling them in requires learning the order of
more than a dozen scripts.

The user's own words: "Other real users of Peach shouldn't have to go through this much trouble. What we want is completely seamless landing; why
verify the same thing so many times?"

After checking each kind, the answer is: much of the "review" wasn't judging anything. The criteria had already reached a conclusion in code, and the person's pass
only confirmed that the code really judged it that way, so the same conclusion was verified twice. Only two kinds really need a person: cases where the criterion itself says "can't tell apart"
(`weak`, multiple candidates, source conflicts), and writes that can't be taken back once made (merges, canonical name changes).

The packaged EXE doesn't include `scripts/`, so for ordinary users, criteria still living in scripts effectively don't exist.

## Inventory

| Kind | Deterministic evidence (lands automatically) | Needs a person (goes to review) | After this ADR |
| --- | --- | --- | --- |
| Actress avatars | The gallery has exactly one hit across the entire name chain and it passes `acceptable_avatar`; otherwise the widest face on a solo video cover | Multiple gallery hits | Already filled automatically with scraping (ADR-0040) |
| Label official sites | `studio_sites.site_verdict` judges `ok`: the page names the label itself and is an adult site, or the domain is derived from the label name and is an adult site, or it's in `CONFIRMED_SITES` | `weak` (unrelated companies with the same name can't be told apart), distribution platforms | Filled automatically with scraping |
| Label logos | `studio_icons` judges `ok` / `padded-wordmark` (a wordmark padded out); the portrait gate is in effect and checked again before writing to disk, and only larger images replace existing ones | Still a wordmark, only small icons, generic platform icons, portraits | Filled automatically with scraping |
| Label ownership | An official directory or the official site stating "under such-and-such" | Two sources disagree | The criterion can be settled; connecting it comes later |
| Aliases | The three cases in `link_performer_name_variants` (same video with the same number of performers, differing by only one name, only one side resolves to an entity) | The spelling is taken by another entity, the umbrella name has changed | The criterion can be settled; connecting it comes later |
| Merges / canonical name changes | Spelling variants equal character for character, a code prefix with a unique hit | Hits two or more companies | Still requires authorization: `merge_entity` can't be undone |

## Decision

**1. When the criterion reaches its conclusion in code and the same input always gives the same output, the result is written straight to the ledger, without producing a candidate.** This replaces the blanket rule that "AI and
scraping results can only be candidates, and become `approved` only after the user reviews them". LLM output, score thresholds,
and anything that requires looking at an image to judge still only become candidates.

**2. Every automatic write can be reverted as a batch by source.** Each write records three things: the attribution string `source` (`auto:<follow-up name>`),
the verdict `verdict` (the criterion's name is the confidence: `ok`, and `padded-wordmark`, meaning a padded wordmark), and the batch `batch` (`<source>@<task row id>`).
Links record them in `entity_link.metadata_json`, and logos in an adjacent `.provenance.json`.
`scripts/revert_auto_landing.py --source … [--batch …]` reverts by these, defaulting to dry-run, and `--apply`
requires `--backup`. Writes that can't be taken back once made (merges, canonical name changes) aren't part of automatic landing, even when the criterion is definite.

**3. Only fill empty fields; never overwrite a person's judgment.** If a label already has any logo on disk, it's skipped entirely; if it already has an official site or catalog link,
no other official site is sought, and the image is fetched from that link; logos are only replaced by larger ones; anything a person installed or picked is never touched. So reverting is deleting: what was written automatically is all there is in that cell.

**4. Nothing lands when a gate itself fails.** When the portrait gate can't load its model, not a single logo is installed, and the summary states why; when an official site can't be reached,
it's recorded as `未取得` (not obtained). Better to leave it empty than to write without the gate.

**5. Only conflicting items go to the review page.** `weak`, multiple candidates, and source conflicts are still written to review artifacts to wait for a person. After the automatic path has run,
those should be the only things left on the review page.

**6. Hooked onto the processing task, so ordinary users don't run scripts.** All entity-level automatic landing is built as ADR-0040 follow-ups:
`process_library` declares them by entity id watermark at settlement, those that write the ledger go through the serial lane, and handlers are idempotent. The criteria move from `scripts/`
into `src/peach/` (`studio_sites`, `studio_icons`), shared by the command line and follow-ups, and the scripts are left with only argument parsing
and reading and writing review files.

**7. Revise point 7 of ADR-0040.** Labels no longer just get their gaps recorded: a newly registered label with no image on disk is dispatched a
`studio-mark` follow-up, which first fills the official site by the criterion in point 1 (when there's no official site link), then fetches the logo from the official site.
The `entity-avatar` follow-up only handles actresses.

## Consequences

- After scanning and scraping turn up a new label, its official site and logo are filled in the same round of follow-ups; the activity page has one line per label stating what was installed or
  why nothing was (`官网待人确认` (official site awaiting confirmation), `仍是字标` (still a wordmark), `人像闸未生效…` (portrait gate not in effect…)).
- If a criterion was wrong for a batch, reverting is one command, not a search item by item.
- The candidate rules in `AGENTS.md` and `peach-ledger-write` change to this ADR's convention.
- Avatars keep using `avatar_picker`'s sidecar, which records the origin and `policy_version` but no batch number; switching back to an old image goes through the image picker
  modal (the candidate cache keeps the full history). Batches will be added when avatars need to be reverted as a batch.

## Open questions

The criteria for label ownership and aliases are settled; when they're connected to follow-ups, each will add a revert path per point 2. Merges and canonical name changes first need
the ability to "snapshot before merging and restore exactly", before automation can be considered.
