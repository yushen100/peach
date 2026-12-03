<!-- translated-from: docs/zh-CN/dev/DIAGNOSTICS_INTERNALS.md sha256:91495a0986d3 -->

# Diagnostics implementation

**English** · [简体中文](../zh-CN/dev/DIAGNOSTICS_INTERNALS.md)

This document is for contributors who change Peach's diagnostics, logging, remote reporting, and telemetry code: where evidence is produced, the format and limits of the diagnostic ZIP, the implementation constraints that startup diagnostics, remote diagnostics, and telemetry must follow, and which faults are sent and which stay on the local computer. For the switches users see, what gets sent, and local records, see [Diagnostics and data sharing](../guide/DIAGNOSTICS.md); for export steps, see [Troubleshooting](../guide/TROUBLESHOOTING.md); for receiver configuration and queries, see [Telemetry and feedback backend](../maintain/TELEMETRY_BACKEND.md). For project terms, see the [Glossary](GLOSSARY.md).

For the decisions, see [ADR-0109](../adr/0109-opt-in-diagnostics-and-population-research.md) (opt-in diagnostics and population research), [ADR-0110](../adr/0110-recommended-diagnostics-choice.md) (the recommended diagnostics choice), [ADR-0132](../adr/0132-diagnostics-counts-via-logs-and-sessions.md) (counts via logs and sessions), [ADR-0157](../adr/0157-diagnostic-instances-and-research-receipts.md) (instance identifiers and research receipts), and [ADR-0158](../adr/0158-environment-conditions-are-counted.md) (environment conditions are only counted).

## Outputs and classification

All outputs share the same collection and classification functions. Each output only takes the fields it needs for its purpose and doesn't reclassify the same fault on its own:

- `reporting_identity`: program, build, and host scale.
- `diagnostic_exceptions`: structured error codes for exception chains and media failure categories.
- `diagnostic_context`: normalized browser, playback, and runtime state.

| Output | Scope |
| --- | --- |
| Local logs | Redacted exception chains, error codes, browser and playback context, request arrival, and response media types |
| Diagnostic ZIP | Bounded evidence gathered from local logs and the current runtime state; keeps collection failures and "not obtained" states |
| Remote technical diagnostics | Only projects declared code locations, build identity, structured error codes, and fixed failure categories; detailed browser and playback context stays local |
| Version statistics, population research, feature usage statistics | Reuse the program and build identity, and each follows its own rules for fields, switches, and frequency |

Normal cancellations, cache fallbacks, source misses, and task mutual exclusion keep their own states and aren't treated as faults.

## Evidence chain

| Stage | Persistent evidence |
| --- | --- |
| Startup, CLI, tray | Exception hooks are installed before configuration and optional dependencies load. The main thread, background threads, unraisable exceptions, asyncio, and warning/error logs are written to `errors-<PID>.log`, and native crash stacks that Python can capture are written to `crash-<PID>.log`. If the log directory isn't writable, `Peach/logs` under the system temporary directory is used. Startup failure records for the Windows standalone package include the name of the failed API and the system error code |
| HTTP requests | Unhandled exceptions and HTTP 5xx record the traceback, method, route template, status code, and `error_id`; the `X-Peach-Error-ID` response header links to the record. Request parameters, bodies, and authentication headers aren't collected. When an endpoint rejects a page action with 400, the reason is written to an `http-request` record in `errors-*.log` and stays local |
| Background tasks | Exceptions record the task key, job/run number, thread, and traceback; operations that explicitly return failure record the failure message; pause, mutual exclusion, and cancellation follow the task protocol |
| Frame extraction, tiling, probes | Keep exit code, timeout, sample position, duration, tool origin, color retries, and bounded stderr; `media-probe`, `preview`, `frame-capture`, `frame-tile`, and `library-preview` cover the entry points |
| Image validity | Pillow fully decodes the image to confirm it; small solid-color JPEGs are acceptable, while fragments, non-zero exits, and stale output don't count as successful generation |
| External sources, downloads | Authorization, rate limiting, cooldown, and misses use the source's own states; unexpected failures use exception logs and task [receipts](GLOSSARY.md). The ZIP includes source health status and time; raw source responses stay local |
| Follow checks, media proxy | `follow-check` and `follow-media` events record the source, item ID, failure stage, operation, and the upstream status code when available; media events distinguish the post's source from the resource's source. URLs, credentials, and private paths are redacted, upstream response bodies aren't recorded, and remote fields aren't expanded |
| Updates and rollback | Install and rollback failures keep the traceback; the ZIP includes startup preparation, update state, source update logs, tray restart logs, and recent migration logs |
| Tunnel | The ZIP includes `cloudflare-tunnel.log` and redacted runtime state |
| Browser | Saves the message, stack, script file name, line and column, page, and browser identity; query parameters don't go into page fields |
| Media tools | The report checks the actual version, executability, and the AV1 software decoder. Tool failures keep their error classification (missing media, permissions, free disk space, invalid media, decoder unavailable), and path redaction doesn't affect classification. `/healthz` only does a lightweight path check and doesn't run external tools |

