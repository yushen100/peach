<!-- translated-from: docs/zh-CN/dev/API.md sha256:4f92183f1d6c -->

# API reference

**English** · [简体中文](../zh-CN/dev/API.md)

This document is for contributors who call or add `/api/*` endpoints: how requests are authenticated, what failures return, how lists paginate, and the main endpoints grouped by area. For page URLs, see [Page routes](ROUTES.md). For how to use the userscript, see [Add JAV from the browser](../guide/JAV_BROWSER.md).

Not every endpoint is listed; the code is the authority on the complete list:

- Named routes are registered in `src/peach/routes_*.py` (`@router.get`, `@router.post`, `add_api_route`), and `create_app` in `src/peach/api.py` includes them in order.
- All other `/api/*` requests are caught by `/api/{route:path}` at the end of `routes_api.py` and dispatched to area modules through the two tables `GET_HANDLERS` and `POST_HANDLERS` in `src/peach/web_router.py`. To add an ordinary JSON endpoint, write a handler in the area module and register one line in these tables.
- `peach serve --docs` exposes `/docs`, `/docs/oauth2-redirect`, and `/openapi.json` at startup. OpenAPI lists only named routes; endpoints reached through the dispatch tables appear in it as a single `/api/{route}`.

## Request conventions

### Authentication and permissions

| Check | Rule | Failure |
| --- | --- | --- |
| Sign-in | When an access password or token is set, requests must carry the sign-in session cookie or the token (query parameter `t`, request header `X-Token`); open access mode doesn't check | `401`, `{"error": "unauthorized"}` |
| Same origin | For requests other than `GET`, `HEAD`, and `OPTIONS`, the browser's `Sec-Fetch-Site` can't be `cross-site`, and an `Origin`, if present, must be a local address or the current tunnel address; non-browser clients without `Origin` are allowed | `403` |
| Local administration | `/api/configuration/*`, diagnostics, and other configuration of the computer running Peach accept only local requests; Docker deployments also accept private networks, and requests forwarded through a proxy are always rejected | `403`, with `message_code` `api.configuration.openOnHost` |
| Writable side | When the device is a read-only replica or in a conflict state, `POST` requests that write the [ledger](GLOSSARY.md) are rejected; read-only endpoints that use `POST` only to carry a request body are registered in `READ_ONLY_POST_ROUTES` and are allowed as usual | `409`, `{"error": "ledger read-only", ...}` |
| Startup migration | While the database is migrating at server startup, `/api/*` and media routes don't read the database; `/healthz`, `/api/client-updates`, and the feedback endpoints respond as usual | `503`, with `message_code` `api.ledger.migrating` and `Retry-After` |
| AI endpoints | `/api/ai-library/*` rejects public-network origins and proxy forwarding; LAN devices must sign in first, and submitting an API key from a non-loopback address requires HTTPS | `403` |
| Userscript | `/api/jav-browser*` uses a dedicated token generated during pairing, sent as `Authorization: Bearer <token>`; it grants no configuration, account, or database write permissions | `401` |

For how the token set by `PEACH_TOKEN` or `--token`, the session cookie, and the access mode relate, see [Security](../../SECURITY.md). When you add a write endpoint, remember to register `POST` endpoints that don't write the database in `READ_ONLY_POST_ROUTES`; otherwise, buttons on a read-only replica get a 409 directly.

### Response and error shape

A successful response is the endpoint's own JSON object. On failure, the status code expresses the category, and the body has at least `error`:

```json
{"error": "<source text rendered in zh-CN>", "message_code": "<key in the server namespace>", "message_params": {}}
```

- Errors with a `message_code` come from the backend raising `UserFacingError` (`src/peach/user_messages.py`). The page looks up `server:<message_code>` for the translation in the current UI language, and shows the `error` source text when the translation is missing. Human-readable sentences in successful responses likewise use `message` plus these two fields. For how this works, see [UI text and translation](I18N.md).
- Form validation failures return `400`, with per-field reasons in `errors`, which the page writes back to the matching inputs.
- A manually triggered task that runs into the same task already running returns `409`, with `task_key` and the `blocking_run_id` of the blocking run.
- A field revision conflict returns `409` with `error` set to `field revision conflict`, plus `expected_revision` and the current `revisions`; the page refreshes from these and then lets the person decide.
- A path not found in the dispatch tables returns `404`, `{"error": "not found"}`.
- Unhandled exceptions return `500`. Those handled by the application-level exception handler carry an `error_id` (the response header `X-Peach-Error-ID` has the same value), and the same ID is written to the local error log so the diagnostic report can match them. Errors in dispatch-table handlers return only `{"error": "internal server error"}`, with details in the server log.

