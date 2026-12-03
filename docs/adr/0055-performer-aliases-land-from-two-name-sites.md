<!-- translated-from: docs/zh-CN/adr/0055-performer-aliases-land-from-two-name-sites.md sha256:620422b74da8 -->

# ADR-0055: Actress stage names land deterministically from the name columns of two sites, without candidates

**English** · [简体中文](../zh-CN/adr/0055-performer-aliases-land-from-two-name-sites.md)

- Status: Accepted
- Date: 2026-09-24
- Revised by: [ADR-0061](0061-fc2cmadb-cast-lists-name-the-woman-behind-a-nickname.md) (the first item under "Consequences", "fc2cmadb's `alias_name` isn't used": fc2cmadb's actress column becomes the third site for filling aliases)
- Revised by: [ADR-0063](0063-alias-followups-enter-av-neme-by-page-name-and-retry-unfetched.md) (point 2, "the av_neme entry point", and the second paragraph's "16 backlog slots")
- Revised by: [ADR-0064](0064-name-columns-listing-two-entities-merge-them.md) (point 6, "spellings taken by another entity are only recorded in review artifacts", and the first item under "Consequences": merge automatically when a name column lists two entities as the same person)
- Revised by: [ADR-0072](0072-short-given-names-stay-out-and-alias-stock-starts-without-avatars.md) (the backlog order in point 1, and the spellings not accepted in point 5)
- Basis: ADR-0052 (entity-level results land when the evidence is sufficient), ADR-0053 (follow-up dispatch and backlog dispatch)

## Context

It's common for the same actress to have changed stage names or to go by different names on different channels. Entity 9220, "神山ももか", had not a single alias
in the ledger, while the profile table on minnano-av 699633 lists the names she used on FC2, 着エロ (gravure), and 天然むすめ (10musume), and her current name
`雲母そら`, and av_neme's person page for "雲母そら" lists the same set. Finding avatars, searching videos, and judging merges by name chain all went by
a single name, so images in the gallery stored under the other names never came up.

This kind of evidence has a definite criterion and doesn't need a person to look at each item, so per ADR-0052 it lands directly.

## Decision

**1. The `performer-alias` follow-up (filling actress aliases).** It's declared when a processing task settles, together with avatar and label filling: one per newly registered
actress, ahead of the backlog; the backlog is filled in descending order of video count. Of a round's `MAX_FOLLOWUPS` (64), the backlog reserves at most 16 for
alias filling (`STOCK_SHARE`), and the rest go first to avatar filling, then to label filling. Each one queries two sites and takes about ten seconds,
going through the serial lane that writes the ledger; giving it more would push the label items far back. When it finishes, it records a fingerprint (her name chain and minnano-av
id), and if that hasn't changed, it isn't dispatched again.

**2. Entry points.** minnano-av first uses the `entity_external_ref` id already in the ledger; only without one does it search by the name chain, and the results are trusted only when the rows
that exactly match this spelling point to a single id (one person's several aliases each take a row, deduplicated by id). av_neme is searched on-site by
name, reading the first three results whose page names look like person pages; it counts only when exactly one lists her, and two or more are judged ambiguous and it stops.

**3. Two-way check.** One of her names in the ledger (the canonical name or an existing alias, itself an acceptable spelling) must appear in that page's
main name or alias column.

**4. Only name columns are read.** minnano-av reads the 「別名」 (alias) row in the profile table `act-profile`; av_neme reads 「名前(女優名)」 (name (actress name)), 「旧名義&別名」 (former names & aliases), and 「名前(別名)」 (name (alias))
in the first section of the person page, 「プロフィール」 (profile), and the page name must equal the main name. Readings and
bracketed notes such as `(FC2)` and `【旧名】` are stripped; amateur names in the video sections aren't read.

**5. Spellings not accepted.** Pure kana of three characters or fewer (`そら`, `みく`) would match other people; romanized spellings; spellings containing `?`, `▲`, or
`不明`; one-off names with honorifics such as `ちゃん` and `さん` (`metadata_alias_resolve.is_planning_alias`);
descriptive names like `145cm色白お嬢様` (`is_descriptive`, ADR-0054). These spellings aren't used for searching either.

**6. Four cases are not written**, the same convention as `scripts/apply_alias_candidates.py`: already present; taken by another actress entity
(that's a question of whether the two should be merged, recorded in review artifacts); the umbrella name has changed; no such person.

**7. Attribution and reverting.** `entity_alias` has no batch column, so `source` stores the batch number directly,
`auto:performer-alias@<task row id>`, the same shape as `avdb-actor-mapping@<rev>`, with confidence 1.0.
`scripts/revert_auto_landing.py --source auto:performer-alias` reverts everything from this source,
and adding `--batch auto:performer-alias@<id>` reverts only one batch. The fingerprint doesn't count aliases this follow-up wrote itself, so after reverting, her
name chain returns to what it was before the write, and backlog dispatch won't land the same thing again; to rerun after fixing the criterion, delete
the corresponding marker under `generated/provider-cache/followup-attempts/`. Each round's verdicts are written item by item to
`generated/performer-alias-landing.csv`.

**8. Access constraints.** Both sites go through the page cache and per-site intervals (3 seconds for minnano-av, 2 seconds for seesaawiki.jp, shared within the process),
and one follow-up makes at most 8 requests per site. On a 429, 403, or bot check, it's recorded in `scraping_access`'s cooldown, and neither this round nor
later follow-ups ask that site again during the cooldown, with the conclusion written as "not obtained". Verification pages aren't cached.

## Consequences

- fc2cmadb's actress column is connected as the third site by ADR-0061, taking only the site's main name; the `alias_name` list is still not taken.
- Spellings taken by another entity are only recorded, not written. These rows in the review artifact are the source of merge candidates and are still handled through the merge process.
- Second-round search: when one site registers a new spelling and the other site had no hit in the first round, search that site once more with the new spelling.