The complete list of library processing issues is in `state/library-processing-<job_id>.issues.jsonl`. When an error happens, the underlying evidence must actually be recorded: a generic issue list can't recover a discarded FFmpeg error, and a failure without its original record can only be retried to gather evidence.

### Browser error endpoint

`POST /api/diagnostics/client-error` requires same origin. The local computer running Peach (including the first-run setup page and the sign-in page) can report directly; other devices must be signed in. The request body limit is 16 KiB. The same browser environment is recorded once per minute; the environment snapshot is separate from the budget of 20 errors per minute, so frequent refreshes don't use up error slots. An `AbortError` from an intentionally canceled request doesn't create a record.

### Origin check for write requests

Write requests rely on the browser-set `Sec-Fetch-Site: same-origin`; `cross-site` is always rejected, and anything else compares `Origin` with the local or tunnel address. When the comparison doesn't match, whether or not the request is allowed, an `origin-mismatch` record is written to `errors-*.log`: protocol, host category (loopback, private network, public network, or host name), port and whether each part matches, `Sec-Fetch-*`, whether forwarding headers are present, and the User-Agent. The raw `Origin` and Host aren't recorded. Only one record is written per shape per minute.

### Time zones and access logs

- The log field `at` uses UTC. `server_timezone` records the service host's time zone name, UTC offset, and local time with offset; the browser's `timezone` and `utc_offset_minutes` record the accessing device separately. Offsets are positive east of UTC, so UTC+8 is `480`. Don't substitute the service host's time zone for the client's. When the time zone name is not obtained, keep the offset, local time, and read failure state, and don't fill in a guessed value.
- Access logs keep known media routes, API routes, HTTP version, and status code; the entire URL query string is removed and unknown paths are hidden. `206` only means a range response was sent; it doesn't prove the browser finished decoding.

## Diagnostic ZIP

`src/peach/support_bundle.py` generates the ZIP; `src/peach/diagnostics.py` generates the check report for both `peach doctor` and the local API.

### How it's generated

| Entry point | Behavior |
| --- | --- |
| `GET /api/diagnostics/bundle` | Returns regular logs and the diagnostic summary directly |
| `GET`/`POST /api/diagnostics/exports` | Generates a diagnostic report or fetch log in the background; progress is shown from the candidates and source snapshots actually read |
| `POST /api/diagnostics/exports/{job_id}/cancel` | Cancels and cleans up unfinished output |
| `GET /api/diagnostics/exports/{job_id}/download` | Only accepts the identifier of the currently completed task |

- The endpoints keep the sign-in and local administration checks, and write requests check same origin. Desktop deployments only allow local downloads; Docker deployments allow signed-in clients on private networks and reject proxy forwarding.
- The background task state is `idle`, `running`, `cancelling`, `complete`, `cancelled`, or `failed`. Generation and ZIP merging write to temporary files in chunks; regenerating reclaims the previous output of the same manager; after a service restart, you need to generate again.
- A regular diagnostic report automatically merges the detailed fetch log if it is no larger than 100 MiB compressed; above that limit, it keeps the summary and suggests exporting by code separately. A fetch log accepts up to 20 codes, or reads recent videos if left empty. It includes source fields, candidates, current ownership, and review decisions, and only reads existing metadata. Automatic error evidence only attaches the fetch summary.
- `Peach.exe --diagnostic-report [target file]` in the Windows standalone package and `python -m peach.support_bundle [target file]` from source save the report directly without starting the service, and don't overwrite existing files.

