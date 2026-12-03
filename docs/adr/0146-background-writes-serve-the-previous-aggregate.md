<!-- translated-from: docs/zh-CN/adr/0146-background-writes-serve-the-previous-aggregate.md sha256:eb5eb035eb4f -->

# ADR-0146: After background tasks write the ledger, pages get the previous aggregate first

**English** · [简体中文](../zh-CN/adr/0146-background-writes-serve-the-previous-aggregate.md)

- Status: Accepted
- Date: 2026-11-05
- Relations: Changes the invalidation rule of the `tables` branch of `WebContract.cached_until_changed`; for result versions, see `web_result_versions.py`

## Context

Catalog grouping snapshots, filter options, rankings, indexes, statistics, and shape lists are all cached by the versions of the tables they depend on (`cached_until_changed(..., tables=...)`). As soon as a version changes, the next reader recomputes on the spot and only gets a response after the computation finishes.

When background tasks write the ledger in batches, this rule keeps pages waiting. Measured in production on 2026-11-05: follow-up tasks such as filling avatars, filling aliases, and scraping commit every few seconds, so the stats page took 3 seconds to open the first time, and during the few minutes after a restart when scheduled tasks catch up together, the video list waited 13 seconds. The recomputation itself had already been trimmed once (parse results are memoized by input); what remains is SQL and aggregation, which can't be brought to zero.

These writes aren't something the user just did. The user won't notice seeing a newly filled avatar or alias on the page a few seconds late; they will notice waiting 3 seconds for the video list.

## Decision

**1. Distinguish foreground and background commits.** Thread entry points wrapped in `repository.in_background` count as background writers: background tasks (`BackgroundJob`), follow-up task scheduling (`FollowupRunner`), the cloud download loop, and push discovery. When they commit, `cache_bust` records `background_generation`; commits from other threads (request handling, tests, explicit `cache_bust`) record `foreground_generation`. Unwrapped threads all count as foreground and keep the existing recompute-on-the-spot behavior.

**2. The old value is served first only after background commits.** When the version of a key with `tables` changes, if there has been no foreground commit since the cached copy was computed, and this process has indeed had a background commit, that copy is returned first and a background thread recomputes it. A key already in flight isn't queued again. After a foreground commit, it still recomputes on the spot, so whoever wrote sees their own write immediately. Writes from outside the process (command line, ledger sync) don't go through commit notifications and also recompute on the spot. Keys without `tables` are cleared on every commit, so there's no old value to return, and they aren't covered here.

**3. Notify pages after the recomputed value is written back.** When a recomputation is written back, `cache_landed` goes up by one and is folded into every ledger result version key (`catalog`, `follow`, `discoveries`, `review`). When the page's result polling sees the version change, it fetches again and gets the new value. Without this step, after the last background write, the page would stay on the old value until the next write.

## Rationale

- The criterion rests on "who committed" rather than "who is reading": the same page must not wait while a background task is refreshing the ledger, and must also show results immediately after the user approves or renames something themselves; only the committing side knows which kind a write is.
- Marking background writers and defaulting to foreground: missing a background thread only means one less speedup and never delays the result of the user's action; marking foreground instead would make tests and read-after-write within a request get old values.
- One recomputation thread: recomputation is mostly a few seconds of CPU competing with requests in the same process; queueing them is friendlier to pages than recomputing concurrently.

## Consequences

- For a few seconds after a background task writes, the page first shows the previous copy, and switches to the new one automatically once the recomputation is written back.
- Each write-back makes each group of readings on the page refresh once; they mostly hit the cache, so the cost is a few lightweight requests.
- New background writing threads need to wrap their entry point in `in_background` to benefit from this rule; not wrapping is still correct, it just recomputes on the spot as before.