### Check the status code before using the JSON

Failure responses are JSON too. Clients must check the HTTP status before using the body as a result: a write request on a read-only replica returns `409` and an error JSON, and treating it as a success object clears the selection and reloads, so the user just sees the items come back unchanged. When bulk actions and detail feedback fail, keep the current selection and show the reason given in `error`. The frontend always goes through `apiGet` and `apiSend` in `frontend/src/api.ts` (on failure they throw `ApiError`, which carries `status` and the original response body). Don't call `fetch` directly and parse it yourself.

`401` isn't always JSON: page routes redirect to the sign-in page when not signed in, and page assets such as images return a plain-text message.

### Pagination and cursors

Each list endpoint defines its own pagination parameters. These three are common:

| Method | Parameters and return | Examples |
| --- | --- | --- |
| Offset pagination | `limit`, `offset`; out-of-range or malformed values are clamped to the allowed range. Returns `items`, `has_more`, and most also return `total` | `/api/items`, `/api/index`, `/api/follow/tags`, `/api/tag-management` |
| Next-page offset | `offset`; returns `next_offset`, which is empty when there's no next page | `/api/media-directory` |
| Cursor | Paging back through "Recently completed" uses `before_finished_at` plus `before_id`; both must appear together and can't be combined with the `status` or `task_key` filters | `/api/tasks` |

With `count=0`, `/api/items` doesn't count the total and returns only `has_more`; with `summary_only=1`, it returns only `total`, `bytes`, and `work_total` for the same filter. The collection grid first fetches the first screen with `count=0`, then fetches statistics and later entries separately.

Exports that need to stay consistent across pages use a content digest: `/api/library-processing/issues` returns `revision`, and when reading later pages you pass back the first page's digest. Reading again after the same job appends, restores, or replaces records is rejected, so mixed results can't be stitched together.

### Polling

Each page keeps only one lightweight check resident, `GET /api/result-updates`, which returns the result versions `result_versions`, ingest notices `ingest_notices`, whether any task exists `busy`, and the queued and running tasks `running_tasks` (one `{task_key, run_id, status}` item per `task_key`, sorted by `task_key`). The page reads it every 5 seconds when there are tasks and every 10 seconds when idle, and lengthens the interval on each failure, up to 30 seconds. Other pages read this cache to decide whether to start reading their own task progress; they don't poll separately when idle.

## Endpoints

The tables below list common endpoints by area, with a one-sentence purpose each; the handlers are the authority on parameters and return shapes.

### Collection and details

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/items` | Collection list and statistics; supports all collection filter parameters |
| GET | `/api/item` | Details of a single asset |
| GET | `/api/facets` | Facet counts for the sidebar filters |
| GET | `/api/parts`, `/api/editions` | Part groups and edition groups |
| GET | `/api/libraries` | Library list: `id`, `name`, `icon`, `folders`, `metered`, and root identities |
| GET | `/api/sources` | Media sources and root status |
| GET | `/api/index` | Rosters of people, studios, series, tags, and so on |
| GET | `/api/entity`, `/api/photos` | Entity profiles and photo galleries; accepts `kind` plus `id`, or `kind` plus `name` |
| POST | `/api/item-edit` | Edit asset metadata, with field revision checks |
| POST | `/api/item-tag` | Add or remove asset tags |
| POST | `/api/batch` | Bulk actions (including restoring trash marks) |
| POST | `/api/entity-merge`, `/api/entity-alias`, `/api/entity-name` | Merge entities, change aliases, rename |
| GET, POST | `/api/playlists`, `/api/playlist` | Playlists |
| POST | `/api/play`, `/api/activity`, `/api/watch-later`, `/api/feedback` | Playback and personal records |
| POST | `/api/reveal` | Open the file location on the computer running Peach; without a desktop environment, returns the server-side location and asset ID |

The `library` in collection queries is the persistent `library_id`; an unknown ID gives empty results. Assets from `/api/items` and `/api/item` carry `root_id` and `library_id`; editions and parts still use their own asset IDs. Source rows from `/api/sources` give each root's `root_id`, `library_id`, status, and check time in `roots`; `offline_roots` lists roots confirmed offline, and `offline` appears only when all roots are offline. When media access fails because a root is offline, the response also carries the corresponding `root_id`.

### File browsing

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/media-directory` | List media roots or a directory |
| POST | `/api/media-directory` | Create directories, rename, move, move to or restore from the file trash |
| GET | `/api/media-directory/trash` | Summarize the file trash of each media root and the collection trash marks |