### Directory structure

- `report.json`: system and version information, check results, media tool capabilities, source health summary, startup diagnostics, and file collection receipts. On Windows, `runtime.windows_browsing` records the system proxy switch, whether local addresses are bypassed, and the program identifier of the default browser, but not the proxy address; `recent_origin_mismatches` lists the request shapes of the 8 most recent origin check mismatches.
- `logs/<directory number>/`: tray, service, restart, first scan, source update, tunnel, error, and crash logs; fixed logs include recent calendar-month segments.
- `processing/`: library processing state and recent issue lists, startup preparation, automatic updates, standalone package updates, and tunnel state.
- `updates/`: recent update migration logs.
- `covers/`: per-code cover processing results from the discovery page (`feed-cover-attempts/<code>.json`) and metadata task state; the metadata cache itself stays local.
- `scraping/`: source summaries, plus field candidates, ownership, and source snapshots that fit within the merge limit.

### Read limits

- Each log file reads at most the last 96 KiB. At most 8 error logs, 4 crash logs, 8 processing issue lists, and 2 migration logs are read, and cover processing results take the most recent 500 by modification time. Log retention follows the "Retention" setting and calendar-month segments.
- JSON state files are read in full up to 16 MiB and redacted by field after parsing. Each file exports at most 96 KiB. When it needs to shrink, the task identifier, state, stage, and counts are kept first, then steps, issue previews, and other fields are added. After shrinking, collections keep at most the first 20 items, text at most 4000 characters, and nesting at most 8 levels; if it still doesn't fit, the number of collection items keeps shrinking.
- JSONL issue lists read the last 96 KiB and only export recent records that parse completely; a truncated first record, corrupted records, and records that exceed the size limit after redaction aren't exported. Partial lines still being written don't enter the report.
- Truncation and read failures go into the collection receipt; a single unreadable file doesn't affect other evidence.

The `logs` list in `report.json` records `source_bytes`, `exported_bytes`, `status`, and `truncated` for each file. JSON field shrinking is marked `projected`, and records the number of top-level fields left out, `omitted_fields`, and the original sizes of collections among the first 64 top-level fields, `collection_counts`; top-level arrays use `collection_count`. JSONL uses `skipped_records` for the number of records within the read range that weren't exported, not counting a truncated first record. The states in the table below are only recorded in the list; no empty files are generated.

| List state | Meaning |
| --- | --- |
| `included` | Valid content was exported; see `truncated` and `projected` for whether it was shrunk |
| `empty_json`/`empty_jsonl` | The JSON is blank, or the JSONL is zero bytes |
| `unreadable_json`/`invalid_json_shape` | The JSON can't be parsed, or its top level isn't an object or array |
| `json_size_limit`/`json_depth_limit` | The JSON exceeds the full read limit, or nesting is too deep during parsing or redaction |
| `json_projection_limit` | Valid content still can't fit within the limit after field shrinking |
| `no_complete_records` | There are no complete exportable records within the JSONL read range |

### Redaction

- The ZIP doesn't include the database, configuration files, private keys, sign-in cookies, or media files.
- Paths, URLs, addresses, credential fields, and credential values on command lines are redacted, and so are dictionary keys: keys of the form `<asset ID>:<path>` keep the ID prefix, and keys that become identical after redaction get a suffix such as `#2`. Media names and `path` fields in processing records are hidden entirely, keeping only the asset ID, so no library inventory leaks out.
- It doesn't include local fault aggregation samples or research details; it does include remote transmission receipts.
- The default logs for fault injection tests are written to the test process's temporary directory.

### Local diagnostic snapshot

Downloading from the Diagnostics page carries the current browser snapshot; tray and CLI exports extract recorded browser and playback context from recent error logs. Browser environments that weren't recorded are marked `unavailable`, which can't be used to conclude that a browser or encoding is unsupported.

