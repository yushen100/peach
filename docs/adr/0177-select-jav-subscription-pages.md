<!-- translated-from: docs/zh-CN/adr/0177-select-jav-subscription-pages.md sha256:8da6a5ebcca9 -->

# ADR-0177: Select by source page in JAV subscription search results

**English** · [简体中文](../zh-CN/adr/0177-select-jav-subscription-pages.md)

- Status: Accepted
- Date: 2026-11-24
- Relations: Supplements the actress card selection of ADR-0083, and constrains the scope of DMM automatic subscription filling in ADR-0135.

## Decision

- Online results from JavDB and DMM, and pages already linked in the ledger, are selected in the same results table. Enabled rows show as checked, and paused rows can be selected again.
- DMM reuses the keyword query of the FANZA catalog, takes the IDs of performers whose names match from the product's cast table, and then deduplicates by ID. The same query uses the original name, Japanese character forms, the names of some already linked DMM pages, and the stage names listed on a JavDB card that is the only match. The two sites report query failures separately. DMM returns stage names that have matching cast records in the catalog, and the scope is affected by the catalog and the per-page limit.
- The search page passes IDs from both sources through `follow-pages`. A DMM ID must already be linked to the performer the query matched, or appear in the short-lived credential issued by this search. The server checks the ownership of each ID again, refuses mixed selections across performers, and registers and enables the selected pages in the same transaction. Searching before anything is checked doesn't change the ledger.
- Per-page subscriptions are recorded as the performer's manual selection, and scheduled fetching follows the enabled sources. The preference is stored in the entity's `user_feed_page_selection`, kept through entity merges, and needs no ledger migration.
- The switch on the person page and older clients can still subscribe per person. Subscribing per person enables all linked pages, and allows scheduled checks to add DMM IDs obtained later.
