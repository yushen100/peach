<!-- translated-from: docs/zh-CN/adr/0176-javdb-attended-login-and-account-fallback.md sha256:3d9cef963100 -->

# ADR-0176: JavDB sign-in in the local browser with a background session fallback

**English** · [简体中文](../zh-CN/adr/0176-javdb-attended-login-and-account-fallback.md)

- Status: Accepted
- Date: 2026-11-25
- Revises: [ADR-0166](0166-javdb-background-reads-are-anonymous.md) (background entry points that may use the session: signing in through the local browser serves as a background session fallback)
- Relations: Keeps the account suspension and egress cooldown criteria

## Context

Some search results, video pages, and actress pages need a JavDB session. Manually imported cookies could already be used by entry points the user opens, but background tasks could only fetch public pages. The user asked for these tasks to be able to read pages that require sign-in too, and for saving the session after signing in to be simpler.

## Decision

1. The user opens a separate browser window from the local Peach and signs in on the official JavDB site. After Peach confirms the sign-in, it saves only the JavDB session from this window to the source credentials store. Manually pasted or imported cookies are written to the same place.
2. Collection metadata completion, bulk scraping, subscription fetching, and scheduled lookups go through public entry points first. When the official site clearly returns a sign-in wall, the request to the original URL is retried once with the saved session. This retry only accesses official hosts, and redirects are subject to the same restriction.
3. Account requests and anonymous requests use separate connection pools. Background account retries share a 12-second interval, count toward the original task's network budget, and respect source cooldown. After the service explicitly refuses the session, the current connection pool continues with anonymous queries.
4. **Check saved sign-in session** reads the profile page on the official site, and the connection check shows the reachability of the website and the image hosts separately.

Existing credentials are used directly by the new entry points. After the session is updated, the next task uses the updated credentials. Existing results and candidates are handled according to the existing update rules.