| Scope | Fields |
| --- | --- |
| Program and system | Program version, distribution method, frozen build commit and time, source checkout commit, Python, OS version and Windows edition type, architecture, process relationships, logical core count, memory tier, active thread count, and versions of SQLite and key runtime dependencies. A source commit doesn't prove that the running process has loaded that version |
| Configuration and storage | Listen address category and port, hosting method, sync and tunnel switches, whether a proxy environment exists, data disk total and free space, presence of runtime directories, and media preview and playback acceleration preferences |
| Browser | User-Agent, client hint brands, full version, platform version and architecture, language, time zone, secure context, online status, cookie and local storage availability, viewport, pixel ratio, touch points, logical core count, memory tier, and readable WebGL vendor and renderer; detailed client hints wait at most one second, and when restricted or unsupported the reason is kept |
| Playback capabilities | Declarations from native `canPlayType()` and MSE for H.264, HEVC, AV1, VP9, AAC, AC-3, and Opus; whether MediaSource and MediaCapabilities exist. Capability declarations don't prove that specific media can be decoded |
| Playback failures | Native error code and reason, network and ready state, playback position, duration, dimensions, buffer, playback settings, source protocol, same-origin status, and the status, duration, and bytes of the last eight media requests |
| Server-side playback | Media request arrival records, Range, playback plan, the media type actually declared in the response, cached codec and pixel format, duration, file generation, hardware policy, and existing probe results; diagnostics don't read media separately or trigger transcoding |
| Checks and tasks | Database and migration state, access protection, port state, recent failed task IDs and times, redacted mount state, source health state, and processing, update, and delivery receipts |

Browser and playback context is only written to local logs and never goes into remote reporting. Records have a field allowlist and a size limit, and the summary holds at most eight browser snapshots and twenty playback records. Requests that didn't complete don't appear in Resource Timing, so you need to combine them with server-side arrival records. Tool unavailable, storage read failure, capability API unsupported, and not yet probed each keep a separate state.

## Startup diagnostics

`src/peach/startup_diagnostics.py` records each startup stage, its duration, and the counts from the first mount check. A record is kept when startup fails, is interrupted, takes longer than 30 seconds, or detects a mount problem; results are also kept for automatic recovery after the tray exits abnormally, verification after an app update, and startups requested by scripts. An ordinary successful startup doesn't replace the previous diagnostic. Records are stored in the current instance, and `report.json` includes the same state, stages, and counts.

When a script or workflow finds a problem that needs to be reproduced, or this round really needs to verify startup, it can request that the result of the next startup be kept:

- `peach doctor --startup-diagnostics workflow_probe`; the same option also accepts `restart_recovery`, `update_verification`, and the read-only `status`.
- Pass `PEACH_STARTUP_DIAGNOSTIC_REASON=workflow_probe` in the environment of the startup command.
- In Python, call `startup_diagnostics.request(state_dir, "workflow_probe")`.

## Implementation constraints for remote diagnostics

### Choice and identifiers

- The choice is saved in `state/remote-reporting.json`, not in the database. Without a record, both options default to on; a saved off keeps taking effect; a corrupted record, or one with only one option on, never sends.
- Turning diagnostics on while running starts the background check immediately without a restart. After turning it off or choosing again, queued events are rejected by consent generation and uncommitted aggregates are cleared. When no usable transport is available, the local receipt is explicitly `failed` rather than staying at `queued` indefinitely.
- Turning it on generates a random `diagnostic_instance`, saved in the choice file, which links daily check-ins, error events, and count logs; it is deleted when turned off, and a new value is generated when turned on again. Research uses a separate `research_instance`.
- Default diagnostics don't include the research instance identifier, the collection, storage, or playback activity.

### Event fields

- `purpose` distinguishes `version-statistics`, `technical-diagnostics`, and the research channel's `population-research`.
- `environment` only accepts `production`, `development`, and `test`. The standalone package and ordinary source deployments default to `production`, and Git [worktrees](GLOSSARY.md) default to `development`; you can set it with `PEACH_REPORTING_ENVIRONMENT`. `runtime` is `packaged` or `source`; `dist` uses the build commit; local directories, host names, and free-text identifiers are never sent.
- Browser faults also carry `client_browser`, `client_browser_major`, and `client_os`: the brand, major version, and OS family.
- Exception chains are stored the Sentry way, cause first and outer exception last, with each layer keeping its own frames. Framework frames are only accepted from `asyncio`, `anyio`, `starlette`, `httpx`, `sqlite3`, and `urllib3`, and only the module and code location are projected; log entries still require a Peach frame.
- SQLite faults carry the integer error code and the `SQLITE_*` error name; when it can be determined, they carry a fixed category such as missing table, missing column, locked, read-only, corrupted, or can't open, without SQL, table names, column names, or the raw error text.
- Media faults extract a fixed category before path redaction, and the stderr carried by subprocess exceptions also takes part in classification.
- When the same exception instance with the same traceback is observed by several evidence entry points, it is counted once; when the same instance is re-raised and forms a new traceback, it is counted again. A browser error without a stack can still be located if it provides an official bundle file name and positive integer line and column; generic errors missing this evidence stay local.

