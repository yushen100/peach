<!-- translated-from: docs/zh-CN/adr/0171-scraping-browser-window-or-headless.md sha256:41650d7649e2 -->

# ADR-0171: The background scraping browser has a kept-window mode and a windowless mode, and neither steals focus

**English** · [简体中文](../zh-CN/adr/0171-scraping-browser-window-or-headless.md)

- Status: Accepted
- Date: 2026-11-16
- Revises: [ADR-0065](0065-cloudflare-sources-load-in-the-local-browser.md) (bringing the window on screen and "no headless mode" in point 2, and point 3 of "Consequences": the window no longer comes on screen by itself, and a windowless mode is available)
- Relations: The attended sign-in window keeps following [ADR-0093](0093-pikpak-browser-login.md) and isn't affected
- Basis: feedback in #309 (the verification window jumped to the foreground while the user was doing something else), and community PR #310 (always use a windowless browser for background scraping)

## Context

ADR-0065 has the local browser fetch pages for sources behind Cloudflare: the window normally sits off screen, and when verification can't pass automatically, the window is moved on screen and brought to the front with `Page.bringToFront`, waiting `CLICK_SECONDS` (120 seconds) for a person to click. Processing tasks mostly run in the background, and while the user is typing, watching a video, or in a meeting, a browser window suddenly steals focus; the verification page often just spins with no box to click, so popping up doesn't help.

PR #310 always used `--headless=new` for background scraping and left anything that couldn't pass automatically to source cooldown. It solved focus stealing, but also removed the fallback of a manual click: some sites refuse windowless browsers, and some egresses are escalated by Cloudflare to the tier that needs a person to click, and in these cases windowless mode can only keep cooling down. Users need each of the two trade-offs, so a setting decides.

## Decision

**1. Two modes, chosen by setting, with the kept window as the default.** The **Scraping browser** item under "Sources and scraping" chooses `window` (**Keep a window**) or `headless` (**No window**). It only affects the browser used for background scraping.

**2. Kept-window mode: the window always stays off screen and doesn't come on screen by itself.** The automatic phase (clearing cookies and reloading, `AUTO_SECONDS`) is the same as in ADR-0065. When it can't pass automatically, it registers `browser_transport.attention()` (reported through `/healthz`) and waits `CLICK_SECONDS` for a person to click; the window stays off screen, its position isn't adjusted, and `Page.bringToFront` isn't called. Only when the user opens it from the taskbar (clicking an off-screen window on the taskbar only minimizes it, and `minimized_by_user` uses that to recognize it) does Peach put the window back on screen for a person to click, and it minimizes it again whether verification passes or is given up. `_unsolved` works as before: once a site has waited without anyone clicking, later verifications that reach the automatic time limit report `ChallengeUnsolved`, until a page opens normally; when the user opens the window from the taskbar, sites in `_unsolved` still wait for a click.

**3. Windowless mode: `--headless=new`, and cool down if the automatic phase can't pass.** No desktop window is created, and there's no manual click step: if verification doesn't pass within the automatic time limit after reloading, the verification page is cleared and `ChallengeUnsolved` is reported, `SourceTransport` cools down that source at the access-refused tier, and the queue continues. The cost that some sites refuse windowless browsers is accepted; those also go to cooldown.

**4. Attended sign-in isn't affected.** Browser sign-in started by the user in the interface (ADR-0093, currently PikPak) is opened deliberately by a person, always opens on screen and is brought to the front, regardless of the mode setting.

**5. The mode is stored per machine.** The setting is written to `scraping-browser.json` under the credentials root (`{"mode": "window" | "headless"}`), and is treated as `window` if never set or unreadable. It describes the browser behavior on this machine, sits with the `browser/` profile, and doesn't go into the ledger or sync with it. It's read each time before the browser is launched; when a running browser's mode doesn't match the setting, the next request reopens it in the new mode.

## Consequences

- Background scraping no longer steals focus while the user is using the computer. In kept-window mode, verifications that need a click are only visible in `/healthz` and on the taskbar; if nobody clicks, that site cools down after two minutes.
- Windowless mode saves the off-screen window, but sites that refuse windowless browsers and verifications that need a click can only wait for the cooldown to expire.
- Of the CDP commands in point 6 of ADR-0065, `Page.bringToFront` is now used only by attended sign-in; recognizing that the user opened the window from the taskbar uses `Browser.getWindowBounds` instead.
