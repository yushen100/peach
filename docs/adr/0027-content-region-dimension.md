<!-- translated-from: docs/zh-CN/adr/0027-content-region-dimension.md sha256:722c043609de -->

# ADR-0027: Content region is its own dimension, and JAV is a projection of it

**English** · [简体中文](../zh-CN/adr/0027-content-region-dimension.md)

- Status: Accepted
- Date: 2026-09-13

## Context

No column in the ledger can say where a video comes from. "Is it JAV" is derived by `catalog_rules.is_jav_asset` and its SQL-side twin `JAV_ASSET_PREDICATE`, with two criteria: the code looks like one, and there's release evidence (`studio`, `release_date`, or one of the performer/studio/series entities attached).

The code shape is how Japanese labels write it. Korean MIB's `CA-103`, Chinese Madou's `MDX-0123`, and Japan's `MEYD-911` are indistinguishable in shape, and they all satisfy the release evidence criteria too. Worse, that evidence was often written by scraping itself.

The prefix list in `is_korean_mib_code` could recognize MIB long ago, but it was only wired into the scraping entry point; cover fetching, poster cropping, metadata policy, cataloging, and automatic approval all read it, except the classification logic. The problem isn't that the list is too short; a dimension is missing: there has never been a place to store "which release system does this batch of videos belong to".

Creator content may have no code to infer from, so its region has to come from the creator's identity.

## Decision

**1. Region is the source-of-truth field `region` on `asset`, with values `jp`/`kr`/`cn`/`west`/`other`; an empty string means undecided.**

It describes the release system, not the shooting location or the actresses' nationality: JAV includes Western actresses and Western videos include Asian performers, and judging by person would split the same label's videos across two regions.

The set of values is written in `src/peach/regions.py`, not as a SQL `CHECK`: if Hong Kong and Taiwan need to be split out of China later, changing one Python constant is enough, without another ledger migration just to add a value. It isn't broken down to the country level, because once split, every rule would have to answer "which country does an American label's video shot in Czechia belong to", and that question means nothing to the user.

Undecided and `other` are recorded separately. If only "what it is" could be recorded, the number "how many videos still have no region" could never be computed.

**2. `entity.region` carries the label and creator layer.**

Works by the same creator can reuse the region on the entity instead of being decided one by one.

**3. The effective region takes the first value present across three layers: `asset.region` → entity projection → code inference.**

The expression is written in one place, `web_catalog.effective_region_sql()`; the region shown on pages, the set a filter selects, and whether the JAV page includes a video all read the same column it computes. Inference results aren't written to the ledger, so they have to be computed on every query, which means there can only be one algorithm. In the entity layer, `studio` takes priority over `creator`: when a video has both attached, the release system is decided by the label, while a creator reposting it might be from another country.

**4. `is_jav_asset` and `JAV_ASSET_PREDICATE` are just projections of region: if the region has been decided and isn't Japan, it's never JAV.**

Undecided keeps the original logic. The vast majority of rows in this column are still empty, and treating "not decided" as "not Japan" would empty the whole JAV page.

**5. Inference only covers what can be inferred, and Japan isn't part of it.**

Korean MIB prefixes, Chinese label prefixes, and the "label.release date" shape of Western videos each have a list or shape to go by. Writing "everything left counts as Japan" as a rule would mean every Chinese label not on the list automatically turns back into JAV, which is exactly the problem being fixed here.

**6. The user's decisions go through `field_owners`, owned by `user:manual`.**

The entry point is the batch operation `region` (`/api/batch`), which decides a selected batch of videos at once. Region is a source-of-truth field, and the user's write has to hold against every later round of scraping and inference; the ownership column is its only proof. Wrong values are rejected outright rather than treated as undecided: `normalize_region` falling back to an empty string for unrecognized spellings is meant for query parameters, and if the batch path followed it, a single typo would become a silent clearing.

## Consequences

- MIB and Chinese label videos leave the JAV page immediately, without first backfilling the ledger: the inference layer doesn't land in the ledger and takes effect at query time.
- Existing rows of `asset.region` and `entity.region` are all left empty. Inference results are candidates; writing a guessed region directly into a source-of-truth field would mean a batch script making a judgment the user hasn't made yet, and a wrong guess in this column doesn't raise an error; the video just can never be found again.
- The region facet includes an undecided bucket, which is the to-do count for this manual work.
- The code prefix lists can't keep up with new labels, and that's accepted: what can't be inferred goes to manual review; inferring wrongly is what would be fatal. The lists live only in `regions.py` and `catalog_rules.KOREAN_MIB_PREFIXES`; the latter consists of actress name abbreviations that grow with the sources, and the two are maintained separately.