### Counts and quotas

`src/peach/diagnostic_frequency.py` manages diagnostic keys, quotas, and counts; the code is authoritative for the constants.

- `diagnostic_key` is computed from redacted technical fields and includes the version, but excludes HTTP error IDs and technical instance identifiers, so the same code fault matches across instances.
- A new diagnostic key uploads one locating event immediately within the quota. All occurrences are merged into a count log every 6 hours, when the UTC day changes, or on normal exit. The log carries `count_schema=2`; `occurrence_count` is an integer increment and `occurrence_day` is the actual UTC date of occurrence. `code_location` (`file:function`) and `code_line` come from the innermost Peach stack frame in the captured exception, and are omitted when there is none.
- Each machine registers at most 20 new diagnostic keys and uploads at most 5 first events per day. First events beyond the quota are postponed to a later check or the next day, while the statistics date stays the actual day of occurrence. New keys beyond 20 are registered as count-only using a coarse sample down to the code location; at most 100 count-only new keys per day. Environment conditions don't take up the 20 slots: they accumulate in process first and are merged into the aggregate file at the 60-second timed check or on normal exit.
- The tray and child services share a file lock and the aggregate file `state/remote-reporting-frequency.json`, which stores technical samples, whether first events have been uploaded, the day's cumulative count, and the committed count; historical logs aren't read. A diagnostic key expires after 7 consecutive UTC days without recurring, and uploads one event again if it recurs.
- First events and count logs are first marked as sent in the aggregate file and handed to the SDK only after the write succeeds. If the aggregate file can't be written (for example, the disk is full), nothing is sent this round, so that each occurrence isn't resent as a first event. When the SDK queue rejects counts, the day's occurrences return to pending; rejections across a day boundary and explicit whole-batch rate limiting keep the counts and the original day of occurrence, and are resubmitted after at least 6 hours. Connection failures whose receipt can't be confirmed aren't retransmitted, to avoid double counting.
- Write-back failures, server-side drops, forced exits, lock contention, or exceeding retention limits can all cause gaps in the statistics; daily quotas, turning uploads off, network outages, and filtering also cause missing observations.
- Version statistics send at most one log and one daily check-in session summary per machine per UTC day, attempted at startup and periodically in the background of resident processes. Memory takes the nearest common capacity tier, and Docker's OS version comes from the kernel.

### Delivery receipts

`state/remote-reporting-delivery.json` stores the local receipt for the last batch of each technical purpose, and `remote_reporting.delivery` in the configuration API provides the same redacted state. Locating events use the `errors` receipt and count logs use the `counts` receipt, recorded separately.

| State | Meaning |
| --- | --- |
| `queued` | About to be enqueued |
| `accepted` | The transport got HTTP 2xx; this doesn't guarantee the receiver keeps it long term |
| `failed` | Explicitly rejected, or blocked by the local queue or rate limiting |
| `unknown` | No reliable result was obtained; a network error may also happen after receipt. HTTP 2xx with rate limit headers is treated as unknown |

Receipts don't store the server response body, request URL, or payload; receipts from old events and old consent versions can't overwrite the current record. The settings page only shows the most recent send date, and queued or failed states don't overwrite an earlier date.

### SDK and transport

- Peach uses a pinned version of the official `sentry-sdk`. Without a DSN, no client is created. The SDK's automatic framework integrations, its own log and session collection, performance tracing, and metrics are all turned off, and collection of user, request, source file context, and local variables is explicitly turned off; the SDK's internal logs don't go into the remote hook.
- Version statistics, count logs, and session summaries are assembled by Peach with the SDK's `Envelope`, `Item`, and `PayloadRef`, and sent through the same transport. Counts go through logs instead of metrics because log entries can carry the same diagnostic key and allowlisted tags as error events.
- The transport layer narrowly overrides `HttpTransport._send_envelope`: right before sending, it rechecks the local consent version and removes local transport metadata. `reporting_transport` reuses `_handle_response`, `_handle_request_error`, and the queue drop callback to get the HTTP status. These are all internal interfaces of the pinned version: **upgrading `sentry-sdk` must pass regression tests with real SDK envelopes and simulated HTTP.**
- Both Sentry channels disable underlying HTTP retries and redirects, keeping a bounded number of sends and the DSN's receiving scope.
- Install helper processes, and the `media-read` and `local-image` subprocesses that the standalone package launches to read media, only gather evidence locally and don't initialize a remote client; read failures are classified by the parent process.

