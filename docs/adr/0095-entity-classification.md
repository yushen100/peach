<!-- translated-from: docs/zh-CN/adr/0095-entity-classification.md sha256:1af7aa7c5302 -->

# ADR-0095: Identity, occupation, and video roles are recorded separately

**English** · [简体中文](../zh-CN/adr/0095-entity-classification.md)

- Status: Accepted
- Date: 2026-10-06
- Last reviewed: 2026-10-06
- Revised by: [ADR-0099](0099-account-work-portraits.md) (video avatar criterion "`work_portrait_predicate`": individual bloggers get faces cropped automatically when two videos corroborate each other)

`performer` means a person who appears in videos, `creator` means a publishing account, and `studio` means a distributing organization. A relation to a video doesn't directly assert occupation, nationality, or gender. Japanese AV and Western adult releases are distribution markets that can coexist, not mutually exclusive personal identities.

Identity facts use separate multi-valued source assertions: identity type, occupation, distribution market, and account role. Each record keeps the source URL, evidence, confidence, verification time, and status. Status follows decision 1 of ADR-0052: observed belongs only to code criteria, namely `source:` facts a scraper parses from a source page, sellers parsed from FC2 video page snapshots, and the video lists that the creator identity follow-up determines by fetching reference sites directly by page name (ADR-0098). Directory inference, search hits, and research lists written by a person or agent reading pages are all candidates; only user review makes something approved. `write_claim` refuses observed writes from any other source, and the trusted scope on the query side (`trusted_sql`) matches it.

Browse categories are a display projection generated at query time: the **Performers** page shows **Actresses**, **Amateur**, and **Western**, and the same person may match several categories. **Actresses** reuses bound performer ids from `entry_links.JAV_DIRECTORIES` or trusted Japanese AV market assertions. **Western** uses trusted market assertions or the video's release region. **Amateur** needs a trusted `amateur_performer` assertion, or at least one valid appearance where all valid appearances are amateur releases (FC2-PPV codes, or amateur tags from non-model sources such as scraping, file names, or the user; vision model tags don't count). In both cases the person must not match **Actresses**, a trusted `adult_performer` assertion, or **Western**. **Amateur** describes the type of video; it doesn't assert occupational history and isn't written as an assertion. A MinnanoAV production id, a Stash local id, or a plain Babepedia listing or candidate doesn't prove a JAV identity on its own. Publishing accounts are divided into **Influencers**, **Sellers**, and **Animators**; the last two need trusted seller and animator assertions respectively. Pending verification is a source status, not a browse category. Category counts are computed from searches and valid videos, each category is counted independently, and the filter bar hides empty categories.

Cross-role identities use revocable same_person or operates_account relations. Identical names can't create an association automatically, and can't merge entities automatically; existing ids, aliases, video relations, and behavior history are kept. When the user merges entities, source assertions move with the entity, and a conflict from the same source refuses the merge.

FC2 seller names still follow the candidate label rule of ADR-0054; seller is recorded only with verifiable account evidence. Platform and compilation directories can't be ingested as individual creators. Index filtering runs before pagination and uses the same criteria as the profile page. On the profile page, categories carry a person icon and sit to the left of the video count, agency, and aliases; the profile API only sends the category projection, and complete source assertions stay in the source tables and review artifacts.

Reuse the occupation and same-identity semantics of [Schema.org Person](https://schema.org/Person) and the video role semantics of [Role](https://schema.org/Role); implement with SQLite source tables, without introducing new parsing dependencies. Real repairs use a frozen plan, a SQLite backup, and per-relation withdrawal receipts.
