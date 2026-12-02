<!-- translated-from: docs/zh-CN/adr/0134-feed-and-follow-checks-stagger-by-source.md sha256:dc4aea823cda -->

# ADR-0134: Subscription and follow checks come due per source, and source cooldowns are recorded only once

**English** · [简体中文](../zh-CN/adr/0134-feed-and-follow-checks-stagger-by-source.md)

- Status: Accepted
- Date: 2026-11-03
- Relations: Supplements the scheduling mechanism of point 8 of [ADR-0042](0042-feeds-discover-codes-not-files.md); dispatching backlog follow-ups still follows the scheduled pull, per [ADR-0097](0097-feed-check-dispatches-avatar-stock.md)

## Context

Users reported that once they had many subscriptions, subscription pulls and follow checks often hit rate limits or cooldowns: in the issue details in **Tasks**, a whole round said "the source is cooling down, try again later". A read-only check against the local ledger on 2026-11-03 found:

- **A failed subscription round has only one cause.** The two whole-round failures on 10-21 and 11-02 were both 1 "access denied" plus 10 "cooling down": the very first request got a 403 from JavDB, and no other task had asked JavDB in the hours before. The cause of the 403 was not obtained. The first cooldown tier is only 15 minutes, but all 11 sources were scheduled for the next round at "now + 6 hours".
- **The period drifts.** `feeds.settle` schedules the next pull at "the moment the pull finished + interval", and scheduling also ticks every 6 hours, so the next tick always comes a little before the source is due. Of the 18 scheduled pulls since 10-21, 4 pulled no sources at all, and those sources were actually pulled only every 12 hours. Sources added at the same moment always come due together on the same tick. Each round handles at most 20 sources, so with 100 subscriptions each source only gets its turn every 30 hours or more.
- **Follow checks check everything every hour.** A round over 105 sources takes up to about 14 minutes (837 seconds summed per source), and about 40% of them have their most recent item more than 30 days ago. Sources skipped because of rate-limit cooldown were recorded as `ok=False`, counted into "N sources failed to check", and also made the scheduling layer postpone the next round by a multiple.

## Decision

**1. Subscription sources schedule their next pull by phase.** Each source has a phase within its own interval window, determined by its id (golden ratio hashing). `feeds.next_fetch` takes the moment near "now + interval" that falls on this phase. The transition round's interval is between half and one and a half intervals, after which it settles at one interval and no longer drifts with pull times. The upgrade doesn't migrate data: existing sources are pulled together on the first tick as before, and each returns to its phase after the pull.

**2. Scheduling checks every 30 minutes for what's due.** `FollowUpdateScheduler` takes `tick_minutes`, and subscription sources use `feeds.TICK_MINUTES`; settings still show each source's period. Due sources are pulled first come, first served by `next_fetch_at`. A tick with no due sources doesn't start a task, so **Tasks** doesn't keep an empty row. Backoff after consecutive failures counts from this tick's interval.

**3. A source cooldown is recorded only once per round.** Before pulling, it checks whether the source this address belongs to is cooling down (`scraping_access.paused_until`). The item that hit the 403 in this round is recorded as a failure as usual, its `next_fetch_at` is scheduled for the end of the cooldown, and the reason adds the sentence "the other N sources are postponed until the cooldown ends". The other sources make no requests and don't enter the results; only their next time moves to the end of the cooldown, and their previous conclusion doesn't change. When the cooldown is already in effect from the start (caused by another task), the first source's row explains it, without sending a request. Running out of this run's budget (`SourceBudgetExhausted`) doesn't count as a source cooldown.

**4. Backlog follow-ups are dispatched every 6 hours.** In the scheduled rounds, codes newly discovered in this round are dispatched for metadata on the spot as before; retries of old shells, cover filling, backlog actresses missing avatars, and Wanted video retries are dispatched only once every `web_feeds.STOCK_INTERVAL` (6 hours) within a process. Manual checks aren't limited.

**5. Scheduled follow checks slow down by source activity.** The scheduled tick only checks sources that are due (`follow_check.due_for_check`). Sources whose most recent item (by publish time, or first-seen time if there isn't one) is within 7 days are checked at the interval in settings; 7–30 days multiplies it by 3, 30–90 days by 12, and older or empty sources are checked once a day; no tier is denser than the base interval. The criterion is relaxed by half a base interval to avoid drifting like subscription sources did. Manual checks, targeted checks, paging back, and the frozen batch being resumed aren't filtered by due time. No column is added; it's computed on the fly from `last_checked_at` and item times.

**6. Follow cooldown skips don't count as failures.** Sources not asked in this round because the site is in rate-limit cooldown return `status="skipped"`, don't enter the results, don't change `last_checked_at`, and come due on the next tick as usual. The round's result carries a `deferred` count.

## Rationale

- Both whole-round failures happened on the first request, so staggering couldn't have prevented them; what can change is the consequence: one 403 shouldn't become 11 failures, and a 15-minute cooldown shouldn't make subscriptions wait 6 to 12 hours.
- Phases converge faster than random jitter and need no migration: random jitter takes several rounds of random walk to spread out, and the interval changes with every pull; phase scheduling spreads out in one round and keeps a constant interval afterwards.
- Backlog follow-ups already have per-item throttling (12-hour retries, fingerprint memory), so dispatching on every tick wouldn't ask about the same item twice, but it would multiply the dispatch count of local computation and network requests such as avatar filling by more than ten. New codes aren't affected, and the delay from discovery to fetching metadata doesn't change.
- Slowing follow checks by activity uses times already in the ledger and needs no new state. In the local sample, daily source checks dropped from about 2520 to about 1170.

## Rejected alternatives

- **A cross-task total JavDB request budget (token bucket).** `library_processing.SOURCE_LIMITER` already makes metadata processing, Wanted, new release metadata, and subscription pulls share one queue with a 3-second interval, and the cooldown record is shared too. In the sample, "Wanted collection starts a few minutes after a pull" was serial dispatch with no concurrent collision; the 403 landed on the first request, which a budget couldn't stop.
- **Run follow checks in parallel by provider.** The largest group (25 rule34xxx sources) alone takes 462 seconds, and parallelizing would cut a round from about 14 minutes to at most about 8. After slowing down, a round averages about 6.5 minutes, and parallelizing would also require changing progress display and write concurrency, so the benefit isn't worth the complexity. Without evidence of 429 or host rate limiting, follow checks don't add `HostLimiter` either.
- **Add a `next_check_at` column to follow sources.** Due time can be computed on the fly from existing check times and item times; storing it would need maintenance on every return path, and remembering not to write it on cooldown skips.
- **Add random jitter to subscription sources' next time.** See point 2 of the rationale.

## Consequences

- Subscription requests to JavDB return to the designed frequency: about 1.8 per hour for 11 sources, spread evenly across ticks instead of 11 at once; with the drift fixed, this is more than the roughly 0.9 per hour actually seen before the change. With 100 subscription sources it's about 17 per hour, still far below the 20 per minute allowed by the 3-second interval.
- "Last run" in the scheduling state only records ticks that actually pulled sources. Empty ticks don't change the last run time, the last failure, or the consecutive failure count: if they settled as successes, a real failure would disappear from the interface half an hour later, while the failed source would still wait until its next due time to be pulled again.
- The **Check for updates automatically** row on the settings page explains the rule of slowing down by activity.
- rule34xxx repeatedly fills in about 281 details that can never be completed in every round, which is where follow checks make the most requests; this is outside the scope of this ADR.
