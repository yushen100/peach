<!-- translated-from: docs/zh-CN/adr/0164-userscript-browsing-as-taste-evidence.md sha256:a7b14566eb81 -->

# ADR-0164: Userscript browsing and active downloads as taste evidence

**English** · [简体中文](../zh-CN/adr/0164-userscript-browsing-as-taste-evidence.md)

- Status: Accepted
- Date: 2026-11-15
- Relations: Extends the taste evidence (`taste_evidence`) for recommendations on the discovery page; keeps the boundary that browser history only goes into the local taste store, not the ledger; sits on the other side from "add to Wanted when no resources are found" in [ADR-0161](0161-browser-add-registers-wants.md)

## Context

Recommendations and cleanup candidates need to know which actresses and labels the user is interested in. Measured discriminating power of several signals: "kept watching or closed right away" after opening a video has almost none, with a median play time of only a few seconds; "opened or not within a month of import" is much better; active downloads, wants, follows, and browsing records in the browser are stronger interest signals. Browser history can be imported, but the browser can clear it, so Peach needs to keep its own copy.

When the userscript opens a video page or an actress page on a JAV site, it already asks Peach for status; Peach just didn't store these visits. "Add to download" is recorded in `download_submission` (with `origin` set to `browser:<page URL>`), follows in `follow_source`, and wants in `want_item`, but taste scoring only used follows among them.

## Decision

**1. The switch is in the userscript's settings and is off by default.** When "Record browsing" is checked in the userscript, it adds `record=1` to the queries for video hover cards and actress pages. Peach records only when this parameter is present and has no switch of its own. After it's turned off, nothing more is recorded, and existing records are kept.

How settings are split between the two sides: settings that depend on Peach resources or must take effect on the server stay in Peach, and each browser's own preferences go in the userscript.

| Setting | Where | Why |
| --- | --- | --- |
| Download channel, issuing the dedicated token | Peach | Depends on the cloud drive configuration and credentials |
| Add to Wanted when nothing is found | Peach | The browser add queue is processed asynchronously in Peach, and scripts that collect links in bulk use the same token endpoint, so a server-side default is needed |
| Record browsing | Userscript | Whether to record, and which pages count as browsing, is decided on the browser side, and only the script can tell a video page itself from a list panel |
| Display scope, notification sound, address and token | Userscript | Each browser's own preferences |

**2. Records go into the local taste folder, not the ledger.** Browsing records are the same kind of private data as imported browser history, so they reuse the `taste-history/` folder, but are stored separately in the `browse_visit` table of `browsing.sqlite`: one row per visit, recording the type (video or actress page), the code key or actress page URL, the site, the URL, the performer names the local instance recognized at the time, and the time. First and latest visit times and counts are aggregated from the rows. Paging happens very often; if visits were written to `history.sqlite`, every page turn would change its version, and the taste cache for the entire browser history would have to be invalidated and recomputed.

**3. What counts as one visit.**

- A single-item status query, an `identify` query, and an actress page `performer` query carrying `record=1` each count once. List panels, task subpages, and add to download don't carry this parameter.
- Querying the same video or actress page again within 30 minutes (refreshes, polling to track progress) counts only once.
- A failed record is only logged and doesn't affect the query's answer. Older Peach versions don't recognize the parameter, answer as usual, and record nothing.

**4. Signal tiers, from weakest to strongest:**

| Tier | Source | Weight in recommendation scoring |
| --- | --- | --- |
| Collection accumulation | Imported videos | 0.45 × log2(1+video count) |
| Browsing | Userscript records and imported browser history, counted by day; on the same day, the larger of the two sides is used | 0.7 × log2(1+days) |
| Active downloads | Number of videos from the userscript's "Add to download" (submissions from bulk library-filling scripts don't count) | 1.0 × log2(1+video count) |
| Repeated downloads, follows | Downloading a third video of the same person is the same tier as a follow | Follow 2 |
| Watched through | Plays, likes, ratings, and other viewing and feedback | 2.5 × log2(1+behavior score) |

Browsing and download evidence is counted per actress; when the video is already imported, downloads also count toward the label and series. When the video isn't imported yet, the actress is resolved from the performer names recorded at browsing time. By tier, wants are the same as active downloads, but for now they only appear in the summary and don't go into scoring. Recommendation reasons gain a new evidence source, "Downloads you added".

**5. Plot-type tags aren't taste features.** 剧情 (plot), 强制剧情 (forced plot), 绿帽NTR (cuckold NTR), 出轨 (affair), 师生 (teacher-student), 近亲 (incest), 母子设定 (mother-son setting), 痴汉 (molester), 偷拍偷窥 (voyeur), 醉酒 (drunk), 药物 (drugged), 泄密流出 (leaked), 处女设定 (virgin setting), and 妄想剧情 (fantasy plot) appearing in watched videos are only coincidence, and taste strength skips these tags. Clothing, play, and character type tags count as usual.

**6. A read-only summary.** `GET /api/taste/signals?code=<code>` or `?performer=<actress entity id>` gives the count, first time, and latest time for each tier in the table above, along with playback statistics.

## Rationale

- Userscript visits are the person themselves looking, which is cleaner than history imported in bulk, and the browser can't clear them.
- They share the folder and the same recommendation scoring with browser history instead of setting up a separate taste model; a separate file is only to limit the scope of cache invalidation.
- The taste cache version only changes with "who was looked at on which day", so viewing the same set of videos repeatedly on the same day doesn't make recommendations recompute. The discovery page's ranking cache has its own one-hour tier, so new records show up on the discovery page within an hour at most.
- Browsing records aren't assertions about the ledger and don't go through the landing and rollback of ADR-0052; rolling back the whole batch means deleting this local file.

## Consequences

- A userscript version with the switch is required; until then, the Peach side only has the endpoints ready and records no browsing.
- Actress pages are recorded by page URL, so the same person's pages on different sites each count as a separate page; scoring merges them after resolving the name to an entity.
- When the local instance has no performer details for a video, that visit only keeps the code and can't enter actress-level scoring; it isn't backfilled when details become available later.
- There's no "clear browsing records" entry point yet; when needed, delete `sources/taste-history/browsing.sqlite` under the data root.
