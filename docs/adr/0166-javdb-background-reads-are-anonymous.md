<!-- translated-from: docs/zh-CN/adr/0166-javdb-background-reads-are-anonymous.md sha256:ed2b7e27310b -->

# ADR-0166: JavDB background page fetches don't use the signed-in account, and account suspension is recognized separately

**English** · [简体中文](../zh-CN/adr/0166-javdb-background-reads-are-anonymous.md)

- Status: Accepted
- Date: 2026-11-16
- Revises: [ADR-0160](0160-javdb-scraping-falls-back-to-detail-pages.md) ("web pages carry the JavDB cookie the user configured in **Sources**": background page fetches don't use the signed-in account)
- Revised by: [ADR-0176](0176-javdb-attended-login-and-account-fallback.md) (background entry points that may use the session: signing in through the local browser serves as a background session fallback)
- Relations: The web fallback itself, host intervals, and snapshot reuse don't change

## Context

After ADR-0160, search and video details on the JavDB anonymous API required sign-in, so scraping, outside-library details, and magnet link lookup switched to reading javdb.com web pages, each carrying the cookie the user pasted. The browser add queue, scheduled Wanted lookups, and metadata processing fetched pages one after another, one page every 3 seconds, all recorded against the same signed-in account. On 2026-11-16 JavDB suspended this account for a day. The original text was "帳號已被臨時停用：系統檢測到該帳號的瀏覽速度遠超正常用戶，判定為異常採集行為。將於 2026-11-16 21:46（UTC+08:00）自動恢復。" (The account has been temporarily suspended: the system detected that its browsing speed far exceeds that of normal users and judged it as abnormal scraping. It will be restored automatically at 2026-11-16 21:46 (UTC+08:00).)

During the suspension, the search page returned a blank 403. Peach treated it as the egress being refused, prompted the user to "update the cookie", and paused JavDB for 24 hours at the ban tier; the dozens of codes in browser add were all scheduled to retry at the same moment. The user confirmed the cookie itself was fine and asked for account rate limiting to be separated from egress rate limiting. Tested the same day: search on the anonymous API still required sign-in, so falling back to ADR-0144's API-only approach wasn't possible; the javdb.com home page was readable anonymously, and the search page returned a blank 403 to the same egress after frequent requests.

## Decision

**1. The signed-in account's cookie isn't sent by default.** For sources marked `account` in `scraping_access.SOURCES` (JavDB), only requests inside a `with_account()` block carry the cookie. `web_router.ACCOUNT_ROUTES` lists the read requests sent only when the user opens something on a page (outside-library details, comments and magnet links, the **Search torrents** popover, searching actresses by name), and these enter that block when dispatched. Background tasks such as the browser add queue, scheduled Wanted lookups, metadata processing, and subscription feed fetching all fetch pages anonymously. Session cookies such as the JavBus age gate are still sent.

**2. Account suspension is recognized separately.** When the page contains a notice like "帳號已被臨時停用" (account temporarily suspended), JavDB pauses until the restore time the page states (6 hours if it can't be read, at least 15 minutes and at most 7 days), with the sub-tier `account_suspended`, and it doesn't double up into the ban tier. The notice states that it's the account that's paused, and that switching egress won't help.

**3. A bare 403 no longer always asks the user to change the cookie.** "Cookie expired" is listed as one possibility only when a cookie was actually sent this time; otherwise the notice says requests were too frequent or the egress was blocked, and states how long the pause lasts. The longest pause after JavDB refuses drops from 24 hours to 6 hours.

**4. Slow down.** JavDB search pages share a 12-second interval across the whole process, on top of the 3-second host interval; host intervals for magnet link sources are shared across codes. When browser add meets a source that failed to answer and must pause for more than an hour, it records no resources based on the other sources, notes the source, and looks it up again after it recovers.

## Rationale

- It was the account that was suspended. Handling it as an egress problem both suggested the wrong action and paused for the wrong length of time; the page already gives the restore time, and pausing until then is the most accurate.
- The speed of bulk background page fetches is exactly what the site considers "abnormal scraping"; the rate at which the user opens pages themselves is the same as normal browsing, so carrying the account there won't be judged abnormal.
- Anonymous page fetches were tested readable in ADR-0160. Pages that require sign-in honestly report "sign-in required" in background tasks, which costs less than dragging the account down.

## Consequences

- Video pages visible only after sign-in can't be fetched by background scraping and are recorded as failures with "sign-in required"; when the user opens outside-library details, they're still fetched with the account.
- Anonymous fetches and account fetches share the single `javdb` cooldown record: when one side is refused, the other pauses too.
- Switching egress when it's blocked is still manual; rotating across multiple egresses will be decided separately.