### Test isolation

- The standard test entry point turns off telemetry for its own process and passes `PEACH_REPORTING_TEST_MODE=1` to subprocesses, which blocks real outbound traffic on every channel at the final HTTP request boundary; an in-memory receiver can still verify the final payload.
- Regression tests use a temporary Peach data directory and the SDK's in-memory receiver.
- Desktop artifact acceptance explicitly turns off version statistics and error uploads in a temporary data directory and keeps them off in the first-run submission, so synthetic tests don't enter production telemetry.

### Windows connection teardown

Connection reset teardown in the Windows Proactor (`winerror` 10054, 10022) and clients that disconnected before accept (`winerror` 64) only write local records and aren't reported remotely. After an accept failure, `peach serve` listens again on the original address; if rebinding fails, it reports with `classification=accept-listener-lost` and exits the service in an orderly way, and the tray starts it again. This part depends on the private object protocol of the CPython 3.14 asyncio Proactor (`_sock`, `_server._detach`, `_called_connection_lost`, and so on): **when you upgrade Python, verify resource closing, double closing, and teardown failures with real sockets and `asyncio.Server`.** The handler code in `src/peach/` is authoritative for the recognition conditions.

## Remote error filtering

Filtering is based on structured state and the actual exception inheritance, not on raw error text, arbitrary classes with the same name, or a blanket filter on all network exceptions. It covers the exception hooks, logs, background tasks, sources, HTTP, media, browser, startup, and update entry points.

| State | Local and remote handling |
| --- | --- |
| Task cancellation, pause, mutual exclusion, billing and disk policy limits | Keep the local exception and task receipt without using the error upload quota; file lock wait timeouts are treated as mutual exclusion too |
| SQLite disk and locks | `SQLITE_IOERR*` and `SQLITE_FULL` are disk or file system conditions, and `SQLITE_BUSY` and `SQLITE_LOCKED` are lock contention that gets retried; all are only counted (`sqlite_io`, `disk_full`, `sqlite_busy`). Other SQLite errors are still reported |
| Source cooldown, action budget, authorization, misses, explicit temporary failures | Reuse source exceptions and classification and keep local state; source parse errors and unknown failures are still reported |
| HTTP client errors | Recognize direct status codes, httpx responses, and urllib `HTTPError`; 4xx stays local and unclassified 5xx is still reported; `0` isn't treated as an HTTP status code. httpx connect and read timeouts mean the source is temporarily unavailable and stay local |
| Upstream unavailable returned deliberately by a route | 502, 503, and 504 that a route returns deliberately with `HTTPException` stay local; 500 from an unhandled exception is still reported |
| Warnings and retry logs | Logs below error stay local; error/critical with a Peach stack are reported |
| Media input and environment conditions | Bad media (including tools reporting `Invalid argument`), read/write errors (`Input/output error`, `EIO`), the disk or network volume holding the media going offline (`ENXIO`, `ENODEV`, `ENOTCONN`, `ESTALE`, and so on), missing input (including files on SMB shares), permissions, space, and timeouts of media tools or read subprocesses are only counted, with categories `invalid_media`, `io_error`, `media_volume`, `missing_media`, `permission_denied`, `disk_full`, and `timeout`. A subprocess write-back failure after the reader timed out and left doesn't count as a fault. A missing tool executable, missing decoder capability, and unknown technical errors are still reported; preview prerequisites keep their hints and retryable issue items |
| Whole-file transcoding | `TranscodeUnavailable` carries bounded tool evidence and the exit code from the last attempt, and keeps the process start exception chain; remotely, only the structured exit code and the recognized `media_failure` category are sent. Deliberate cancellation stays local, and timeouts and recognized media input conditions are only counted |
| Browser cancellation and extensions | An `AbortError` from deliberate cancellation doesn't create a record; if the backend receives that type, it still only writes locally. Extension URL frames aren't uploaded; Peach script frames with build parameters keep their line and column positions |
| Client disconnects midway | File responses stop sending after a disconnect; Starlette's `ClientDisconnect` stays local and isn't treated as a server fault |
| Startup, CLI, tray, updates and rollback | Unhandled technical faults are still reported; install helper processes only diagnose locally |
| SDK, logs without stacks, and opaque browser errors | Problems in the SDK itself aren't reported recursively; logs and browser errors without a Peach code location stay local |
| System folder dialog | When the platform doesn't support it, local state is kept; on supported platforms, a launch failure goes into technical diagnostics |

