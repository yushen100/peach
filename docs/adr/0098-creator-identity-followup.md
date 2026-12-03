<!-- translated-from: docs/zh-CN/adr/0098-creator-identity-followup.md sha256:40a815625912 -->

# ADR-0098: After scraping, look up creator identity on Japanese reference sites by page name

**English** · [简体中文](../zh-CN/adr/0098-creator-identity-followup.md)

- Status: Accepted
- Date: 2026-10-10
- Last reviewed: 2026-10-10

Creators in file names often aren't people. `COSH こすっち` was long treated as a personal account, but it's actually a series from スコッチ (Scotch). General search doesn't index sites like sougouwiki and av_neme, and identity research only searched general engines, so it couldn't find this. The command-line pass (`scripts/research_creator_identity_wikis.py`) added these two sites, but it needs a person to run it, a person to read the results, and then `apply_entity_identity_research.py` to write them, so newly registered creators still went unchecked.

When a processing task ends, it dispatches a "look up creator identity" follow-up (`creator_identity_followup`, ADR-0040) for creators: one for each newly registered creator, and at most `STOCK_SHARE` from the backlog each round, taken before the actress avatar backlog. Targets are creators with no trusted assertion at all on the identity surface (`trusted_sql`, any source, any value) whose name isn't a structural directory or repost site; anything a person has reviewed is never looked up, so it can't be overwritten by another source.

The criteria are word for word the same as the command-line pass (`entity_identity_research.wiki_finding`): page name candidates are the canonical name, the name with the code prefix removed, and the release prefix from the file name, and both sites are fetched directly in EUC-JP. A hit requires that the same-name page isn't a person page and that its video table lists at least `LABEL_PAGE_CAST` (3) different performers. This is a page structure criterion, not proof of a unique identity. Per ADR-0052, a hit lands directly as an observed `identity=release`, with the batch number `script:creator-identity-wiki@<task row id>` as the source, and `revert_auto_landing.py --source script:creator-identity-wiki` withdraws the whole batch.

ADR-0095 narrowed observed to code criterion sources (`CODE_SOURCES`), and this prefix is added there with this decision: fetching, judging, and writing all happen in code with no person or model involved. People may edit the list produced by the command-line pass, and when it's written through `apply_entity_identity_research.py` it is still downgraded to candidate as before. To take back this level of trust, delete the prefix from `CODE_SOURCES`, then use `repair_identity_claims.py` to downgrade the backlog to candidates. Person pages, pages with too few performers, and pages that don't exist are never written; what was asked stays in that row on the activity page. A failed fetch is recorded as "not obtained" and dispatched again after 24 hours.

The follow-up doesn't change the entity type. Changing it to a label or series requires migrating video relations, which is the human review step; observed already removes it from the blogger roster and from video frame avatars (ADR-0095).

Fetching reuses `WikiSitePages` from the alias-filling follow-up: the page cache, the per-item request limit, pages a site doesn't have are remembered for 30 days, 403 and 429 put the site into source cooldown by site name, and both sites share the seesaawiki.jp host interval of one request every 2 seconds. There are no new dependencies.

Both sites mainly cover Japanese release information. Names that can't be represented in the site's encoding, names with no same-name page, or names with only a person page don't produce a release role assertion.
