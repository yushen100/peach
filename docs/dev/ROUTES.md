<!-- translated-from: docs/zh-CN/dev/ROUTES.md sha256:14847a98947d -->

# Page addresses

**English** · [简体中文](../zh-CN/dev/ROUTES.md)

This document lists the Peach pages you can open from the browser address bar: each page's canonical address, the identity of detail objects, playback context, settings sections, and rewrites of old addresses. It is for contributors who change frontend routes, write in-app links, or troubleshoot "what should this address open". For `/api/*` endpoints and request conventions, see [API reference](API.md); for how pages are mounted, see [Frontend](FRONTEND.md); for how each feature is used, see the user guide section of the [Documentation map](../README.md).

Address rules:

- The path identifies an object or page; query parameters express filtering, sorting, and [playback context](#playback-context). Names are used only for display and search and never go into the path.
- Pages and rosters use one-level paths (`/performers`, `/tasks`); object details use two-level paths of object kind plus ID (`/assets/:id`). Library tools (`/data-cleanup/organize`) and settings sections (`/settings/playback`) use two-level paths to express "parent page / subpage"; they are not details.
- The server returns the same page shell for every page address according to `src/peach/routes_pages.py`, and the frontend mounts pages according to `frontend/src/react/router/managed-routes.tsx`. Titles and sidebar highlighting are registered in `frontend/src/history/route-meta.ts`, and old address rewrites are in `frontend/src/history/canonical-path.ts`. When you add a page, change all three places together.

## Detail objects

| Object | Canonical address | Identity |
| --- | --- | --- |
| Asset | `/assets/:id` | One media record in the [ledger](GLOSSARY.md); different file versions of the same video each have their own ID |
| Video | `/works/:code` | Canonical code (release ID); one video can correspond to multiple assets |
| Follow item | `/posts/:id` | One post from a followed source, containing videos or images |
| Performer | `/performers/:id` | `performer` [entity](GLOSSARY.md), including JAV actresses and other performers |
| Studio, maker | `/studios/:id` | `studio` entity; the profile is shown by studio and parent maker relationships |
| Creator | `/creators/:id` | `creator` entity, including FC2 sellers and animation creators |
| Agency | `/agencies/:id` | `agency` entity |
| Series | `/series/:id` | `series` entity |
| Local tag | `/tags/:id` | `tag` entity; aggregates related assets and images |

- Numeric IDs do not include names. A renamed entity keeps the same address; a merged ID redirects to the final identity. People or studios from a source that have no local identity are shown by name only, without a link.
- Video paths use the canonical code, for example `/works/ABP-968`; the server redirects other spellings to the canonical one. Assets and posts use positive integer IDs. Entity IDs that don't exist or don't match the kind return 404.
- In-app detail links open an overlay on the current page; closing it returns to the source address and keeps query parameters, in-page anchors, and the background page's scroll position. Plain detail links not taken over by a control also go through this entry. Links with modifier keys, links opened in a new window, and download links keep the browser's behavior.
- When you open a video already in the library from the file manager dialog, closing the details returns to the original folder, page number, and scroll position. Browsing and closing the file manager dialog does not change the current address or filters.
- Anchor links in the management area use in-app navigation and scroll smoothly once the target page's content and fonts are ready; when the system has reduced motion turned on, they jump directly.

## Browsing entries

| Address | Purpose |
| --- | --- |
| `/` | The whole collection, including local disks and mounted cloud drives |
| `/?browse=folders` | Browse by original folders; `folder` specifies the folder, and `folder_recursive=0` shows only the current level |
| `/?jav=1` | JAV collection |
| `/jav?tab=wants` | JAV "Wanted" list |
| `/jav?tab=releases` | JAV new releases |
| `/jav?tab=discover` | JAV Discover |
| `/jav?tab=online` | JAV online catalog |
| `/ai` | AI Assistant; `ask` prefills the initial input |
| `/follow` | Follow updates; creator, source, tag, and watch status use query parameters |
| `/wall` | Video wall |
| `/immerse` | Immersive browsing; `id` specifies the starting asset |
| `/performers` | Performer roster; `scope=online` shows online sources; `category=animation` is animation creators |
| `/studios` | Studio and maker roster |
| `/creators` | FC2 seller roster |
| `/agencies` | Agency roster |
| `/series` | Series overview, with tabs to switch to studios and agencies |
| `/tags` | Local tags; `scope=online` shows online tags |
| `/playlists` | Playlists |
| `/unseen` | Unwatched |
| `/watch-later` | Watch later |
| `/flagged` | Flagged |
| `/junk-files` | Junk files |
| `/trash` | Trash |

`/jav` without `tab`, or with `tab=library`, is rewritten to `/?jav=1`; the collection has only this one address. The agency and series rosters are not in the sidebar by default; you can add entries for them in appearance settings.

### Query parameters

Filtering, sorting, and scope on list pages are all written in the address, so opening details and then leaving keeps the original list, scroll position, and filters. Only keys whose meaning isn't obvious are listed below.

| Page | Parameter | Meaning |
| --- | --- | --- |
| Collection | `library` | Persistent library ID; an unknown ID returns empty results |
| Collection | `year` | Release year; comma-separated for multiple values (`year=2024,2023`); `year=none` is unknown year. Based on release date, not the date added |
| JAV Discover | `scope` | `library` shows the collection; `external` shows external discoveries |
| JAV Discover, new releases | `code`, `column_filters` | Filter the current results by code and column header conditions; `column_filters.taste.range` is a 0–1 range of taste scores |
| JAV Discover | `q`, `tag`, `sort`, `dir` | Search terms, tags, sort key, and direction |
| JAV online catalog | `performer` | Look up the DMM performer page by stage name; when there are multiple matches, you can switch between them on the page |
| JAV online catalog | `actress`, `maker`, `genre` | DMM performer, studio, and genre IDs; `genre` is comma-separated and takes the intersection |
| JAV online catalog | `date` | Filter by distribution date in Japan time |
| JAV online catalog | `code`, `status`, `column_filters` | Filter only the current page: code, `released` or `preOrder`, release date and duration ranges. When the start and end dates are the same, use `date` to query the single-day catalog instead |
| JAV online catalog | `sort`, `dir` | Without them, the source's chronological order is kept; with them, the page is reordered by time, duration, or code |

The online catalog only queries; it does not register videos or subscriptions. For a description of the feature, see [JAV new releases and discovery](../guide/JAV_DISCOVERY.md).

## Playback context

| Example address | Context |
| --- | --- |
| `/assets/30741?playlist=7` | Playlist 7 |
| `/assets/30741?mix=30740` | Mix starting from asset 30740 |
| `/assets/30741?parts=30740` | The multi-part group containing asset 30740 |
| `/assets/30741?editions=30740` | The edition group containing asset 30740 |

The path always identifies the current asset. When the player moves to another item, it updates the ID in the path, and the queue key in the query parameters identifies where the queue came from. Copying the playback address keeps the current time and queue context.

## Settings and management

| Address | Purpose |
| --- | --- |
| `/settings`, `/settings/appearance` | Appearance (appearance and navigation) |
| `/settings/playback` | Playback (browsing and playback) |
| `/settings/jav` | JAV (JAV and new releases) |
| `/settings/search` | Search (search and recommendations) |
| `/settings/content` | Content (content display) |
| `/settings/library` | Library (library and import) |
| `/settings/subscriptions` | Feeds (source and subscription parameters) |
| `/settings/ai` | AI connections, tasks and prompts, usage |
| `/settings/ai/authorization` | ChatGPT authorization result page; returns to AI connections when done; available only on the computer running Peach |
| `/settings/downloads` | Downloads (download channels) |
| `/settings/network` | Network (network and access) |
| `/settings/maintenance` | Maintenance (app and maintenance) |
| `/settings/maintenance/repairs` | Repairs and migrations, opened from "Maintenance" |
| `/settings/diagnostics` | Diagnostics |
| `/subscriptions` | Subscriptions (follow management); `tab=add` is "Add follow" |
| `/sources` | Sources (sources and credentials) |
| `/tasks` | Tasks and download progress. `?downloads=reconciliation#cloudDownloads` lists downloads awaiting reconciliation. Recovered downloads leave the list. |
| `/stats` | Library statistics. `tab=coverage` opens metadata coverage, and `metric=thumb&state=missing` lists videos without extracted thumbnails. `breakdown=recent` opens recently watched works. Detail tables support search (`q`), sorting (`sort`, `dir`), and pagination (`page`, `limit`). |
| `/taste` | Taste analysis |
| `/review` | Review (manual review) |
| `/data-cleanup` | Library tools overview |
| `/data-cleanup/organize` | Organize files and batch history |
| `/data-cleanup/resource-sync` | Reconcile files with collection records |
| `/data-cleanup/orphan-records` | Videos whose files are lost but that still have personal records |
| `/data-cleanup/media-repair` | Media repair |
| `/data-cleanup/links` | Link check |
| `/data-cleanup/batch-delete` | Batch delete by actress |
| `/duplicates` | Duplicates |
| `/quality-goals` | HD upgrade targets |
| `/login` | Sign in |

- The section IDs of `/settings/<section>` are registered jointly by `frontend/src/history/settings-route.ts` and `routes_pages.py`; unregistered sections return 404. Chinese section names in old links (`?section=下载渠道`) still open the corresponding section.
- Settings sections can be opened directly, refreshed, and navigated with back and forward. Preference sections (appearance, playback, JAV, search, content) keep the background page when opened from the current page; the other configuration sections reuse the configuration page and its local administration check.

## Compatibility addresses

Old addresses are all rewritten to canonical addresses, keeping query parameters; with back and forward, the background information stays in the history entry.

| Old address | Canonical destination |
| --- | --- |
| `/item/:id` | `/assets/:id` |
| `/jav/movie/:code` | `/works/:code` |
| `/follow/item/:id` | `/posts/:id` |
| `/mix/:seed/:item`, `/parts/:seed/:item`, `/editions/:seed/:item` | `/assets/:item` plus the corresponding queue parameter |
| `/playlists/:playlist/:item` | `/assets/:item?playlist=:playlist` |
| Entity name and alias paths (`/performers/<name>`) | The corresponding numeric ID address |
| Roster addresses such as `/performers/` with a trailing slash | Trailing slash removed |
| `/activity` | `/tasks` |
| `/scraping` | `/sources` |
| `/follow-manage` | `/subscriptions` |
| `/configuration` | `/settings/library` |
| `/diagnostics` | `/settings/diagnostics` |
| `/resource-sync` | `/data-cleanup/resource-sync` |
| `/subscriptions?tab=tags` | `/tags?scope=online`, removing `tab`, `page`, `sort`, and `dir` |
| `/subscriptions?tab=wants` | `/jav?tab=wants` |
| `/subscriptions?tab=source` | `/settings/subscriptions` |
| `/jav`, `/jav?tab=library` | `/?jav=1` |
| `/data-cleanup#organize` | `/data-cleanup/organize` |
| `/data-cleanup#mediaRepair` | `/data-cleanup/media-repair` |
| `/data-cleanup#link-manager` | `/data-cleanup/links` |
| `/data-cleanup#resource-sync` | `/data-cleanup/resource-sync` |
| `/data-cleanup#orphan-records` | `/data-cleanup/orphan-records` |
| `/data-cleanup#batch-delete` | `/data-cleanup/batch-delete` |

The rows from `/item/:id` through `/diagnostics` are redirected by the server with 307, so they work when the browser opens them directly too; the rows from `/resource-sync` down are rewritten by the frontend. The anchor table for `/data-cleanup#…` is in `frontend/src/cleanup-routes.ts`.