- Without parameters, it lists configured and mapped media roots without probing mounts. On Windows, drive roots configured as cloud drive sources can be browsed directly; the system drive root is excluded.
- Parameters: `root` is the persistent root ID, `relative` is the relative directory within the root, and `offset` is the pagination position; `asset` locates the parent directory and file from the database and takes precedence over the directory the caller gives. With `sort`, the whole directory is sorted before paging, with folders first; sort keys are `name`, `type`, `size`, `modified`, `created`, `duration`, `resolution`. `dir` sets the direction, `q` filters by name, `column_filters` holds column filters, and `limit` is entries per page, at most 500.
- Returns `roots`, `root`, `relative`, `directories`, `files`, `offset`, `next_offset`, a nullable `read_only`, plus `total` and column facet counts. Entries carry a name and nullable `modified_at` and `created_at` (Unix seconds); files additionally carry a nullable `size` (bytes) and `asset_id`, and registered files get `duration`, `width`, and `height` from the database. `state` is one of `roots`, `ready`, `unmapped`, `denied`, `missing`, `timeout`, `unreachable`; locating carries `focus_name`, and when unmapped, `last_path` is kept.
- Reading a directory doesn't open media content or write to the database or files; absolute paths, escaping the parent, and out-of-bounds symlinks are always rejected. Write operations happen only within the same configured media root, never overwrite the target, and are subject to the read-only replica restriction; moving a registered file updates its path in the database and keeps the asset ID. Bulk operations return per-item results, and unfinished items keep a retryable state.
- The file trash isolates files on the original media root and remembers their original location. An isolated file appears only once in the summary; files are restored through `POST /api/media-directory` by original media root and record ID, and collection trash marks are restored through `POST /api/batch`.

### Playback, subtitles, and previews

| Method | Path | Purpose |
| --- | --- | --- |
| GET, HEAD | `/stream` | Play local or cloud drive media, with Range support |
| GET | `/api/stream-plan` | Whether to switch to HLS, and its segment plan |
| POST | `/api/stream-cancel` | End a playback session and stop its transcoding |
| GET | `/api/player/recent` | Recent playback, resume positions, and card data; not cached |
| GET, PUT | `/api/subtitles/memory` | Read or save the subtitle choice for a video |
| GET | `/api/assets/{id}/subtitles` | List the subtitles available for an asset |
| GET, HEAD | `/api/assets/{id}/subtitles/{index}` | Read one subtitle, converted to WebVTT |
| POST | `/api/subtitles/convert` | Convert an uploaded subtitle to WebVTT |
| GET | `/api/subtitles/search` | Search online subtitles by UI language |
| GET | `/api/timeline` | Index of timeline previews |
| GET, HEAD | `/timeline` | One frame of a timeline preview |
| POST | `/api/external-playback`, `/api/local-playback` | Generate an external player URL; open with the local player on the computer running Peach |

