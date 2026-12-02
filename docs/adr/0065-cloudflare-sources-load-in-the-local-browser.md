<!-- translated-from: docs/zh-CN/adr/0065-cloudflare-sources-load-in-the-local-browser.md sha256:970580d13ed6 -->

# ADR-0065: Sources behind Cloudflare are opened in the local browser, which passes the challenge itself

**English** · [简体中文](../zh-CN/adr/0065-cloudflare-sources-load-in-the-local-browser.md)

- Status: Accepted
- Date: 2026-09-25
- Revises: [ADR-0060](0060-fc2-archives-behind-cloudflare-take-the-browser-cookie.md) (point 5, "the UA applies to the whole site, and the user pastes the cookie", and the second point under "Consequences", "passing the challenge automatically isn't done")
- Revised by: [ADR-0171](0171-scraping-browser-window-or-headless.md) (bringing the window on screen and "no headless mode" in point 2, and the third point under "Consequences": the window no longer comes on screen by itself, and a windowless mode is available)
- Basis: the measurements in ADR-0060 (both sites only accept the `cf_clearance` issued after a browser passes the challenge), `peach-reuse-first` (OpenAver's approach as a reference)
- Relations: revises the rule "sites blocked by Cloudflare are always given up" in the [development conventions](../../AGENTS.md)

## Context

ADR-0060 had FC2PPV-DB and JAVten accept cookies the user pasted from a browser. The tally after one day live: `cf_clearance` on these two sites
lives only 30 minutes (measured 2026-09-24; set by the sites, not a Peach problem). In one processing round, each site hit a 403 on its first request and the whole site
went into cooldown, so nearly all actress columns and Japanese titles for FC2 codes that round read "source is cooling down". To get real metadata out of them, the user would have to
copy the cookie from the browser every half hour, which isn't "seamless landing" (the goal of ADR-0052).

OpenAver's approach is to have a hidden WebView2 open the site and pass Turnstile, with Peach only taking its session. Two levels were evaluated:
embedding a WebView2 (needs pythonnet or pywebview, adds 15 MB of dependencies, Windows only); or driving the Chrome or Edge already installed on the user's machine
(Chrome DevTools Protocol, which needs only a WebSocket client). The latter was chosen.

## Measurements (2026-09-25, Edge 154 and Chrome 153, Windows)

| Item | Result |
| --- | --- |
| Remote debugging port only | `navigator.webdriver` is true, and Turnstile rejects even a manual click (fc2ppv-db still returns 403 after the click) |
| Adding `--disable-blink-features=AutomationControlled` | `navigator.webdriver` is false; fc2ppv-db passes automatically in 3.4–11 seconds and javten in 3–25 seconds, with a clean profile and no one clicking |
| Window placed off screen (`--window-position=-32000,-32000`) | Still passes automatically; the system clamps the coordinates to -16384, still off screen |
| In-page `fetch(url, {credentials: 'include'})` | 200 for the same origin; the Location of JAVten's search redirect is `http://`, so `fetch()` following it is blocked as mixed content (`Failed to fetch`), while navigation goes through normally |
| `Browser.setWindowBounds` | A single command carrying both `windowState` and coordinates only changes the state and not the position; it takes two steps |
| New Edge profile | A "You are using an unsupported command-line flag" warning bar hangs at the top (suppressed with `--test-type`); it signs in implicitly with the Windows account and pops up "Syncing your browsing data" |
| First visit to fc2ppv-db | 200, but it lands on the `/ja/age-verify?returnTo=…` age confirmation page (a Next.js client page); after visiting this page the profile has an `age-verified` cookie, and fetching a video page again with the same profile goes straight there |
| Dozens of challenges from the same exit within an hour | Cloudflare escalates this exit to a Turnstile box that needs a human click ("Verify you are human"; the checkbox is in a closed shadow DOM, and page scripts can't find the iframe), even with a brand-new profile; normal use of once per half hour per site doesn't hit this level |
| Cookies issued | `cf_clearance` 30 minutes; javten additionally has `laravel_session` and `XSRF-TOKEN`, 2 hours |
| Session-level `Network.setExtraHTTPHeaders` carrying Referer | Navigation of the Turnstile checkbox subframe (`challenges.cloudflare.com/cdn-cgi/challenge-platform/…/turnstile/…`) is blocked with `ERR_BLOCKED_BY_CLIENT` (`blockedReason=other`); the page shows only a spinner, `cf_chl_rc_ni` goes up by one every 50 seconds, and a person has nothing to click; a new tab in the same process with only Accept-Language attached is let through; with Referer passed through the `referrer` of `Page.navigate`, the main document still carries Referer and passes in 5 seconds (Chrome 153.0.8010.54, compared within the production process) |
| Challenge page left in a minimized window after giving up | Reloads itself every 50 seconds, and `cf_chl_rc_ni` rose to 12 (observed for ten minutes in the production process on 2026-09-25); the effect of these retries on the exit's score wasn't measured |
| Dependencies | The venv has no WebSocket library (only h11 and anyio); a hand-written 80-line RFC 6455 client is enough |

## Decision

**1. Fetching a page means having the browser navigate there and reading the document back.** `peach.browser_transport.BrowserTransport` implements
`HttpTransport` and only sends GET: it launches a local Chromium-based browser (`--remote-debugging-port=0`, with the port read from
`DevToolsActivePort` in the profile), opens a single page, and for each request runs `Page.navigate` to the address, checking the title, `readyState`, and page header once per second.
Once the DOM is parsed (`interactive`) and it isn't a challenge page, `Runtime.evaluate` reads back the final address, the Navigation Timing
`responseStatus`, and the serialized `documentElement`; the body is encoded as utf-8, and `content-type` takes `document.contentType`.
Cookies, User-Agent, and exit are naturally consistent, so the user no longer has to paste cookies. Of the request headers, only Accept-Language is attached to the session through
`Network.setExtraHTTPHeaders` (JAVten decides by language whether to return the original Japanese page or a translated page); Referer goes through the `referrer` of `Page.navigate`
and lands only on the main document — attached to the session, it would follow into the Turnstile subframe's navigation and be blocked by the browser. Requests are serial, one browser
per process; each connection method (direct / Peach proxy with an address) launches its own. `Network.setBlockedURLs` blocks images, fonts, and media,
so only HTML is downloaded. In-page `fetch()` isn't used: it's same-origin only, and following an `http://` redirect gets blocked by the browser as mixed content.

**2. Three states for challenge pages.** When navigation lands on a challenge page (title `Just a moment...`／`请稍候…`, page header containing `cf-chl-` or `challenge-platform`),
it keeps waiting. If it still hasn't passed after spinning for `RESET_SECONDS` (15 seconds), it first clears only that site's cookies and navigates again once — an expired or invalidated
`cf_clearance` makes Cloudflare throw this browser into a retry loop that neither lets it through nor shows a checkbox (the page only spins, and the `cf_chl_rc_ni`
counter goes up), and no amount of waiting or clicking helps. Measured on 2026-09-25 with the production profile: a brand-new profile passes directly in 5 to 7 seconds, the production profile
only spins for 30 seconds, and deleting `cf_clearance` and `cf_chl_rc_ni` and reloading passes in 5 seconds; launch arguments, language header, resource blocking, and exit node were all ruled out.
If it passes within `AUTO_SECONDS` (40 seconds) after the reload, the document is read and the window doesn't move. What happens when it doesn't pass is now defined by
[ADR-0171](0171-scraping-browser-window-or-headless.md): in kept-window mode, it registers with `browser_transport.attention()`
(carried out through `/healthz`), the window stays off screen without coming to the front, and it waits another `CLICK_SECONDS` (120 seconds) for someone to open it from the taskbar and click.
Only after the user opens it is the window put back on screen (first `windowState: normal`, then the coordinates, in two steps); windowless mode doesn't wait for a click. The tray doesn't pop up a system notification:
while the challenge spins there's often no box to click on the page, so a notification would only be a disturbance. If it still hasn't passed, it reports `ChallengeUnsolved`, and `SourceTransport` applies the access-refused cooldown tier
(doubling from `FIRST_BLOCKED_PAUSE` up to `blocked_pause`). When a site has been waited on without anyone clicking, it's recorded in `_unsolved`: after that, hitting a challenge again reports
as soon as the automatic time limit is reached, without waiting, until a page opens normally (measured: after Cloudflare escalates its judgment, each cooldown expiry hits it once, each time waiting 120 seconds with no box on the page to click).
Whether it passes or gives up, the window is minimized (moving it back to negative coordinates gets clamped by the system; minimizing reliably keeps it off the screen); on giving up, the page also navigates to `about:blank`,
because a challenge page left in the window reloads itself every 50 seconds, `cf_chl_rc_ni` keeps rising, and it would keep retrying in a window no one is watching.
No fingerprint is faked and no solving service is used: what passes the challenge is a real browser, and whether to click is up to a person.

The time limits work with the caller's `timeout` (this request's budget, already trimmed by `SourceTransport` to this run's deadline) as follows, all counted from the moment
of navigation. When no challenge page appears at all, the page must finish parsing within `timeout`, otherwise it reports `PageTimeout` (a subclass of `BrowserUnavailable`, retried as a connection
failure, with the browser process kept). When a challenge page appears, the cookie-clearing step fires at `min(RESET_SECONDS, automatic time limit)`, and the automatic stage after the reload
waits at most `min(AUTO_SECONDS, timeout)`. The wait for a click in kept-window mode is a fixed
`CLICK_SECONDS`, counted from when waiting starts and not bound by `timeout`, because the time a person takes to click the challenge isn't part of one video's budget. `_unsolved` ensures the same site
is waited on only once before a page opens normally, so a site makes the whole run wait at most one extra `CLICK_SECONDS`, rather than once per video.

Cooldown records carry `via` (`http` or `browser`) and only count refusals from the same path: `blocks` and `until` accumulated from direct 403s are discarded when switching to the browser
transport, and `ChallengeUnsolved` on the browser path counts from `FIRST_BLOCKED_PAUSE`; conversely, when there's no browser and it falls back to httpx,
cooldowns written by the browser are discarded too. When the browser path successfully fetches a page, the record is cleared, the same as on the httpx path.

**3. The transport clicks through site gates on the user's behalf.** `SOURCES[<source>]["browser_gate"] = {"path", "button"}` registers a "one click gets you through"
page: when navigation lands on that path, it clicks the first enabled button in the page whose text matches `button`, waits for the address to leave that path
(`GATE_SECONDS`, 15 seconds), and then reads the document; if no button is found or it doesn't redirect, the gate page is handed back as is for the parser to recognize. Currently the only one is
FC2PPV-DB's age confirmation page (`/age-verify`).

**4. Process lifecycle and browser choice.** The first request launches it, and after `IDLE_SECONDS` (10 minutes) with no requests it runs `Browser.close`.
Process exit, a dropped debugging connection, or a page script error are all handled as a disconnect: it's closed and `BrowserUnavailable` is reported, which `SourceTransport` treats
as a connection failure (`httpx.TransportError`), and the page-fetching layer's retry makes the next request launch it again. A failed challenge doesn't count as a broken browser, and the process is kept.
`atexit` closes the browser, so the service leaves no orphan processes when it exits. The profile lives under `browser/` in the credentials root: it holds `cf_clearance` and site
sessions, the same kind of thing as pasted cookies. On Windows, Chrome comes before Edge: Edge signs a new profile in implicitly with the Windows account
and turns on sync, so the browsing history used for fetching would go into the user's Microsoft account. On machines with only Edge, it's launched with `--inprivate`, without signing in
or syncing, at the cost that cookies live only until the process exits, and the next launch passes the challenge again (a few seconds). All browsers get `--disable-sync` and
`--test-type` (which suppresses the "unsupported command-line flag" warning bar).

**5. Source switch and fallback.** Sources registered with `browser: True` in `scraping_access.SOURCES` (currently fc2ppvdb and javten)
take this path. When `find_browser` can't find a browser (the one specified by `PEACH_BROWSER`, the Chrome / Edge install folders on Windows, the
`.app` on macOS, `google-chrome` / `chromium` / `microsoft-edge` on the Linux PATH; Linux without `DISPLAY` counts as none), or when the Peach
proxy address carries credentials (Chromium doesn't accept proxy credentials on the command line), it falls back to the ADR-0060 path: a site-wide UA and the cookie the user pasted.
The `browser` field of `describe()` tells the source card which path this machine takes; cards on the browser path no longer ask for a cookie, and "Revoke cookie"
stays to clear old ones. macOS is a reader and doesn't fetch, so this path is never taken on it.

**6. No added dependencies.** What talks to the browser is `browser_transport._WebSocket`: local loopback, text frames, client-side masking, no handling of
fragmentation (CDP replies aren't fragmented). CDP uses only ten commands: `Page.enable`, `Page.navigate`, `Page.bringToFront`, `Runtime.evaluate`,
`Network.enable`, `Network.setBlockedURLs`, `Network.setExtraHTTPHeaders`, `Browser.getWindowForTarget`,
`Browser.setWindowBounds`, and `Browser.close`.

## Consequences

- On writer machines with Chrome or Edge, the two sites no longer need cookies; in one processing round, the actress columns, Japanese titles, and stored original addresses they should provide
  come through. The half-hour expiry of `cf_clearance` only shows up as one more automatic challenge pass (a few seconds), not a site-wide cooldown.
- While processing tasks run, there's one more browser process off screen (about 150 MB of memory), which exits on its own after 10 minutes unused. It has its own profile
  and doesn't touch the browser the user uses day to day or its sign-ins.
- When the challenge really needs a human click, the window doesn't come on screen by itself; it appears only when the user opens it from the taskbar (ADR-0171). Without a click, that site goes into cooldown after two minutes, the chain continues as usual, and that site isn't waited on again afterward.
- What's read back is the DOM after the browser parsed and reserialized it, not the raw bytes the server sent: the HTML the parser gets has the same structure with slight literal differences
  (attribute quotes, self-closing tags, insertions after scripts run). The status code comes from Navigation Timing and is treated as 200 when it can't be read.
- Navigation goes through the browser's network stack: the proxy is turned into launch arguments by the source's connection method, and `environment` mode follows the system proxy,
  which differs slightly from how httpx reads environment variables; sources whose Peach proxy address carries a username and password fall back to the httpx path.
- Other sources blocked by Cloudflare (AVBase and so on) only need `browser: True` registered to take this path, but every request to such a source adds a browser
  round trip, so it's only for sites that really can't get through.
