<!-- translated-from: docs/zh-CN/adr/0145-amateur-chain-asks-the-name-wikis-for-the-cast.md sha256:693c952cfed7 -->

# ADR-0145: The amateur chain asks two name wikis when the cast is missing

**English** · [简体中文](../zh-CN/adr/0145-amateur-chain-asks-the-name-wikis-for-the-cast.md)

- Status: Accepted
- Date: 2026-11-05
- Relations: Extends the field priority exception table of [ADR-0038](0038-field-priority-chain-settles-dissent.md), and keeps "the cast field follows sources organized by the person in the video" from [ADR-0061](0061-fc2cmadb-cast-lists-name-the-woman-behind-a-nickname.md); for the Seesaa page-fetching layer, see "Seesaa Wiki video evidence" in `docs/SOURCING.md`

## Context

The amateur chain used to be mgstage → avbase → javbus → javdb → r18dev. MGStage is the release page for amateur codes, but its cast field is either empty or holds the name used in the video: the local ledger has `アミ` for `348NTR-076` and `七○舞` for `857OMG-048`, and r18.dev writes `早見さん` and `Mana(23)`. The three general indexes after it mostly copy the same data. What the user wants is the stage name of the actress behind it.

The 素人系総合 Wiki (amateur general wiki) and av_neme on Seesaa are directories that map amateur videos to stage names. `sources/seesaa.py` could already parse them, but they were only called by name through `scrape_codes --profile seesaa` or `--sources`, so routine metadata processing never asked them.

On 2026-11-05, 29 amateur codes from different makers were asked of the three wikis separately (each video asked once per wiki without sharing the maker table, the worst case):

| Wiki | Gave a cast | Compared with casts confirmed in the ledger | Average time per video |
| --- | --- | --- | --- |
| 素人系総合 Wiki | 13 | Matched; the mismatches were where the ledger had the name used in the video and the wiki gave the stage name | About 14 seconds |
| av_neme | 16 | Same as above | About 13 seconds |
| av_name | 12 | The only entry that contradicted the ledger came from it | About 12 seconds |

Across the three sites, 20 videos got a cast from at least one site.

## Decision

**1. After MGStage, the amateur chain asks the 素人系総合 Wiki, then av_neme.** The chain becomes mgstage → sougouwiki → av_neme → avbase → javbus → javdb → r18dev (`metadata_routes.WIKI_STAGE`). av_name doesn't join the chain: its maker pages only list the latest roughly 1100 items, and the only wrong entry also came from it; it can still be called by name through `scrape_codes --sources`.