- The `video` in `/api/subtitles/memory?video=` is written as `item:<asset ID>` or `follow:<post ID>:<main or media index>`. The `selected` of `PUT` is a track key, and `null` means off; you can attach `track: {key, name, text}` to save converted WebVTT. Reading returns `selected` and `tracks: [{key, name, src}]`, and subtitle content is read through `src`. An invalid video identifier returns 400; a missing video or subtitle returns 404.
- `/api/assets/{id}/subtitles` merges registered subtitles with matching subtitles discovered on the fly in the video's directory, deduplicated by path, without entering subdirectories or writing to the database. The returned `id` is stable by file name, and `legacy_id` is used to restore a saved choice of a registered track. The `track` parameter in `src` is bound to the file identity, so directory changes don't change which subtitle is fetched; a vanished file or invalid identity returns 404. SRT, ASS, SSA, and VTT are supported, with a 4 MiB read limit per file; media directories without authorization don't take part in discovery.
- For an existing external preview, `/api/timeline?id=<asset ID>` returns `source`, `frames`, `estimated`, `cues`: each `cues` item is `[start seconds, end seconds]`, `interval` is 0, and `columns` and `rows` are 1; only JPG previews estimated at the default interval are marked `estimated: true`. Peach's own cache returns a fixed interval and sprite sheet size. When Peach's own cache also exists, the external preview index also carries `fallback`.
- `/timeline?id=<asset ID>&s=<frame number>&source=<source>` returns a cropped JPEG; for Peach's own cache, `source` is `peach` and `s` is the sprite sheet number. It supports `HEAD`, `ETag`, and private cache revalidation. For the preview format, see [Video previews](VIDEO_PREVIEWS.md).

### Follow, Wanted, and JAV

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/follow` | Follow update list |
| GET | `/api/follow/tags`, `/api/follow/authors` | Online tags and authors |
| POST | `/api/follow/source`, `/api/follow/creator` | Manage follow sources and creators |
| POST | `/api/follow/tag` | Add, remove, or restore tags on followed entries |
| GET, POST | `/api/feeds`, `/api/feeds/source` | Feeds |
| GET, POST | `/api/wants` | "Wanted" list |
| GET | `/api/wants/magnets` | Look up magnets for "Wanted" works |
| GET | `/api/jav/detail`, `/api/jav/resources`, `/api/jav/reviews` | Details, resources, and reviews of works outside the library |
| GET | `/api/jav/releases`, `/api/jav/discoveries`, `/api/jav/catalog` | New releases, discovery, online catalog |
| GET | `/api/resources/search` | Search resources by code (release ID) |
| GET, POST | `/api/downloads` | Download task list and submission |
| POST | `/api/downloads/postprocess` | Retry organizing after import |

- `/api/wants/magnets` and `/api/jav/resources` accept `retry_source`: it must be one of the retryable sources returned last time, and the response returns merged resources and failure status. In `/api/jav/detail`, `part=preview` refreshes only the trailer, and `part=metadata&refresh=1` refreshes only the metadata.
- `POST /api/follow/tag` accepts `id`, `operation` (`add`, `remove`, `restore`), and `tag`, and returns the current entry and its work group. `remove` saves a single-entry hide, and `restore` undoes the hiding of a source tag. Tag names are 1 to 80 characters, without commas or control characters; each item has at most 100 manual tags. Content responses carry `custom_tags` and `blocked_tags`, and source metadata keeps the original terms.

### Userscript

Userscript endpoints all use the dedicated token (see "Authentication and permissions" above), and responses carry `Cache-Control: no-store`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/jav-browser` | Status of a single code |
| POST | `/api/jav-browser` | Add to the download queue |
| GET | `/api/jav-browser/identify` | Look up the Peach status of codes on the page in bulk |
| GET | `/api/jav-browser/active` | Running and recently ended tasks |
| POST | `/api/jav-browser/dismiss` | Acknowledge ended tasks |
| POST | `/api/jav-browser/postprocess` | Retry failed organizing for this code |
| POST | `/api/jav-browser/want` | Add to "Wanted" |
| GET, POST | `/api/jav-browser/performer` | Identify the person behind an actress page, and toggle her "Subscribe to new releases" |
| GET | `/api/jav-browser/updates` | Snapshot of the running version, release, and script version |
| POST | `/api/jav-browser/errors` | Write the script's request failure records |
| GET, POST | `/api/configuration/jav-browser` | Local pairing settings (local administration) |

