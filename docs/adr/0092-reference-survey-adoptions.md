<!-- translated-from: docs/zh-CN/adr/0092-reference-survey-adoptions.md sha256:fd0684ddf889 -->

# ADR-0092: Adoptions and rejections from the 2026-10-01 reference project survey

**English** · [简体中文](../zh-CN/adr/0092-reference-survey-adoptions.md)

- Status: Accepted
- Date: 2026-10-02
- Related: ADR-0018, ADR-0025, ADR-0065, ADR-0087, ADR-0088, ADR-0089, ADR-0090

## Context

On 2026-10-01, a survey round covered the latest versions of 16 projects, including SakuraMedia, OpenAver, JavBoss, Javdex, javm, mdcz, Javinizer-Go, AMMDS, NeoAVDC,
javranking, and Cuelume, with shallow clones of the latest code outside the repository at `attic/tools/20261001-参考项目/`.
Every practice the survey turned up needs a destination: already done, added to the to-do list, folded into an existing item, recorded as a source candidate, or not done.
Those not done must keep a reason, so the next survey round that runs into the same practice checks here first.

## Decision

"To-do N" in the tables below refers to the number in "Not yet implemented" on the [public roadmap](https://github.com/orgs/peach-mitao/projects/7).

### Landed

| Practice | Source project | Where it landed |
| --- | --- | --- |
| When minnano-av's HTTP client is blocked, fetch the page with the local browser instead | OpenAver | Commit `32ef0f83`, the browser channel of ADR-0065 |
| Keep personal records when a file vanishes, and reattach them when a new version is imported | SakuraMedia | ADR-0087 |
| Leave a redirect (tombstone) on entity merge | SakuraMedia | ADR-0088 |
| 115 / PikPak offline download | JavBoss | ADR-0089 |
| A "Wanted" list, reconciled by code on import | SakuraMedia, OpenAver | ADR-0090 |
| Privacy mode | Javdex | The SFW mode on the settings page covers blurring of images and videos and stops hover previews; `settings-panel.tsx`, `web/app.js`, and `card-art/hover.ts` |

### Added to the to-do list

| Practice | Source project | To-do |
| --- | --- | --- |
| Local BT and direct link downloads | SakuraMedia | 42 |
| Torznab resource search and candidate filtering | SakuraMedia, garage, Atlas | 43 |
| DMM cid prefix table released with versions, failure categories | Javinizer-Go, AMMDS, mdcz | 44 |
| Source test recording and replay | mdcz | 45 |
| Mount reachability probing | OpenAver | 46 |
| Moments, compilations, and clip export | SakuraMedia | 47 |
| Ranking badges | javranking | 48 |
| Player filmstrip | SakuraMedia | 49 |
| Four actions for actress identity conflicts | Javinizer-Go | 50 |
| Actress body type filter | JAV_MovieManager | 53 |
| Uncensored official sites | Javinizer-Go, mdcz | 54 |
| Two field policies | mdcz | 55 |
| Record the source image fingerprint for avatar crops | Javinizer-Go | 56 |
| Resuming long downloads and a stall watchdog | Javinizer-Go | 57 |
| Source defect log | JavBoss | 58 |
| Code cleaning corpus | NeoAVDC | 59 |
| Result sounds | Cuelume | 60 |
| Local mirror of the r18.dev dump | Javinizer-Go, AMMDS | 61 |
| State the nature of each source next to its switch | Combined from several projects in this survey | 64 |
| Site interlinking, manga, and doujinshi (not adopted by the survey; to-dos kept for observation at low priority) | AMMDS | 67, 68 |
| PWA, native clients (long term) | SakuraMedia | 69, 70 |
| System diagnostics page | SakuraMedia, javm, OpenAver | 26 |
| Open API and lookup by file hash (osHash fingerprint) | AMMDS, OpenAver, SakuraMedia | 27 |
| "What to watch today" recommendation score | SakuraMedia | 28 |
| The JavDB official app's private API as an optional source | OpenAver, JavBoss | 29 |
| LAN pairing code | Javdex | 19 |
| Browser extension for an "Owned" badge (low) | JavBoss | 71 |

### Folded into existing items

| Practice | Source project | Where it landed |
| --- | --- | --- |
| Actress "age at release" field and filter | OpenAver | Sub-item of to-do 53 |
| Directory template variables for filing by performer | NeoAVDC | Sub-item of to-do 9 |
| At most 3 recommended moments per video | SakuraMedia | Sub-item of to-dos 47 and 28 |
| Check read coverage against four NFO samples | Javdex | Added to the `library_nfo` tests, no separate number |
| Ad clip detection as a comparison | javm | `scripts/find_ads.py` is already registered in [docs/SOURCING.md](../maintain/HARVESTS.md#auditing-code-folders-and-promotional-clips) |

### Recorded as source candidates

The xcity → wiki → graphis actress profile fallback (OpenAver), and the six sites sokmil, kingdom.vc, km-produce, fantia, jav321, and
javlibrary, written in the minnano section and the source chain section of docs/SOURCING.md, with evidence gathered site by site before integration.

### Not adopted by the survey, accepted with changes by the user on 2026-10-01

| Practice | Source project | Survey's reason | Conditions set by the user |
| --- | --- | --- | --- |
| javinfo.dev as an optional source | javinfo | Paid, closed source, rate-limited | To-do 65: the user brings their own API key, and before integration, field accuracy and speed are compared against a set of reviewed codes |
| Image vectors | SakuraMedia | A single-machine, single-user setup doesn't need the operations of a vector database | To-do 51: use the SQLite extension `sqlite-vec`, without running an extra service |
| Telemetry | SakuraMedia, javm | On by default, reports too much | Off by default with fields stated explicitly; for technical diagnostics and population research with explicit consent, see [ADR-0109](0109-opt-in-diagnostics-and-population-research.md) |
| Packing small files | SakuraMedia | Migration to packed images can't be rolled back | To-do 66: must be unpackable back to the original, designed together with to-do 32 |
| Custom SQL | JAV_MovieManager | Bypasses the ledger's read/write boundary | To-do 62: a read-only connection that can't write |

### Not adopted

| Practice | Source project | Reason |
| --- | --- | --- |
| Separate columns for external source values and local override values | SakuraMedia | Peach already has field ownership and override rules in `field_owners` (ADR-0018, ADR-0025) |
| Media "revival" | SakuraMedia | Already covered by reattachment in ADR-0087 |
| Bookmark reminders at 14 and 30 days | OpenAver | The Wanted list is viewed in its tab, without pushed reminders; revisit if there's demand |
| Importing and disambiguating external web lists | Javdex | No demand for bulk import |
| Linked library analysis | OpenAver | Already covered by the Taste page |
| Automatic download loop | SakuraMedia, NASSAV | User files aren't touched by default; the only controllable form is cloud drive offline download with magnet links the user provides (ADR-0089) |
| Capturing streaming media addresses | javm | Injecting scripts in a WebView to get streaming media addresses isn't appropriate |
| Parsers from garage and Atlas | garage, Atlas | Coverage falls short of Peach's existing parsers |
| NASSAV as a whole | NASSAV | All data sources are unauthorized repost sites, and Memo has a membership wall |

## Rationale

- Survey conclusions living only in drafts outside the repository mean the next round re-evaluates the same practices; a table of destinations means each one is evaluated only once.
- Survey conclusions overturned by the user need to be written out separately: the draft says "not adopted" while the to-do list has the item, and without this table you can't tell which one is final.

## Consequences

- The survey's original text doesn't go into the repository; the to-do items and this table are the facts.
- When a new survey round runs into a practice already under "Not adopted", first check whether the reason still holds before deciding whether to reopen it.
