<!-- translated-from: docs/zh-CN/adr/0063-alias-followups-enter-av-neme-by-page-name-and-retry-unfetched.md sha256:04ccace5a5d2 -->

# ADR-0063: Alias follow-ups: entering av_neme by page name, redispatching "not obtained", and quotas for the backlog

**English** · [简体中文](../zh-CN/adr/0063-alias-followups-enter-av-neme-by-page-name-and-retry-unfetched.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0053](0053-followups-dispatch-when-a-run-settles.md) (point 3, "items tried without change aren't dispatched again": "not obtained" can be redispatched)
- Revises: [ADR-0055](0055-performer-aliases-land-from-two-name-sites.md) (point 1, "the av_neme entry point", and the second paragraph, "a backlog quota of 16")
- Revised by: [ADR-0064](0064-name-columns-listing-two-entities-merge-them.md) (the first point under "Consequences")

## Context

A "not obtained" result during a source cooldown can't be treated as a permanent conclusion; otherwise, as long as the name chain doesn't change, it would never be dispatched again.

The av_neme site was searched within the site by the ledger name, reading only the top three results. A search for `叶芽ゆきな` returns eight pages; her person page
`桜美ゆきな` (whose name column lists `叶芽ゆきな`, `夢原まみ`, and `尾上さら`) ranks sixth, and the first five are label pages and month pages such as `ガチ素人` and
`Girl's Blue`, each with dozens of videos, which match whoever you search for. The person page for `初川みなみ` doesn't make it into the twenty
results at all; everything ahead of it is other people's person pages that mention her, and month pages. Both were judged as "no person page lists her".
Yet this wiki addresses pages by page name, and a person page is named after the person, so `d/初川みなみ` gets there in one request.

## Decision

**1. av_neme is fetched directly by page name first, and search results are sorted by snippet.** For each search key, `d/<name>` is fetched first: if it's a person page
that lists her, it's used; if it's a rename page (`女優名が【旧】から【新】へ変更`), it follows one hop to the current page; only if the page doesn't exist does it search within the site.
Search results first drop pages whose names are clearly not people (months, codes, lists, labels), then are sorted into three tiers by snippet: snippets that look like a profile section
(`旧名義`, `別名`, `生年月日`, `身長`, `プロフィール`) come first, snippets that look like a video section (`名前(女優名)`)
come after, and the rest keep the site's order; still only the first `MAX_PERSON_PAGES` pages are read.

**2. The "not obtained" marker has an expiry.** `followups.Attempts.record` gains a `retry_after`, and the marker records
`retry_until`; after it expires, `settled` treats the item as never run. The alias follow-up passes `RETRY_UNFETCHED` (24 hours) for "not obtained";
other conclusions (registered, no new spellings, nothing matched) still depend only on the fingerprint. The avatar and label follow-ups don't pass it, so their behavior doesn't change.

**3. The backlog quota is half a round.** `STOCK_SHARE` is 32. One item asks two or three sites and takes about ten seconds,
going through the serial channel that writes the ledger; 32 items take five minutes, and the label follow-ups still queue behind them, just a few minutes later.

**4. The fingerprint carries the version of the entry criterion.** `ENTRY_RULE` goes into `fingerprint`, the same approach as `MATCH_RULE` for avatars:
when the entry point changes, the same name chain reaches different pages on the site, so every actress already processed is asked again through the new entry point. This ADR sets it to 2.

## Consequences

- When an alias is already held by another entity, a "held" entry is recorded in the review artifact per point 6 of ADR-0055, and merging is still decided by a person.
- Fetching directly costs one more request (one more for a rename), so within one follow-up's budget of 8 requests, a search key uses at most 5; the third key often doesn't get a turn.
- Actresses processed during a cooldown are dispatched again the next day; if the site keeps blocking for a long time, this batch costs one more request each per day and then waits another day.
- Markers without an entry version don't match the new fingerprint and are redispatched batch by batch under the backlog quota.
- `Attempts` gains an injectable clock, so tests don't have to actually wait a day.