- **Add**: validates only the local configuration and saves the queue; cloud drive capability probing and submission happen in the background, and status queries don't wait for remote submission. The optional `download` in the status projects only the task status, labels, current stage `phase`, download progress, organizing status, and update time; download progress comes from the most recent cloud drive reconciliation in the background, and the stage comes from task milestones. When the connection fails, the last confirmed stage is kept; tasks that didn't request organizing show it as skipped.
- **Automatic retry**: while waiting, the status carries `retry_at` (ISO-8601 UTC), `retry_attempt`, and `retry_limit`, and the task still counts as running; after retries run out, it carries `retry_exhausted: true` and keeps the failure and the manual entry point. For retry rules, see [Add JAV from the browser](../guide/JAV_BROWSER.md).
- **No resources**: a task is recorded as having no resources only when all direct sources answered and there's still no downloadable magnet; when some sources couldn't be queried, the resource search endpoint lists them in `unfetched_sources`.
- **Running list**: `active` needs no code and returns all running tasks at once, including codes queued or searching in the browser queue, and download tasks submitted from any entry point that carry a code and are still downloading or organizing. Tasks that ended in the last 10 minutes stay in the list with their final state; tasks added from the browser stay until acknowledged in the script, and those submitted elsewhere stay only 10 minutes. Ended items carry `ended_key` (task ID, or code plus end time) and `dismissed`; acknowledged items are still listed for 10 minutes. Each item has the same structure as a single status, at most 200 items. "No resources found" and search failures that didn't create a download task are also kept until acknowledged.
- **Acknowledge**: `{"keys": [...]}` acknowledges `ended_key` items one by one, and `{"all": true}` acknowledges all results that ended before this moment; it returns the new task list. Acknowledging only marks results as read and doesn't affect running tasks; when a task ends again, it's listed again with the new end time. Read records are stored in `jav-browser-ended.json` in the local state directory, shared across windows and restarts.
- **Wanted**: `POST /api/jav-browser/want` receives `{"code": "..."}` and returns the status structure with `want: {phase, created}`. A single status and `identify` carry `want`: `null` when not registered, otherwise the stage in the list (`searching`, `unreleased`, `given_up`, `acquired`). For the decision, see [ADR-0161](../adr/0161-browser-add-registers-wants.md).
- **Retry organizing**: `POST /api/jav-browser/postprocess` receives `{"code": "..."}` and shares the entry point with "Retry organizing after import" in Tasks; when there's no failed organizing, it returns 400.
- **Actress page subscription**: `GET /api/jav-browser/performer?source_url=…&names=…` and `POST` (body `{"source_url": "…", "names": [...], "enabled": true}`) both return `{name, entity_id, following, avatar?}`. Supported pages are JavDB actor pages, DMM actress filmographies, and MISSAV actress pages. To identify the person, it first looks at who holds the page's ID, then matches names against canonical names or unique aliases; when no one holds the ID, it creates a new person and binds the ID. With only names, when more than one person has the same name, nothing is found, or JavDB is in cooldown, it returns 400 with the reason. Unsubscribed MISSAV actress pages also carry `selection_url`, which the script uses to open the subscription search page with the stage name filled in. For the rules, see [ADR-0143](../adr/0143-userscript-performer-pages-subscribe.md).
- **Error records**: `POST /api/jav-browser/errors` accepts only allowlisted fields (time of occurrence, event identifier, script version, site identifier, code, operation type, duration, HTTP status), without tokens, accounts, full source URLs, page bodies, or raw exceptions. Each batch has at most 10 entries; the server accepts at most 20 per minute, deduplicated by event identifier, writes them only to the local `errors-*.log`, and exports them with the diagnostic report.
- **Version**: `/api/jav-browser/updates` needs no code and returns a snapshot of the running and release versions and the script version, without exposing fix details.

