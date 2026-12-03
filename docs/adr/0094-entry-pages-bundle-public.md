<!-- translated-from: docs/zh-CN/adr/0094-entry-pages-bundle-public.md sha256:71140919faf9 -->

# ADR-0094: Sign-in and error pages are drawn by the page bundle, which is available without sign-in

**English** · [简体中文](../zh-CN/adr/0094-entry-pages-bundle-public.md)

- Status: Accepted
- Date: 2026-10-04
- Related: ADR-0004, ADR-0031, ADR-0050

## Context

The sign-in page, error pages, and first-run page were originally built by the server from strings, with styles from `web_entry.entry_page_style()`: at runtime it used regular expressions to extract a hand-written palette and control styles from
`web/css/` and `web/board-entry.css`, inlined into every page. The main interface had long since switched to
BoardUI, but the inputs, checkboxes, and colors on these three pages were still a separate set, so changing one side meant matching it on the other.

ADR-0031 decided that the first-run page is drawn by the standalone page bundle `peach-pages.js` / `peach-pages.css`, and on 2026-10-04 the user decided that entry pages
use BoardUI controls throughout, all three pages load Inter, and the theme respects the manual setting. That left the sign-in page and error pages. The sign-in page has to render before a session exists,
but `/dist/*` always goes through `require_asset_auth`, so on a server with an access password, no build output can be fetched without a session.

## Decision

**1. All three pages share one thin shell.** The server only emits `<!doctype html>`, the theme preload script, Inter, the page bundle's styles and script, and a
`#peach-page` mount point; which page it is and the data to draw are written in `data-*` on the mount point. The function that builds the shell lives in `web_entry.py`,
and both `routes_auth` and `routes_pages` call it, so `routes_*` modules don't depend on each other. Skeleton copy (titles, buttons, descriptions) belongs to the page bundle,
and the server only provides variables: the sign-in page gets a sanitized `next`, whether the passcode was wrong, and the copy for rate limiting or parameter errors; error pages get the status code and the description
translated into Chinese through `_DEFAULT_DETAILS`.

**2. Sign-in is still a native form submission.** The page bundle draws `<form method="post" action="/login">` with BoardUI controls; the submitted field names and
values (`token`, `next`, `days`) don't change, the session cookie is still set by the 303 from `POST /login`, and sign-in doesn't send requests through scripts.

**3. Only two files are available without sign-in.** `GET|HEAD /dist/peach-pages.js` and `/dist/peach-pages.css` each register a literal route,
ahead of `/dist/{name}`, without `require_asset_auth`, still going through `asset_response` for ETag and `no-cache`; both are registered in
`test_fastapi_api.PUBLIC_ROUTES`. Letting them through is safe: they're static build outputs committed to Git and distributed with the repository, the repository itself is public,
they don't read the ledger, contain no configuration or credentials, and their content doesn't change with sign-in state. The page bundle doesn't import any other build output; its icon only references the long-public
`/peach-logo.png`, and Inter comes from `/vendor/`, which is mounted without authentication. The rest of `/dist/*` (`peach-ui.js`, `peach-react.js`,
`peach-entry.js`, and so on), `/js/*`, `/app.css`, and `/board.css` still require a session; `/js/core.js` and
`/js/ui-sounds.js`, which `peach-entry.js` loads externally, aren't let through, and error pages no longer load them.

**4. `web_entry`'s palette retires.** `entry_page_style()`, `board_entry_style()`, `check_html`, `CHECK_SVG`, and
`web/board-entry.css` are deleted; `web_entry.py` keeps the runtime information (`runtime_fact_entries`, read by the configuration page JSON) and the shell-building function.

## Consequences

- Three visible changes: the sign-in page and error pages switch to BoardUI controls and Inter glyphs, and the pixels change accordingly; the sign-in page can't render without scripts, the same as the first-run
  page — the user accepted this for the first-run page, and for the sign-in page it follows from "use BoardUI controls throughout" (the main interface already can't do without scripts);
  when a browser form submission hits rate limiting (429) or an invalid number of days to stay signed in (400), it returns to the sign-in page and reports the error in place instead of emitting a line of JSON,
  the status code doesn't change, and non-HTML requests still get JSON.
- Error pages no longer carry the main interface's overlay scrollbar; all three pages use the browser's native scrollbar. They're each a single card, and a scrollbar only appears when the window is very short.
- The first frame of the sign-in page costs two more resource round trips (styles and script); under `no-cache` they're revalidated by ETag, returning 304 when unchanged.
- Adding anything to the page bundle means adding it to the surface available without sign-in: it must not import build output that requires a session, and must not embed data derived from the ledger, configuration, or credentials.
