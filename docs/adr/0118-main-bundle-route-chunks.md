<!-- translated-from: docs/zh-CN/adr/0118-main-bundle-route-chunks.md sha256:d161d262390b -->

# ADR-0118: The main bundle splits out hashed chunks for low-frequency pages

**English** · [简体中文](../zh-CN/adr/0118-main-bundle-route-chunks.md)

- Status: Accepted
- Date: 2026-10-23
- Revises: [ADR-0022](0022-frontend-vite-preact-strangler.md) ("fixed file names without hashes": low-frequency pages are split into hashed chunks)
- Revises: [ADR-0031](0031-frontend-react-boardui-tailwind.md) ("main interface modules aren't externalized or split": low-frequency pages are split into hashed chunks)
- Revises: [ADR-0076](0076-evilcharts-recharts-charts.md) ("every page pays for the extra size" no longer holds once low-frequency pages are split out)

## Context

The main interface `web/dist/peach-app.js` is a single 3.8 MB file (about 1 MB gzipped). The chart engine for the stats and taste pages, and low-frequency pages such as configuration, library management, review, and follow management, are all parsed and executed on the first screen. The first long task on a cold home page load takes 0.75–1.31 s, and a good part of it is this unused code.

The reason for fixed file names without hashes comes from ADR-0022: `web/app.js`, which references the bundle, doesn't go through the build, so the path there can't change. The main interface is now started by the React Application, and `web/index.html` only references the single entry file `peach-app.js`, so that reason only constrains the entry, not the files the entry imports dynamically. The other three points still hold: build outputs go into Git, the runtime doesn't need Node, and `/dist/` requires a session.

## Decision

**1. The entry keeps a fixed name, and low-frequency pages are split into chunks with content hashes.** The entry is still `peach-app.js`, revalidated by the server through ETag. Low-frequency pages in the route table (JAV, stats, taste, review, library management, duplicate files, HD versions, collection sources, configuration and diagnostics, tasks, follow management, and playlists) are imported dynamically through `routeChunk(() => import(...))` in `frontend/src/react/router/route-chunk.ts`, with output names `peach-app.<name>-<hash>.js`, laid flat in `web/dist/`. First-screen and resident parts such as the home directory, profile pages, index pages, the detail stage, the sidebar, and the settings panel stay in the entry.

**2. Modules the first screen uses stay in the entry.** Library mode defaults to `preserveEntrySignatures: 'strict'`, which doesn't allow extra exports from the entry, so modules shared between the entry and chunks get split into dozens of common chunks, and the first screen becomes a waterfall of requests. The build relaxes this to `allow-extension` and uses `codeSplitting.groups` to pull `$initial` modules (statically reachable from the entry) back into the entry: the entry has no static imports, chunks import shared modules from `./peach-app.js`, and React, Query, history, and controls each have a single instance. Exports the entry provides to chunks keep their source names (`minifyInternalExports: false`, which adds 6.9 KB to the entry): when they're minified to single letters, any change to the entry shifts all export names, and every chunk's hash changes with it.

**3. A page's code and first-screen data are fetched in parallel, and the page is drawn synchronously once both arrive.** A route's `prefetch` waits for both the chunk and the API, and only when both have landed does it enter the synchronous page draw of `openManagedRoute`. `React.lazy` isn't used, because it always suspends once on the first render, which means drawing an extra blank frame. After the first screen settles, all chunks are warmed one by one while the browser is idle, so the first visit to a low-frequency page no longer waits for code.

**4. The server allows a name pattern, not a list.** Apart from four fixed names, `/dist/{name}` only accepts `peach-app\.[A-Za-z0-9_-]+\.js` (`diagnostic_browser.BUNDLE_CHUNK_NAME`), returning 404 when the file isn't there; chunks return `Cache-Control: private, max-age=31536000, immutable`. They need a session to fetch, so only the browser itself may cache them. The page bundle `peach-pages.js` doesn't require sign-in and is still a single file.

**5. When an old entry points to a deleted chunk, reload once.** The production site reads the main checkout's `web/` live, so old chunks disappear once a new build is merged. When a chunk can't be fetched while a page is open but `/healthz` is reachable, the whole page reloads once to get the new entry; it reloads at most once within 30 seconds in the same session, and idle warm-up failures don't trigger a reload.

**6. The build and release chain handles the directory.** The release plugin checks the Debug ID of the entry and each chunk, deletes the previous chunks in `web/dist/` before copying, and source map uploads, the file name allowlist for error reports, and bundle releases from source text edits all recognize chunks by the same pattern. Styles are still a single `peach-app.css` (`cssCodeSplit: false`). Styles carried by low-frequency page modules come after first-screen styles, and the cascade order matches the single-file case only when the two sets of selectors don't overlap.

## Consequences

- Entry 3.80 MB → 2.62 MB (gzip 996 KB → 719 KB), with the same number of first-screen requests: the 28 chunks outside the entry (1.23 MB in total) are all fetched on demand or when idle. Medians of 5 alternating runs each on a real small sample: the first long task on a cold home page load went from 772 to 690 ms, and load from 1010 to 876 ms; entering a low-frequency page after warm-up matches the old timing, and without warm-up it takes 10–45 ms longer.
- Each build only renames chunks whose content changed; commits to `web/dist/` will include chunk additions and deletions, and the deletions must be staged along with them when committing. `tests/test_frontend_build.py` checks that chunks in `web/dist/` and bundle references match one to one.
- Styles in low-frequency page modules can't win by coming before first-screen styles; when they need to override first-screen styles, increase selector specificity.
- The video wall (statically referenced by `catalog-grid-page.tsx`) and the settings panel (a resident component, with `configureSettingsPanel` in the same module as the component) are still in the entry.
