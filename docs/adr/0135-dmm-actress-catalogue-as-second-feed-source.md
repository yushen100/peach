<!-- translated-from: docs/zh-CN/adr/0135-dmm-actress-catalogue-as-second-feed-source.md sha256:a793b8855fc1 -->

# ADR-0135: JAV subscriptions add DMM's per-actress catalog as a second discovery source

**English** · [简体中文](../zh-CN/adr/0135-dmm-actress-catalogue-as-second-feed-source.md)

- Status: Accepted
- Date: 2026-11-04
- Revises: [ADR-0047](0047-feed-subscriptions-enter-from-the-performer-page.md) (relaxes decision 2, "the only kind of subscription source is the JavDB actor page": adds DMM's catalog by actress ID)
- Relations: "Discover codes only" and "two-layer deduplication" from [ADR-0042](0042-feeds-discover-codes-not-files.md) don't change, and its "Unresolved: multi-source evidence for the same code" is still not done. Pulling and cooldown follow point 8 of ADR-0042, and the DMM API is the same as in [ADR-0059](0059-dmm-graphql-backs-up-r18dev-on-the-censored-chain.md).

## Context

JAV subscriptions only fetched the JavDB actor page. That page is subject to a quota per egress IP, and when it's rate-limited or requires sign-in, the whole round comes up empty; a page only lists 40 videos, and a retired person's main page is all compilations, so the "單體作品" (solo works) page has to be pulled to make up for it. Whether a new release is out, and when, depended on a single site.

DMM's GraphQL (`api.video.dmm.co.jp/graphql`, already used by the scraping chain) can list all of an actress's distributed products by actress ID. OpenAver 9c35d043 uses `filter.actressIds` of `legacySearchPPV` to list the catalog (only the behavior was borrowed; no code was taken). Tested on 2026-11-04 with Peach's own `SourceTransport`:

| Actress (DMM ID) | Count reported by the API | Pre-orders on the first page (100 videos) |
| --- | --- | --- |
| 森日向子 (1061586) | 962 | 8 |
| 篠田ゆう (1008785) | 2066 | 4 |
| 楓カレン (1049284) | 257 | 2 |
| 涼森れむ (1051912) | 11 | 0 (Prestige exclusive; her main videos aren't on FANZA) |

- Sorted by release date descending, with pre-orders whose `releaseStatus` is `PRE_ORDER` first, and `deliveryStartAt` as the scheduled date.
- The list type `PPVContentSearchContent` has no `makerContentId`, and asking for it returns 422 `GRAPHQL_VALIDATION_FAILED`. The official code has to be fetched with one more batched `ppvContent` query by cid using aliases, which asks for a whole page of 100 videos at once.
- Codes derived from the cid aren't reliable: the multi-part `h_1454mcsr64002` is derived as `MCSR-64002` (officially `MCSR-640-02`), and the leading digits of `13dsvr01234` are taken as a release catalog, deriving another label's `DSVR-1234`. In a sample of 300 items, the official code was never missing.
- The head of the catalog is mostly compilations with dozens of people: 175 of the first 200 for 森日向子 and 130 of 199 for 楓カレン, which by the existing compilation criterion (up to 8 performers) are large compilations that are collapsed by default.

Actresses' DMM IDs are already in the ledger: during scraping, the performer IDs from DMM details and r18.dev (a mirror of the DMM catalog, with the same ID system) are written into `entity_external_ref` with provider `dmm` and `r18dev` respectively. A read-only check of the ledger on 2026-11-04: 530 actresses have IDs, including all 9 currently subscribed.

## Decision

**1. Add a new subscription type `dmm-actress`, attached per person, alongside the JavDB actor page.** The address is the actress catalog page `https://video.dmm.co.jp/av/list/?actress=<number>`, used only as the deduplication key and as a link for people to open; pulling queries GraphQL by the ID in the address and doesn't GET this address. The type label is "JAV subscription · DMM", sent by the server.

**2. IDs only come from DMM evidence already scraped into the ledger, and no requests are sent for people without an ID.** It reads pure-numeric IDs from `entity_external_ref` with provider `dmm` or `r18dev` and `external_kind='performer'`; a person with several IDs gets one subscription per ID (DMM opens a new ID for a changed stage name: 坂道みる `1047128` and miru `1069632`). No new tables or columns are created, and IDs aren't guessed from names.

**3. Subscriptions are still turned on and off per person.** When the switch on the person page is on, the JavDB actor page and the DMM catalog are subscribed together, and turning it off stops both; the switch appears if either one exists. IDs are often written by scraping only after the switch is turned on, so before each pull, people already subscribed get any DMM catalog sources not yet registered. Addresses already registered aren't touched: a single source the user stopped on the settings page isn't turned back on.

**4. Codes only accept the official `makerContentId`, passed through `catalog_rules.release_code_from_product`.** This lands in the same spelling as the JavDB path (`MXDLP-0343` → `MXDLP-343`), so the unique constraint on `feed_discovery.code` merges the same video reported by both sources into one shell, while the two `feed_item` rows each stay under their own source. Unrecognized ones (multi-part) are still recorded as items without creating a shell; when the API doesn't answer with an official code, the cid isn't used to derive one.

**5. Paging is bounded.** A page has 100 videos, and the next page is fetched only when a whole page is entirely unseen, with at most 200 videos in the first round (`feeds.MAX_ENTRIES`). Once stable, each round is one list query plus one official code query, instead of paging through a catalog of over a thousand videos every six hours.

**6. Collapsed compilations recognized from the cast list are only recorded as items, without creating shells.** The catalog carries cast and label, and `feeds.poll` judges by `compilation_kind`; when it's the kind collapsed in settings, shell creation is skipped, and shells that are created get cast and label written first. Otherwise the 20 slots of `MAX_NEW_PER_POLL` and the metadata fetching quota in each round would all go to compilations that aren't shown, and her own new videos couldn't get in.

**7. Requests, rate limiting, and failure classification follow the scraping chain.** It goes through the same `SourceTransport` plus host rate limiting, wrapped in `SiteSource.holding`: verification pages, bans, region restrictions, and rate limiting put the whole DMM site into cooldown; any failure is written by reason into that row's `last_error`, and the next time is still written. The staggering and cooldown postponement of [ADR-0134](0134-feed-and-follow-checks-stagger-by-source.md) still apply, except that postponement is per source: when JavDB is cooling down in a round, only the JavDB actor page entries are postponed and the DMM catalog is still pulled, and vice versa. An empty catalog is a normal result (this person has no distributed videos on DMM) and isn't treated as a failure. Results only produce code shells; metadata fetching and landing rules don't change (ADR-0052).

## Rejected alternatives

**Derive codes from the cid to save the second request.** When the derivation is wrong, it doesn't fail to recognize; it produces a different code that looks normal (`MCSR-64002`, `DSVR-1234`), which would create fake shells and dispatch wasted scraping.

**Page through the whole catalog every round.** New releases only appear at the front; paging through 2066 videos takes 42 requests, and all it buys is confirming that old videos are still there.

**Create shells for compilations too, and hide them with a read-time switch.** The read-time criterion needs the cast list, which only exists after metadata is fetched, and by then the slots and quota have already been spent; the DMM catalog gives the cast in the list itself, so there's no reason to create first and hide later.

**Store DMM IDs in a separate column or table.** The ledger already has them, and the source can be withdrawn as a batch by `metadata_json.source`; storing another copy would mean keeping two places in sync.

## Consequences

- In the subscription source table, one person may have three or four rows (the JavDB real-name page, an old stage name page, and one or two DMM IDs), distinguished by the "page name" column.
- When the compilation switch is turned on later, compilations already recorded as items on the DMM path don't get shells created retroactively; the JavDB path still creates them as before.
- Later changes to the compilation criterion only affect items listed after that.
- A DMM ID wrongly attached to an entity subscribes to someone else's catalog. On 2026-11-04, 14 actresses in the ledger had more than one ID attached, mostly from name changes that opened new IDs; 森彩美 has two IDs, 早瀬すみれ (`1107861`) and 森あやみ (`1089485`), and whether they're the same person is unverified. That's an entity binding problem and isn't fixed here.
- Whether the actress catalog page address `video.dmm.co.jp/av/list/?actress=` opens directly in a browser was not verified; it's only a display link, and pulling doesn't depend on it.
