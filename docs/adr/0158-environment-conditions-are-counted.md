<!-- translated-from: docs/zh-CN/adr/0158-environment-conditions-are-counted.md sha256:fb298e35b2dc -->

# ADR-0158: Environment conditions are only counted, without locating events

**English** · [简体中文](../zh-CN/adr/0158-environment-conditions-are-counted.md)

- Status: Accepted
- Date: 2026-11-12
- Related: ADR-0110, ADR-0132, and ADR-0157

## Context

Technical diagnostics used to distinguish only two kinds: code defects uploaded a locating event and were counted, and everything else stayed entirely on the local machine. Environment conditions such as a drive going offline, missing or damaged media, a full disk, media tool timeouts, and a busy database were also discarded entirely, so the maintainer couldn't see how common they are across platforms and deployment methods, and couldn't judge whether the product should handle them.

The same filtering also undercounted in two places: new diagnostic keys from the 21st of the day on were discarded entirely, and count logs only carried the exception type, which couldn't be matched to a code location.

## Decision

### Three kinds of handling

| What happened | Handling |
| --- | --- |
| Code defect | One locating event uploaded per instance per version, with all occurrences in the count log |
| Environment condition | Counted only, with a fixed `condition` category and code location, and no locating event uploaded |
| User action and normal control flow | Neither sent nor counted |

The values of `condition` are fixed as `sqlite_io`, `sqlite_busy`, `disk_full`, `io_error`, `media_volume`, `missing_media`, `permission_denied`, `invalid_media`, and `timeout`. Database conditions are determined by the `sqlite_errorname` prefix, and the rest only in the media step, using the same criteria as the rules that used to keep them local. Count samples only have the system, Python, architecture, step, and category, plus the type of the caught exception and the innermost Peach stack frame, without error codes, paths, or original text.

Cancellation, disconnection, pausing, mutex and file lock wait timeouts, unsupported selectors, 4xx, and logs below error are still not sent. Source cooldowns and failures, metadata provider failures, httpx timeouts, unavailable browsers and challenge pages, and 502, 503, and 504 returned deliberately by routes aren't counted this time and stay local; they'll carry a source dimension and be decided separately.

### Aggregation

Environment conditions are first accumulated in process by diagnostic key and merged into `state/remote-reporting-frequency.json` at a 60-second scheduled check or on normal exit, so a dropped drive doesn't write the file on every occurrence. Count-only rows carry a `count_only` marker, are skipped when backfilling first events, and don't use the daily quota of 20 new diagnostic keys.

When a failure's new diagnostic key exceeds the day's 20, it's registered as a count-only row with the same coarse sample as environment conditions, and its occurrences go into the count log as usual; the next day, the failure's full sample can be registered again and a locating event uploaded. At most 100 new count-only keys are registered per day, and in-process accumulation is also capped at 100 keys, beyond which nothing more is counted.

### Count logs

Count logs add `code_location` (`文件:函数`) and `code_line`, taken from the innermost Peach stack frame in the caught exception; they're omitted when there's no Peach stack frame. Count logs for environment conditions also carry `condition`.

## Impact

- "Failure type, code location, and occurrence count" in the consent text already covers counting environment conditions, so no new data category is added and no renewed consent is needed; `FIELDS["errors"]` adds a sentence saying environment conditions only report the category, code location, and count.
- A forced exit loses in-process accumulation not yet merged, consistent with the existing best-effort delivery of count logs.
- The receiving end can sum `occurrence_count` grouped by `condition` to get the number of occurrences of each kind of environment condition.