### Tags and review

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/tag-management` | Tag vocabulary: ID, name, category, aliases, resource count, hidden state, and duplicate groups |
| POST | `/api/tag-management/preview` | Read-only preview of a rename, merge, hide, or block plan |
| POST | `/api/tag-management` | Run the write with the `token` from the preview |
| GET | `/api/review` | Review queue |
| POST | `/api/review/decision` | Submit a review decision |
| GET | `/api/review/auto-landings` | List automatic writes that are still in place |
| POST | `/api/review/auto-landings/revert` | Revert the selected automatic writes |

- **Tag management**: writes accept only the `token` returned by the preview; when data changes, the plan becomes invalid and you must preview again. The online vocabulary uses `scope=online`; online tag IDs are stable source term keys, and local tag IDs are entity IDs. Online supports `block` and `unblock`, and returned tags carry `blocked`. Writes check foreign key changes and reject association violations newly introduced by the operation.
- **Tag pagination**: without `limit`, it returns the complete `items` and `duplicate_groups`; with `limit`, it paginates, with parameters `scope` (`local` by default, `online`), `limit` (1 to 600, 20 when invalid), `offset`, `q` (name and aliases, normalized for character width, whitespace, and case), `category` (empty or `all` for all), `state` (`active` by default, `hidden`, `blocked`; blocked takes precedence over hidden), and `view` (`cloud` sorted by resource count descending by default, `alphabet` by name). It returns the current page's `items`, the filtered `total`, `has_more`, and the actual `limit` and `offset`; `categories` are category counts under the current search and state, and don't shrink with the selected category; `duplicate_groups` gives complete duplicate groups for local tags only. Search, state, category, and sorting all happen before pagination; past the last page, `items` is empty and `total` is still given. `/api/index?kind=tags` and `/api/follow/tags?types=all` also return the filtered complete tag count `total`.
- **Revert automatic writes**: `GET /api/review/auto-landings` lists, one by one, automatic writes still in effect under the two rules of [ADR-0139](../adr/0139-verification-differences-settle-by-rule.md) (work, cover URL, written field and value, the value before the write or the added tag, rule, and time). With `items=<decision key>` (newline-separated), it returns, read-only, the values to change back, the tags to delete, the works that were changed or deleted after the write and so won't be touched, and a plan digest `token`. `POST …/revert` receives `items` and `token` and recomputes the plan under the write lock; if they don't match, it returns 400 asking for a new preview. If they match, it backs up the database first and then reverts, returning the backup file name and the works left unchanged. Decision keys not in the list are always rejected, and read-only replicas refuse to revert ([ADR-0141](../adr/0141-review-page-reverts-settlement-writes.md)). Revert automatic writes from other sources with `scripts/revert_auto_landing.py`.

### Tasks and background

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/result-updates` | Site-wide lightweight check; see "Polling" above |
| GET | `/api/tasks` | Tasks: running, skipped, recently completed |
| GET | `/api/tasks/{run_id}` | Details of one task run |
| POST | `/api/tasks/{run_id}/control` | Pause, resume, cancel |
| GET, POST | `/api/library-processing` | Status and control of library processing |
| GET | `/api/library-processing/issues` | Issue records of library processing; pagination as above |
| POST | `/api/scraping/check-all` | Check connections to all sources |
| GET | `/api/background-issues` | Pending items |
| GET | `/api/notification-context` | Configuration suggestions and startup diagnostic summary for the notification center |

- `POST /api/library-processing` pauses, resumes, cancels, or archives the end notice by `job_id`. `stopping` still occupies the current scope, and `cancelled` doesn't resume automatically. `scope=new` resolves to a fixed set of assets at startup and can't be combined with `asset_ids` or failure retries. Status returns only the count of newly imported items and doesn't expose internal processing paths.
- With `retry_failed: true`, `POST /api/scraping/check-all` rechecks only the network and HTTP targets that weren't reached in the previous round, keeping other results; sign-in and cooldown problems go through their own recovery entry points.
- The notification center in the top bar uses pending items from `/api/background-issues` and ingest notices from `/api/result-updates`, and reads `/api/player/recent` only after it's expanded. The configuration suggestions and diagnostic summary from `/api/notification-context` are given only to clients on the computer running Peach, and aren't cached.

### Configuration

The following endpoints all require local administration, and write requests also require same origin, unless stated otherwise.

