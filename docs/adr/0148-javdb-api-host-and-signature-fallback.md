<!-- translated-from: docs/zh-CN/adr/0148-javdb-api-host-and-signature-fallback.md sha256:814447997698 -->

# ADR-0148: The JavDB anonymous API cools down per host and has backup signing material

**English** · [简体中文](../zh-CN/adr/0148-javdb-api-host-and-signature-fallback.md)

- Status: Accepted
- Date: 2026-11-05
- Revises: [ADR-0144](0144-javdb-scraping-uses-the-anonymous-api.md) (point 5, "on a 403/429 the API cools down as a whole source for 15 minutes": cooldown is per API host; interval, budget, and snapshot reuse are unchanged)

## Context

The anonymous API depends on only two hosts: the signing constants are read from the web frontend at `catembylegacy.fastcdn.dpdns.org`, and requests only go to `jdforrepam.com`.
If either one is blocked, fails DNS resolution, or goes down, the whole JavDB tier cools down, and the New releases page, Discover, finding resources, and scraping all stop together.

Another open-source project, javmoe (GPL-3.0), ported MDCx's JavDB App adapter: it uses hard-coded App signing material and tries three hosts in order:
`apidd.czssdgz.com`, `apidd.spthgb.com`, and `jdforrepam.com`. On 2026-11-05, with the user's consent, this was tested locally from the same exit:
each of the three hosts was sent one `SSIS-589` search and one detail request with the web signature and with the App signature, 12 requests in total, all HTTP 200
with `success: 1`. The six sets of details had the same video id, code, number of categories, number of preview images, trailer, and cover hosts; the mirrors were 0.25–0.45 seconds slower per request.
The first search result was the same in every set, while the order of the second and third varied.

Whether the mirrors share a per-IP quota with `jdforrepam.com` can only be seen when a 403/429 hits; the test didn't obtain this.

## Decision

**1. API hosts are used in order, each with its own cooldown.** `API_HOSTS` is, in order, `jdforrepam.com`, `apidd.czssdgz.com`, and `apidd.spthgb.com`.
When a host fails to connect, returns non-200, or returns something other than JSON, only that host cools down (15 minutes for 403/429, 60 seconds otherwise), and the same request
goes to the next one. The whole source stops only when all three are cooling down, with `paused_until` taken from whichever recovers earliest. Per the user's decision on 2026-11-05, the mirrors are treated
for now as not sharing a quota with the main host. Business-level failures (`success` not 1, wrong data shape) still cool down the whole source for 60 seconds: the three serve the same data, so switching hosts
won't change the answer.

**2. Signing material has a backup.** When the web frontend can't be reached, or the signing formula can't be recognized in the entry script, the App signing material is used instead, sending, in the form that passed testing,
the device parameters, the `Dart/3.5` user agent, and `accept-language: zh` along with it. The web frontend is read again after an hour; failures on the web frontend path
only cool down that path and don't stop the whole source. The App signing material may stop working as the App updates, so it's only a second source and doesn't replace the runtime read.

**3. The per-query budget is loosened to 6 requests.** A scraping query used to take 4: two for the signing constants, one search, and one detail request; switching hosts once during a cold start exceeded that.
Two more are reserved for switching hosts.

## Impact

- When a single host or the web frontend has problems, the API stays available; when a mirror takes over, each video takes about 0.5–1 second longer.
- If the mirrors actually share a quota with the main host, after a 403/429 each of the three is hit once before the whole source stops, two more refused requests than before,
  followed by the usual cooldown. If this happens, change point 1 back to "cool down the whole source on 403/429".
- The `preview_video_url` check for video previews still only accepts `jdforrepam.com`; if a trailer address given by a mirror is on the mirror host, that video's trailer
  shows as unavailable. The form of trailer addresses returned by the mirrors was not obtained.
- Only protocol facts such as host names and signature formats are borrowed; no javmoe code is copied.