Count logs for count-only environment conditions carry a fixed `condition` category and code location, without error codes, paths, or raw text. Plain-text failure receipts of background tasks stay local; unexpected failures with an exception chain can be sent.

## Feature usage statistics

Implemented by `src/peach/product_usage.py` and `src/peach/posthog_reporting.py`; for how things are counted, see the [user documentation](../guide/DIAGNOSTICS.md#feature-usage-statistics).

- The local computer aggregates attempts, successes, and failures by the UTC day the result occurs, version, and feature. When full processing selects both stages, both record the same task end state.
- PostHog receives one `peach_feature_usage` event per group, containing the statistics date, version, runtime environment, feature, and counts. The event uses a separate random install identifier, with person profiles and IP geolocation turned off.
- A day that hasn't ended keeps accumulating locally, and pending data covers at most the past seven days. Receipts distinguish fully accepted, partially accepted, failed, and not obtained; when the result is unknown, nothing is resent.

## Collection and taste population research

Implemented by `src/peach/library_sharing.py` (consent, transport, and receipts) and `library_research` (local projection). The upload format is marked by `SCHEMA` and the consent scope by `CONSENT_SCHEMA`; the code is authoritative for the current values. When you expand data categories or purposes, bump `CONSENT_SCHEMA` and obtain consent again; format adjustments and narrowing fields within the existing scope keep the saved choice. For the projection boundaries, see [ADR-0112](../adr/0112-complete-library-sharing.md) and [ADR-0113](../adr/0113-population-library-projection.md).

### Consent and preview

- The server validates a one-time preview credential generated by the current process and valid for 10 minutes, the consent value, and the field version.
- A large preview shows the first 24,000 characters in a code block, and you can copy or download the complete local JSON. After consent, the preview description, data preview, and consent box collapse, and the preview entry can still be reopened.
- Preview and background collection only read the database; they don't read browsing history or bookmarks, and don't write the preference cache.

### Upload format

The attachment `peach-library-taste.json.gz` losslessly compresses the following JSON:

- `schema`, `peach`, `period`: field version, Peach version, and UTC calendar week.
- `library`: one entry per canonical video ID. When user signals exist, it carries rating, like, dislike or watched, watch later, cumulative play count, watch ratio, and manual tags. Videos without feedback send only the ID, for counting collection coverage across deployments; entries without an ID don't enter the per-video list.
- `preferences`: performers, creators, labels, series, manual tags, five-year release periods, and duration bands, all grouped locally. Each group contains `name`, plus, where corresponding collection items exist, `works` (deduplicated videos with IDs) and `uncoded` (entries without IDs). Each of the two scopes contains `collected`, `liked`, `disliked`, `watched`, and `ratings` (a histogram mapping 0–100 ratings to counts), which must not be added together as a video count. [Entities](GLOSSARY.md) the user actively favorited also get `favorite: true`. Explicitly registered male actors don't take part in person preferences. Duration bands `0`–`3` are under 30 minutes, 30–90 minutes, 90–150 minutes, and 150 minutes or more.
- `coverage`: `active_files`, `coded_files`, `coded_works`, `uncoded_items`.
- `capacity`: read only from the local daily storage aggregates for the last 7 and 30 days: the number of days actually observed, current and peak usage of data and cache, observed positive growth, cache cleanup volume (bytes actually cleaned up automatically and manually, excluding backups and logs), plus playback active days and the number of days covered by activity records. Units are bytes, and values not obtained are `null`. Without a comparison sample, positive growth is `null`; the first storage value obtained isn't treated as growth. Playback activity comes only from explicit playback starts in the collection or follow pages. Dates before the first playback record don't count toward activity coverage, and missing records aren't filled in as 30 days.

Merge rules:

- Manual tags take visible `web-user` evidence and actively favorited tags, limited to the canonical content names in `genre_taxonomy.CONTENT_GENRES`; custom notes stay local.
- Files with the same ID merge into one video: like and watch later take the choice from any file; play counts add up; the watch ratio takes the largest of the saved watch ratio, the furthest playback position, and the cumulative playback duration ratio, capped at 1; feedback takes the most recent explicit mark.
- Ratings stay on the 0–100 scale, and empty values and 0 don't count. Different valid ratings on different copies are averaged, and each video contributes only one rating per snapshot.
- URLs, absolute paths, and credential-like strings in tags and canonical names are redacted. `research_instance` is an event tag and isn't added to the per-video list.

### Sending rules

- Only when valid consent and a separate receiver both exist does the background read collection details and initialize the research transport.
- A snapshot must include publicly coded videos, preference groups, or storage/playback activity aggregates that have been obtained. If there's nothing to analyze, it's recorded as `waiting-data` and rechecked every hour without using the weekly send opportunity. Failures before collection, compression, or enqueueing can be prepared again.
- Each machine passes the final send check at most once per UTC calendar week, reserved across processes with the same file lock; choosing consent again doesn't reset the weekly limit. Once actually sent, whether it explicitly fails or the result is unknown, sending stops for that week, and historical snapshots aren't backfilled.
- The raw JSON limit is 100 MiB and the gzip attachment limit is 18 MiB; exceeding either rejects the whole snapshot. The gzip header contains neither the source file name nor the generation time. The transport only accepts fixed-purpose events, fixed-name attachments, and allowlisted fields, and the background rechecks the consent version right before actually sending.
- Turning it off invalidates queued records; when turning off, only the eligibility for one minimal, previously disclosed off-state send is kept. Research upload failures never recursively become technical diagnostic reports.

### Local state files

| File | Content |
| --- | --- |
| `state/library-sharing-attempt.json` | Snapshot receipt: `waiting-data`, `queued`, `accepted`, `failed`, `unknown`, `blocked`; `attempted` indicates whether the final send check has been passed. The receipt for the current consent and UTC week is provided through `last_attempt` in the settings API, including `snapshot_id`, raw and gzip byte counts, and a bounded failure reason |
| `state/research-participation.json` | Participation state: stable log ID, queue generation, whether the send check has been passed, and the last delivery receipt. A historically corrupted record shows `failed`, and no record shows `not-attempted` |
| `state/capacity-history.json` | Storage values for up to 90 UTC days, actual cleanup volume, and playback active days; corrupted and missing are expressed as `failed` and `unavailable` respectively, without clearing the original record or replacing failed values with zero |

Storage sampling reuses the sharing service's background loop. Only under valid consent, and only when the day's sample is incomplete, does it count the physical allocation of data and cache; it doesn't read media content or take part in the storage checks inside requests. Once both data and cache have been obtained for the day, `sample_due` returns that no full sample is needed. A research record that is not obtained doesn't block free disk space protection.

Participation state uses Sentry `log` entries in the research project and doesn't create daily error events or attachments. The state on the day it's turned on uses that day's single check-in opportunity, and after that it checks in at most once per UTC day. Log attributes are limited to `purpose=population-research-participation`, field and program versions, instance identifier, state, UTC date and week, the time of the last attempted check-in, and the log ID. When turned off, the local computer saves one minimal pending state (random research identifier, state category, field and program versions, UTC date, and check-in time), and stops sending after the background actually attempts it once. A queueing failure before the check can be requeued with the same log ID; an attempt that failed or whose result is unknown isn't retransmitted on the same day. Turning it off and on again replaces the research identifier, and the old consent's queue and late receipts can't change the new consent state.

## Browser source maps

The production frontend build generates JavaScript, source maps, and deterministic Debug IDs in `build/sentry/browser/`. The public `web/dist` only contains production JS/CSS, page routes don't serve maps, and the build plugin has telemetry and automatic upload disabled. Maintainers upload them when releasing; see [Telemetry and feedback backend](../maintain/TELEMETRY_BACKEND.md#uploading-browser-source-maps).