| Method | Path | Purpose |
| --- | --- | --- |
| GET, POST | `/api/configuration` | Read and save configuration |
| GET, POST | `/api/configuration/startup` | Launch at startup and system shortcuts |
| GET | `/api/configuration/storage` | Storage status |
| POST | `/api/configuration/storage/measure`, `…/clean`, `…/policy` | Measure usage, clean by category, save capacity protection |
| GET | `/api/configuration/storage/external-cache` | Read-only CloudDrive cache directory |
| POST | `/api/configuration/storage/relocate` | Move the data directory |
| GET, POST | `/api/configuration/ledger-backups`, `…/backup`, `…/restore` | Database backup and restore |
| GET, POST | `/api/configuration/downloads/qbittorrent/check` | Check the qBittorrent connection |
| GET, POST | `/api/configuration/cloud-proxies` | API and data proxies for CloudDrive accounts |
| POST | `/api/configuration/smb/test` | Test an SMB share |
| GET, POST | `/api/configuration/community-sharing` | Participation status of community sharing |
| GET | `/api/configuration/updates` | Update check results |
| POST | `/api/configuration/docker-update` | One-click Docker update |
| POST | `/api/configuration/upgrade-repairs/retry` | Retry failed items of post-upgrade repairs |
| GET | `/api/configuration/upgrade-repairs/review` | Download repair review records (JSON) |
| POST | `/api/configuration/access` | Access method and password |
| POST | `/api/configuration/access/first` | Docker first-access setup |
| POST | `/api/configuration/access/token/rotate` | Rotate the access token |
| GET | `/api/configuration/certificate` | Fingerprint, expiry date, and phone download QR code of the local CA |
| GET | `/api/configuration/certificate/peach-local-ca.crt` | Download the local CA's public certificate |
| GET | `/api/client-updates` | Running version, updates, repairs, and startup migration status |

- **Per-section reads**: the optional sections of `GET /api/configuration` are read separately. A section that fails is omitted, and `section_errors[section key]` gives its `title`, `message`, and `error_id`, while the other fields return as usual. `include_startup=0` skips reading system shortcuts, so the settings page renders first and reads `/api/configuration/startup` only when "Maintenance" is opened; without this parameter, `startup` is still included.
- **Libraries**: media rows in configuration and first-run setup accept `root_id` and `library_id`. A new library uses a new ID, and libraries with the same name aren't merged. Changing the actual location of an existing root must include `change_mode: "relocate"`, which keeps the original database path prefix; omit the root identity when adding another directory. All rows with the same `library_id` must have the same name and icon. Invalid paths, ownership, or identities return field errors without writing configuration.
- **Downloads**: `downloads.problems` lists problems with addresses, credentials, and channel probing, and `downloads.config` keeps the saved addresses that can be corrected and the effective preferences. When writing download configuration, addresses are strictly validated; an invalid port returns 400, and the settings file and credentials stay as they were. `downloads.qbittorrent` returns only the user name and whether a password is saved, never the password; the check endpoint only signs in and reads the version and default save directory, without submitting tasks.
- **Storage**: capacity values are integer GiB, and `0` means using the automatic disk reserve or no total limit; `enabled` is the master switch for capacity protection, on by default. The external cache directory is read-only, and Peach doesn't delete it; unconfigured, remote addresses, insufficient permissions, or unreadable paths return 400. Invalid fields or directories return 400, cross-site requests return 403, and measuring or cleaning while already running returns 409. For the rules, see [Running and configuration](../deploy/OPERATIONS.md).
- **CloudDrive proxies**: `GET` returns the accounts that correspond to added libraries, their API and data proxies, unmatched libraries, and account revision numbers, without echoing proxy passwords; when no CloudDrive2 address is filled in, it returns an empty list and `configured: false`. `POST` accepts the account `id`, `revision`, and the `api` and `data` being changed, writes them back to CloudDrive, and returns the account's current status; a mismatched revision returns 409.
- **SMB test**: accepts the share address and connection fields, verifies read-only directory access, and returns `readable` and at most 500 enterable subdirectory names. An invalid address returns 400, no read permission returns 403, and an unreachable share returns 502. It doesn't echo passwords, and configuration reads give only the account, encryption requirement, and whether a password is saved.
- **Community sharing**: `GET` returns the actual status of both categories, collection research `library` and public metadata `metadata`. To turn it on, `POST {enabled: true, consent: true, library: {token, schema}, metadata: {token, schema}}`; it saves only when both credentials are valid. Turning it off needs only `{enabled: false}`. The response carries the status of both categories and a `failed` list, so when saving fails you can see which category is still participating. Each of the two credentials is generated by its own preview endpoint.
- **One-click Docker update** ([ADR-0140](../adr/0140-docker-one-click-update-via-watchtower.md)): inside a container, `/api/configuration/updates` returns `state: pending` until the version tag and `edge` on Docker Hub point to the same image. When a new image exists, there's an additional `one_click`, whose `available` means the image tag is `edge`, the token has been generated, and Watchtower can be detected; when unavailable, `reason` explains why, and it's empty when Watchtower isn't enabled. `POST /api/configuration/docker-update` asks Watchtower to pull and recreate the container asynchronously, returning 202 and `state: updating`; unmet conditions, or Watchtower rejecting the token or being busy, return 409. Non-Docker deployments return 404, and the token is never returned.
- **First-access setup** ([ADR-0149](../adr/0149-docker-first-access-setup.md)): `/api/configuration/access/first` is only for Docker deployments that have completed first-run setup but don't have an access policy yet, and doesn't require sign-in. The body is `{mode, password, confirmation, next}`, with `mode` set to `password` or `open`. On success, it writes the access policy and returns the in-site URL `url`; when a password is set, it also issues the session cookie. Non-Docker returns 404, and an existing policy returns 409. An origin that isn't local or a private network, proxy forwarding headers, or a different origin return 403; password problems return 400 under `errors.password` and `errors.confirmation`.
- **Rotate token**: the running server switches to the new token immediately. When the token is set by `--token` or `PEACH_TOKEN`, or this startup has no token, it returns 409; it also returns 409 when access settings can't be read. The new token `token` appears only in this one response (`Cache-Control: no-store`), along with the access mode `mode` and the number of other devices signed out `signed_out`. The `api_token` in configuration reads gives only `rotatable`, `reason`, and `paired`, and doesn't echo the token.
- **Certificate**: `/api/configuration/certificate` returns the local CA's SHA-256 `fingerprint`, expiry date `not_after`, download path, and QR code: `phone_url` is a download URL with a 10-minute signature, and `qr` is the module matrix. Without an HTTPS server or a CA, it returns 404, and `certificate` in configuration reads is null. `peach-local-ca.crt` serves only the CA's public certificate, and no private key ever goes through it. With a valid signature `k`, it doesn't require sign-in; an invalid or expired signature returns 403, and without a signature it requires sign-in.
- **Client update status**: `/api/client-updates` requires sign-in (not local access), and returns the running version and build marker, release check results, install status, userscript version, automatic repair status, and startup migration status (in progress, it carries the stage `stage`, and the backup stage also carries a percentage `progress`), without triggering external checks. Repair retries and review records are local only; without review records, it returns 404.