**2. Asked only when the cast is missing.** When the row is missing a cast and the chain has a wiki, it doesn't stop even if MGStage has filled all scalar fields (`settles(..., wants_cast=True)`), and goes on to ask the wikis; once one wiki gives a cast, the other isn't asked. If neither gives one (the video isn't there, or the connection fails), it stops once MGStage's fields are enough, without falling through to the general indexes for this; javdb's process-wide shared 3-second queue is exactly what this saves. Rows that already have a cast don't ask the wikis.

**3. In the cast field, the two wikis rank ahead of the official tier.** `FIELD_SOURCE_PRIORITY["performers"]` adds sougouwiki and av_neme after fc2cmadb and fc2ppvdb. Only amateur codes reach them, so moving them up doesn't affect other types; title, maker, and date still follow MGStage. A form of address from which no stage name can be extracted (`早見さん`) doesn't count as evidence when another source gives a stage name, following the same handling as ADR-0079 for FC2 (`_without_descriptive_performers`, recorded as `descriptive_dropped` in the note); when no other source gives a stage name, it still goes to a person.

**4. Pages are fetched with the official chain's transport.** `LibraryMetadataProvider.wiki` uses the same `HostLimitedTransport` as metadata processing (Peach proxy settings, a process-wide per-host interval of 2 seconds), the page cache lives in the data root at `sources/library-metadata/seesaa-pages`, and the next video from the same maker reads the maker table straight from the cache. Each site has a cap of 2000 requests, and before each page fetch, the video's action budget (90 seconds) is checked. Not found (including `incomplete_search`, where the site search was exhausted without a hit) is recorded as "none" and not asked again for 7 days; a failed connection is recorded as a source failure and retried in the next round.

## Rationale

- The cast is the field amateur videos lack most and the hardest to get from the publisher. Directory-type sources answer exactly "who is in this video", the same role fc2cmadb plays for FC2.
- Placed before the general indexes: the wikis don't share javdb's 3-second queue, and a hit saves the three sources after them; placed after, every amateur video missing a cast would first have to queue for javdb.
- Asking only when the cast is missing leaves existing items with a cast unaffected, and verification doesn't use the wikis to challenge values a person has confirmed.

## Time cost and measurements

For one wiki, a video takes one search page, at most 8 result pages, and at most 4 maker pages, about 26 seconds in the worst case at a 2-second interval. Maker pages are large, and av_neme series pages can reach 3 MB, so transfer time counts too.

On 2026-11-05, `scrape_codes` was run with the connected chain on the same 29 amateur codes (this entry point ignores the ledger and asks every video as if its cast were missing, so this is an upper bound):

| Source | Codes asked | Gave a cast | Average time per video |
| --- | --- | --- | --- |
| mgstage | 29 | 2 | 11.2 seconds |
| 素人系総合 Wiki | 29 | 15 | 8.7 seconds |
| av_neme | 14 (those the previous site didn't give) | 4 | 12.5 seconds |
| General indexes (avbase, javbus, javdb) | 9 | — | — |

- The two wikis together gave casts for 19 videos, adding about 15 seconds per video on average; the general indexes went from being asked for every video to 9. The whole batch took 16 minutes, about 33 seconds per video, within the 90-second action budget.
- On a temporary copy of the ledger copy, the casts and old decisions for this batch were removed, and then this batch of candidates was settled: all 27 cast rows landed automatically. 17 videos had the same person as the ledger's original value (identical text, or resolved to the same entity through an alias); 5 changed from the name used in the video to the stage name (`アミ`→`稲森あみ`, `七○舞`→`七嶋舞`, `れいら`→`久遠れいら`, and so on); 2 had no cast before and got one.
- From the second video of the same maker on, the maker table is already in the cache, leaving only the search page and result pages.

Routine metadata processing only pays this time for amateur videos missing a cast: in the ledger copy, only 5 of 166 amateur codes were missing a cast. Videos with a cast, censored, FC2, and uncensored are all unchanged.

## Rejected alternatives

- **Putting all three wikis in the chain.** av_name has the least coverage, its maker pages are truncated, and it gave the only wrong value.
- **Putting them at the end of the chain, asked only when no general index gives a cast.** The general indexes mostly give the name used in the video too, so "gave one" doesn't mean "gave the right one"; and every video would first have to queue for javdb.
- **Using local snapshots to replace names used in the video with stage names, per point 6 of ADR-0038.** That path only resolves forms that look like production names (a single name such as `まいな` doesn't count), and it reads the `scrape_codes` snapshot directory; letting the wikis rank ahead in the cast field is simpler.

## Consequences

- When an amateur video is missing a cast, the "current source" in metadata processing shows the two wikis; traffic planning counts them as going through the Peach proxy (they aren't in the site table of the scraping settings). Direct connections to seesaawiki from home broadband in mainland China always get 403 and only work through a proxy, so no separate direct connection is set up for them.
- Fetching a few hundred pages in a row from the same exit IP is judged as hitting the wall (in the sample, sougouwiki stopped responding at the 25th video); that site goes offline for the rest of the task, and missing casts are filled in the next round. Routine processing only has a few amateur videos missing casts per round and doesn't hit this line; importing over a hundred amateur videos at once fills them in over several rounds.
- MGStage forms of address overridden by the wikis are still written to `review_decision.note` and aren't registered as aliases.
- Existing items landed with the name used in the video before this change aren't changed automatically; to switch them to stage names, still produce candidates with `scrape_codes --profile seesaa` and review them manually.