### AI

| Method | Path | Purpose |
| --- | --- | --- |
| GET, POST | `/api/ai-library/connections` | AI service connections |
| POST | `/api/ai-library/connections/verify`, `…/models` | Verify a connection, read the model catalog (read-only) |
| POST | `/api/ai-library/openai/oauth` | Start ChatGPT subscription authorization |
| GET, POST | `/api/ai-library/prompts`, `/api/ai-library/custom-tasks` | Task prompts and custom tasks |
| POST | `/api/ai-library/search-plan` | Turn natural language into filter conditions |
| GET, POST | `/api/ai-library/assets/{asset_id}` | Read a work's AI results; start a translation or tagging task |
| POST | `/api/ai-library/assets/{asset_id}/approve` | Accept a candidate |
| GET | `/api/ai-library/usage` | Requests and tokens recorded by Peach, summarized by date and service |
| GET | `/api/ai-library/account-usage` | Provider account usage |

The server reads organization usage with the environment variable `OPENAI_ADMIN_KEY` or `ANTHROPIC_ADMIN_KEY`; DeepSeek reads the current balance with the connected API key; ChatGPT subscription quota can be viewed only on the official usage page. For the design of connections and tasks, see [ADR-0180](../adr/0180-ai-library-tasks-and-official-connections.md).

## Response headers of media endpoints

Media endpoints such as `/stream`, `/follow-stream`, covers, and images don't follow the JSON conventions; each returns media content. Shared security rules:

- The remote media proxy rejects HTML, SVG, XML, and content with no declared type; ordinary media and HLS playlists use a passive response policy. Old disk caches are also type-checked; cached bytes can be reused, but the browser must revalidate with the origin.
- Image responses and their 304s carry CSP `sandbox` and `nosniff`.
- The first time a browser gets an HTML page under the current media policy, it receives a cache-only `Clear-Site-Data`; a policy cookie prevents repeated clearing, and sign-in and preferences aren't affected. Browsers that don't support this response header need to clear old site caches manually.
