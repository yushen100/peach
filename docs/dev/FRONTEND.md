<!-- translated-from: docs/zh-CN/dev/FRONTEND.md sha256:b1e7fac1346c -->

# Frontend structure and development

**English** · [简体中文](../zh-CN/dev/FRONTEND.md)

This document is for contributors who change `frontend/`: which parts make up the main interface and how they work together, how to write shared state, where the directories and build output live, and how to build, commit, and add a page after you change code. Interface appearance, control choice, and the BoardUI mapping are covered elsewhere: see [Design guidelines](DESIGN_GUIDELINES.md), [Component contracts](UI_COMPONENT_CONTRACTS.md), and [BoardUI mapping](BOARD_UI.md). For page addresses, see [Route reference](ROUTES.md). For interface text and translation, see [I18N.md](I18N.md). When a project term appears for the first time, see the [Glossary](GLOSSARY.md).

The stack is React 19 + TypeScript + Tailwind v4 + BoardUI source. For the choice and its boundaries, see [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md). The frontend has one immutable constraint: **there is no Node at runtime**. The Python service, the installers, and checkouts on macOS read `web/` directly, so the build output is committed to Git and no CDN is used.

## Overall structure

The main interface starts `Application` from `frontend/src/react/bootstrap.tsx`. It does three things: it creates the single shared state, mounts the single React routing root `RouterRoot`, and then starts the application-domain controllers.

```text
web/index.html: the shell skeleton and containers
 ├─ #stats            ← management pages, playlist page, follow page
 ├─ #index            ← index pages, profile pages
 ├─ #grid             ← catalog grid, junk files queue
 ├─ #catalogFilter, #feedNew, #searchMenu  ← in-page components
 └─ resident nodes (#drawerScroll, [data-stage-host], etc.) ← resident components

Application (bootstrap.tsx → application.tsx)
 ├─ application-domain controllers (frontend/src/application/): lay out skeletons, write the address, decide when to open and close, push props
 └─ RouterRoot (react/router/router.tsx, the single routing root)
     ├─ page group <Routes>: matches against the background recorded in the history entry; page elements call openManagedRoute
     ├─ overlay group <Routes>: matches OVERLAY_PATHS against the real address and sends details and queues into the stage
     └─ each surface is drawn into the containers above through a portal

Standalone page bundle (react/pages/): first run, sign-in, authorization result, error pages; does not load the main interface
```

Terms used in this document:

- **Shell**: the page skeleton in `web/index.html` plus the application-domain controllers in `frontend/src/application/`. It owns the containers, skeletons, top bar, and drawer. It writes the address, decides when a piece of the interface opens and when it closes, and pushes the computed props into it. The shell has no route table.
- **Surface**: a piece of the interface registered in the route tree. There are three kinds of registration keys, and they never overlap: pages use paths (`/stats`, `/performers/*`, `/`), and in-page components and resident components use names (`search`, `sidebar`).
- **In-page component**: a surface drawn inside a page that is not the whole page, such as the home filter bar `catalog-filter`, the home new-releases row `feed-new`, and the top-bar search dropdown `search`.
- **Resident component**: a surface that does not follow any one page, such as the batch bar, the color card, the management page header, immersive mode, the settings panel, the sidebar, and the details stage. They have no first-screen fetch; once open, they always count as part of the current page and never close.
- **Island**: a React subtree mounted into a shell container. This is an early term that still appears often in code comments; it means the same as "surface".
- **Generation**: each time a surface opens, it takes a new sequence number (`revision`), and the page uses it as its key. When the generation changes, the page remounts and refetches; when it stays the same, the page only re-renders in place.

### Route tables and containers

The route tables are in `frontend/src/react/router/managed-routes.tsx`. There are seven of them, and each entry is `{prefetch, page}`; management entries also carry an element mounted by match:

| Table | What it draws | Container |
| --- | --- | --- |
| `MANAGED_ROUTES` | Management pages (stats, taste, review, library tools, each settings section, and so on); keys are exact paths | `#stats` |
| `BROWSE_ROUTES` | Playlist page, follow page | `#stats` |
| `INDEX_ROUTES` | Index pages | `#index` |
| `ENTITY_ROUTES` | Profile pages, registered by pattern (`/performers/*` and so on) | `#index` |
| `CATALOG_ROUTES` | Catalog grid and junk files queue, keyed by page; the address can land on any entry in `CATALOG_PATHS` | `#grid` |
| `SURFACE_ROUTES` | In-page components, registered by name | Each one's own container |
| `RESIDENT_ROUTES` | Resident components, registered by name | The shell's resident nodes |

Two more tables only mount elements: `REDIRECT_ROUTES` rewrites old direct addresses, and `IMMERSE_ROUTES` opens immersive mode. In-page components and resident components do not go into `<Routes>` or into `ROUTED_PATHS`. Each page's title, sidebar key, management identity, and the behavior of the top bar's "Shuffle" are registered in `ROUTE_META` in `frontend/src/history/route-meta.ts`; there is only one such table for the whole site. Rewrites from old addresses to canonical addresses are in `frontend/src/history/canonical-path.ts`; for the mapping, see [Route reference](ROUTES.md).

The three page containers each keep their own page and never close one another: when a profile page is drawn into `#index`, the management page in `#stats` is only hidden and stays alive. Video details, queues, and follow details are sent by the overlay group into the resident component `stage`; when the address changes to an overlay address such as `/assets/:id`, the page underneath stays where it is.

There is only one browser history (`@peach/history`); the `navigator` of `<Router>` and the shell's `shellNavigate` share it. The routing root commits synchronously: in the same call as the history change, it switches the match and unmounts the previous page's elements.

### Mounting rules

Each rule below exists to prevent two waiting states, blank frames, or a page that keeps polling after you leave. For the full reasoning, see the ADR-0031 section "Pages and the surfaces inside them are drawn only by the route tree".

- **Draw only after fetching.** `openManagedRoute(key, props, options)` (`frontend/src/history/managed.ts`) first closes the previous surface in the same container, uses `prefetch` to write the first screen into the shared Query cache, and once everything is fetched, replaces the shell's skeleton and inserts the `.peach-react` host in the same task; the route tree finishes drawing on the spot with `flushSync`. A page must not draw an empty container first and then show its own spinner.
- **Use `isCurrent`, not `AbortSignal`, to detect page changes.** If the user leaves while data is being fetched, nothing is drawn when `options.isCurrent()` is false. In-page components that cannot be left once opened pass `() => true`.
- **Patch a surface that is already open; don't remount it.** When state held by the shell changes (selection mode, a new filter, a new layout), use `updateManagedRoute(container, patch)` to merge it into the current props: the generation stays the same, and half-typed text and scroll position in the page are kept. Before the surface is drawn, this is a no-op. `managedTaken(el)` answers whether the container already belongs to the route tree (drawn or being fetched); `managedEntry(el)` only recognizes the surface that is already drawn.
- **The address bar is the source of truth for in-page state.** When the index, profile, follow, and catalog pages change filters, sorting, or tabs within the page, they hand the change to the shell through `ShellActions`, and `shellNavigate` writes the address and claims it. If it isn't claimed, it is dispatched as a reopen, and the page remounts on every keystroke. When the shell needs to reopen the whole current page, it increments `pageOpens` in `@peach/shell` instead of writing the address.
- **Writes to the address from an effect are queued as a microtask**, with a liveness guard: the routing root commits synchronously, and writing the address synchronously during the commit phase triggers a `flushSync` warning.
- **Leaving is handled at the shell's shared points**, not page by page: `claimSurface` closes `#stats` and `#index`, `showHomeSurfaces` closes `#index`, `#grid` is closed only by `clearCatalogGrid`, and the home new-releases row is closed by `clearHomeFeed`; `releaseManagedRoute` aborts in-flight fetches and removes the host. If a surface closes before it is drawn, the shell's skeleton in the container stays as it is.
- **Resident components talk through imperative handles.** `loadXxx(host)` in `application-residents.ts` opens the component once through `openResidentSurface` and hands over the handle only after it is drawn; the handle writes the store in the component module and then calls `flushSync`, so the component is already drawn when the call returns. Calling a handle during the route tree's commit phase draws nothing; queue it as a microtask.
- **An error takes down only the surface that threw it.** Each surface is wrapped in an error boundary `SurfaceBoundary`, keyed by generation; the root is not wrapped. When a page throws, `failManagedRoute` removes its registration and host, and the shell reopens it the next time it opens; when a resident component throws, only the component is unmounted and the host stays, empty until a refresh. Errors are reported through the root's `onCaughtError`, one entry each time.
- **Split low-traffic pages into route chunks, not `React.lazy`.** In the route tables, use `routeChunk(() => import(...))` (`react/router/route-chunk.ts`); chunks load in parallel with the first-screen fetch, and `page()` is called only after `preload()` resolves. A lazy component always adds one blank frame on its first render ([ADR-0118](../adr/0118-main-bundle-route-chunks.md)).

Pages, in-page components, and resident components are drawn only by `RouterRoot`; don't create another React root. The image lightbox above all pages, the site-wide Toast, and a few standalone overlays (feedback, tutorial bubbles, the server path picker) each have their own root.

### Standalone page bundle

The first-run page (`GET /` when Peach isn't configured), the sign-in page, the authorization result page, and error pages hit by browser navigation live outside the main interface. They are built separately from `frontend/src/react/pages/` into `web/dist/peach-pages.js` and `peach-pages.css`. For these pages, the server returns only a thin shell (`page_shell()` in `src/peach/web_entry.py`); the `data-page` attribute on the mount point `#peach-page` says which page it is, and variables only the server knows are written as escaped `data-*` attributes.

- The page bundle does not load the main bundle or create a Query client, and it makes requests with plain `fetch`: an unconfigured machine has no database yet, and the sign-in page must render when there is no session.
- These two outputs can be read without a session ([ADR-0094](../adr/0094-entry-pages-bundle-public.md)), so they must not import other outputs or embed data derived from the database, configuration, or credentials.
- Controls shared with the configuration page live in `frontend/src/react/settings/`, and each side bundles them into its own bundle.
- These pages are drawn entirely by script; with scripts disabled, only a blank page remains.

## How to write shared state

There is only one test: **does this data have a second reader?**

- If not, use hooks. Expanded, hovered, and current-page state belong to one page only; lifting them up only turns local state into global state.
- If it has a second reader, have both sides read **the same `queryKey`** instead of creating a separate copy of the state. The whole site has only one `QueryClient`, in `frontend/src/query/client.ts` (checked by `tests/test_frontend_build.py`); the shell and components both get it from `@peach/query`. Data written by a page's `prefetch` or by the shell can be read directly by any component's `useQuery`. By default, the client does not retry and does not refetch on window refocus; the values and reasons are written in that file.

### When to split keys

- **Use one key for one source of truth.** If one screen fetches several parts separately, one part ends up fresh and another stale.
- **Split keys only for two sets of data with different rhythms.** The source list is changed by the user, while cover task status is advanced by the background; if they share one key, every polling round redraws the card the user is filling in.
- **A new range means a new key.** When you view the same data over a different range, put the range in the key (such as `['taste', window]`). If the target range is already cached, show it right away. While waiting for data, use `placeholderData: keepPreviousData` to keep the page header and filter controls in place, and show a skeleton in the data area based on `isPlaceholderData`, so the previous range's numbers don't stay on screen as if they were the new result.
- Endpoints and query keys come from the page's data module (such as `react/quality-goals/quality-goals.ts`); components don't assemble them on their own.

### Writes and background tasks

- Use `useMutation` for writes. On success, use `setQueryData` to swap the record returned by the server into the cache instead of refetching the whole page; on failure, keep only the reason in the card, and leave both the cache and what the user just entered untouched. Mutually exclusive actions on the same card share one `isPending`.
- Always follow background tasks with `useBackgroundJob` from `react/background-job.ts`; don't assemble `useQuery` + `useMutation` + an effect in the page yourself. The hook fixes the timing details: an old terminal state read on the first screen does not pass for a new result, and on start, it first swaps in the snapshot for this run and then rereads.
- Actions that write to the database are triggered only by user clicks; irreversible deletions first go through a danger-level confirmation dialog.

### Polling

- To update on a rhythm, use `refetchInterval` instead of starting a separate `setInterval`: polling follows the component and stops on its own when the page changes and the component unmounts. Wrap the interval in `withBackoff` from `frontend/src/polling.ts`: failed reads back off at 4, 8, and 16 seconds, capped at 30 seconds, and one success returns to the normal interval. For hand-written status loops, use `pollUntil` from the same file.
- Only one place drives polling for a given key; other readers don't set `refetchInterval`. When both are on screen, only one request goes out per cycle.
- Normally, the whole site has only one resident check, in `react/result-updates.tsx`. The running tasks it brings back are read from cache only by `react/running-tasks.ts`. Idle pages don't poll their own task status; they use `useRefetchOnTask` (or the `taskKey` of `useBackgroundJob`) to refetch once when the task starts, then pick up the rhythm based on `running`.
- Whether the first screen uses the cache depends on the route metadata: for pages with `refresh: 'reopen'`, a refresh is a re-entry, and `prefetch` does not set `staleTime`.

Example: the "Scan & fetch" card on the library tools page and the resident task dock read the same `LIBRARY_PROCESSING_KEY`. Only the dock drives polling, and the card only reads the cache (`react/library-processing/use-library-processing.ts`).

The shell's own in-memory state (catalog scope, selection set, where details were opened from, one-off requests) also has only one copy, in `frontend/src/shell/`: replace the whole value with `writeShell`, and after modifying it in place, notify subscribers with `notifyShell`.

## Directories and output

| Path | What it is |
| --- | --- |
| `frontend/src/react/bootstrap.tsx`, `application.tsx` | Main interface entry and the `Application` lifecycle |
| `frontend/src/application/` | The shell's application-domain controllers: catalog, follow, entities, index, layout, navigation, media, and global actions; `initializeApplication` in `initialize.js` connects them in startup order |
| `frontend/src/react/router/` | Routing root, the two `<Routes>` groups, the route tables (`managed-routes.tsx`), each page's elements (`pages/`), and the shell action interface (`shell-actions.ts`) |
| `frontend/src/react/<domain>/` | Pages and resident components, one directory per domain |
| `frontend/src/react/components/` | Peach's own compositions; entries missing from the BoardUI registry go here |
| `frontend/src/react/boardui/` | Upstream source copied verbatim from the BoardUI registry; `ORIGIN.md` records the source, and `UPSTREAM.sha256` records per-file hashes |
| `frontend/src/react/evilcharts/` | EvilCharts chart source, copied verbatim |
| `frontend/src/react/pages/` | Standalone page bundle; `index.tsx` is the entry of `vite.pages.config.ts` |
| `frontend/src/history/` | The single browser history (`@peach/history`), mount registration (`managed.ts`), overlay addresses, route metadata, and address canonicalization |
| `frontend/src/query/` | The single `QueryClient` (`@peach/query`) and shared source queries |
| `frontend/src/shell/` | The shell's in-memory state singleton (`@peach/shell`) |
| `frontend/src/appearance/` | Appearance preference store, theme, accent color, density, layout, and glow (`@peach/appearance`) |
| `frontend/src/card-art/` | HTML for covers and avatars, face framing, image fallback, and hover preview (`@peach/card-art`); one copy for the whole site |
| `frontend/src/core/`, `frontend/src/ui-kit/` | Shared utility functions and shared controls; `@peach/legacy/*` is a source alias pointing to them |
| `frontend/src/player/` | Player, based on Video.js self-hosted with the repository |
| `frontend/src/i18n/` | Entry for interface text translation; see [I18N.md](I18N.md) |
| `frontend/src/onboarding/` | Catalog, state, and driver for the post-install tutorial (`guide-*.ts`) |
| `frontend/src/dev/` | Local development tools ([Interface annotation](#interface-annotation)); not included in the output |
| `frontend/src/api.ts` | Fetch wrapper with `AbortSignal` |
| `frontend/test/` | vitest cases; `test/react/` mounts components directly, and the mount helper is in `test/react/render.tsx` |
| `frontend/e2e/` | Real-browser cases, including the smoke test `smoke.test.ts` and design decisions `design-*.test.ts` |
| `frontend/scripts/` | Frontend maintenance scripts (copy checks, translation checks, source map upload) |

All build output is in `web/dist/` and **is committed to Git**:

| Output | Description |
| --- | --- |
| `peach-app.js`, `peach-app.css` | Main interface entry, with fixed file names, referenced by `web/index.html` |
| `peach-app.<name>-<hash>.js` | Chunks for low-traffic pages, dynamically imported by the entry. Each build first deletes the previous batch; when you commit, stage the deletions too |
| `peach-pages.js`, `peach-pages.css` | Standalone page bundle, with fixed file names; only these two can be read without signing in |

### Styles

- Styles for main interface components and shared controls are collected into `peach-app.css` by `frontend/src/react/styles.css`. Rules for markup produced only by `frontend/src` go in a CSS file next to the component and are imported through `styles.css`.
- Tailwind and the legacy stylesheets share the page, and there are a few writing constraints (utility classes are not layered, only `src/react/` is scanned, and Preflight is scoped to `.peach-react`). They are written at the top of `styles.css`; read them before changing styles.
- `src/react/boardui/` is add-only. When you need a different look, wrap the component in a plain element or write a Peach composition of your own; don't add exceptions to lint rules. Card surfaces use `cardClass()` from `components/card.tsx`, and stat cards and segmented controls use `stat-card.tsx` and `segmented.tsx`; pages don't each assemble their own outlined cards.
- For steps missing from Tailwind's utility classes, add `@theme` or `@utility` in `styles.css`; lint does not accept arbitrary values.

Classes the shell also assembles and global skeleton styles are in `web/css/` and `web/board.css`. `web/css/` is partitioned by interface area; `/app.css` is concatenated into a single delivery by `stylesheet_response()` in `src/peach/routes_pages.py` in file name order, and pages fetch only that one file.

- **The two-digit prefix is the cascade order.** When you add a partition, also update `StylesheetPartitionTests.PARTITIONS` in `tests/test_web_ui.py`: where you insert it decides what overrides what.
- **Splits may fall only at brace depth 0, outside comments.** Every partition must close its own braces and comments.

| Partition | Covers |
| --- | --- |
| `01-base.css` | Theme variables, palette, font sizes, glow, button and input primitives, scrollbars |
| `02-topbar.css` | Top bar |
| `03-filterbar.css` | Resident filter layer and pills |
| `04-manage.css` | Management page skeletons, Fieldset, action bars |
| `05-insights.css` | Waiting-state layouts for the stats and taste pages |
| `06-index.css` | Index page skeleton, profile page roster grid |
| `07-entity.css` | Waiting state for profile cards |
| `08-photos.css` | Page scroll lock while the lightbox is open |
| `09-skeleton.css` | Skeletons, shimmer, and per-page skeleton variants |
| `11-identity.css` | Page title glyphs |
| `12-cards.css` | Main area, catalog page header, card grid, hover preview layer, source icons |
| `15-detail.css` | Source file management (locating and catalog reconciliation) |
| `16-settings.css` | Page scroll lock while the settings panel is open |
| `17-overlay.css` | Toast and review masking |
| `18-chips.css` | Tag buttons `chip` |
| `19-immersive.css` | Load more, empty states, selection bar and batch bar, narrow-screen summary table |
| `21-online.css` | Follow page skeleton |
| `22-followmanage.css` | Feedback controls shared by follow and management pages |
| `23-configuration.css` | Card frames for the configuration page skeleton |
| `25-motion.css` | The few rules that select old page elements in in-place state transitions |

### Output caching

Fixed-name entries under `/dist/` and `/app.css` return `Cache-Control: no-cache` and an ETag computed from modification time plus byte count; the browser revalidates every time and gets 304 when nothing changed. Hashed chunks are cached long term. `index.html` uses `no-store`, so the entry always sees the current output.

## Development loop

```powershell
npm --prefix frontend ci          # first time, or after dependencies change
npm --prefix frontend run dev     # vite build --watch: rebuilds web/dist on save
npm --prefix frontend run build   # produces a production build once; required before committing
npm --prefix frontend run typecheck
npm --prefix frontend run lint
```

There is no dev server: `index.html` belongs to the Python service, and you open pages from Peach's own port as usual. Watch mode only writes output back to `web/dist/`; refresh the page to see your changes. `npm run build` builds the main interface first, then appends the standalone page bundle with `vite.pages.config.ts`.

- **If you change `frontend/src`, you must rebuild and put `web/dist/` in the same commit as the source.** There is no Node at runtime; what the server sends is the output in the commit. CI's `web-bundle` job rebuilds and compares `web/dist/`, and fails on any mismatch.
- Write Node scripts as `.ts`, not `.mjs`: Node 24 runs TypeScript directly.
- `npm run lint` checks `src/`, `test/`, and `e2e/`; the design system rules apply only to `src/react/` and exclude the upstream copies of BoardUI and EvilCharts. When `shadcn/no-restyle` reports spacing or appearance on a BoardUI component, wrap the component in a plain element.
- The six `design-system/*` rules from `outtrue` check patterns the shadcn rules don't read: `no-rebuilt-primitives` reports bare `<button>`, `<input>`, and `<textarea>` (BoardUI already has components for them), `no-reach-in-selectors` reports class names such as `[&_svg]:size-4` that restyle a component's internals from outside, `no-important` reports `!`, `semantic-tokens-only` reports raw palette class names (including ones reached through a lookup table), `no-theme-overrides` reports `dark:` colors at the call site, and `prefer-shorthand` reports paired `w-*` and `h-*`.
- The violations that existed when outtrue was adopted are recorded in `frontend/lint-baseline.json` by rule, file, and count, and `frontend/oxlint.config.ts` wires the baseline into the rules: each file's violation count must equal the baseline, and one more or one fewer is an error, so the baseline only shrinks. After you fix existing violations, run `npm --prefix frontend run lint:baseline` to rewrite the baseline, in the same commit as the fix. For a pattern that really must stay, write `oxlint-disable-next-line` with the reason on that line; don't add to the baseline.
- Every entry on the allow lists in `.oxlintrc.json` has an owner; check it before adding or removing one. `ui-configpage`, `ui-configgroup`, and `ui-board-local-nav` are class names shared by the configuration page skeleton and the React page. The four that start with `swiper` are structural class names Swiper looks for; without them it can't find the carousel container. `mono` is the tabular-figure monospace font stack in `01-base.css`, a different set of fonts from Tailwind's `font-mono`. `javedition`, `censored`, `chip`, `geist-button`, `primary`, `popmenu`, and `geist-input` are legacy control class names still used by React pages, and they are taken back when their owners move to React. `shadow-dropdown`, allowed by `no-raw-colors`, is a `--shadow-*` token in the BoardUI theme; the rule only recognizes `--color-*` and would treat it as an undeclared color.
- The browser baseline is Chrome 111, Firefox 128, and Safari 16.4. For values that change with the theme, use `.dark` and custom properties, not `light-dark()`.

Two hard constraints hold across frontend and backend:

- Metadata from the database must not be interpolated into inline JavaScript event attributes: an apostrophe in a real studio name is enough to cause a syntax error.
- Frontend API wrappers must check the HTTP status before reading JSON. Write endpoints return `409` and an error JSON on a read-only conflict; treating that as an ordinary success clears the selection and reloads, and the user only sees the items come back unchanged. Batch actions and details feedback must keep the current selection and show the reason for the failure.

Tests go only through the repository's unified entry point. The `web` domain includes type checking, lint, vitest, and real-browser cases; for usage, see [Testing](TESTING.md). Vitest only strips types when it transpiles and doesn't check them, so type errors are caught by the type check; a passing vitest run alone isn't enough.

## Adding a page

This example adds a new management page; pages in other containers register in the corresponding table.

1. **Data module** `frontend/src/react/<page>/<page>.ts`: endpoint constants, `queryKey`, data types, and pure functions, plus `prefetch<Page>(signal)`: wrap the fetch from `api.ts` in `queryClient.fetchQuery`, passing the signal through to the real `fetch`. Split keys according to [When to split keys](#when-to-split-keys).
2. **Page component** `frontend/src/react/<page>/<page>-page.tsx`: read the same key with `useQuery`; handle writes, background tasks, and polling according to [How to write shared state](#how-to-write-shared-state). Only application actions come in through props or `ShellActions`; reuse utility functions directly from `core/` and `ui-kit/`.
3. **Register the route**: add an entry to the matching table in `react/router/managed-routes.tsx`. Split low-traffic pages with `routeChunk(() => import(...))`, and load them in parallel with `withPage` inside `prefetch`; put the type of the props passed in on open into `react/router/shell-actions.ts`. Register the title and sidebar identity in `ROUTE_META` in `history/route-meta.ts`, and when you need a sidebar entry, register it in `application/navigation-items.ts`. Add the new address to [Route reference](ROUTES.md).
4. **Appearance**: copy entries that exist in the BoardUI registry verbatim into `src/react/boardui/`, and update `ORIGIN.md` and `UPSTREAM.sha256` in the same commit; for anything missing, use a composition from `src/react/components/`. When a second page needs it, move it there instead of copying it. Choose controls according to [Component contracts](UI_COMPONENT_CONTRACTS.md).
5. **Interface text** always goes through translation keys; see [I18N.md](I18N.md).
6. **Component tests** `frontend/test/react/<page>.test.tsx`: use a fake fetch plus the mount helper in `test/react/render.tsx`, and assert the structure, request count, polling rhythm, and what remains after a failure; call `queryClient.clear()` between cases. If there are writes, assert the request body and that input remains unchanged after a failure; if there are background tasks, advance a fake clock to the terminal state, and check that the receipt is sent only once and that no new requests occur after unmounting. Tests that read `page()` directly first wait for `loadRouteChunks()`.
7. **Browser tests**: in `ROUTES` in `frontend/e2e/smoke.test.ts`, state the main content of the new route (the title plus the content area or an explicit empty state). Appearance the user has decided on goes into the `frontend/e2e/design-*.test.ts` for that area: create state with `page.route` and assert by reading `getComputedStyle`. Don't add assertions that read source text.
8. **Build and commit**: run the `web` domain tests, then `npm --prefix frontend run build`, and commit `web/dist/` together with the source.

## Interface annotation

To point at a specific part of the interface, use [Agentation](https://agentation.com): click an element on the page, write your comment, copy the Markdown, and paste it to the agent. How detailed the copied content is depends on Output Detail in the toolbar's Settings, which is saved in that browser once you set it: Standard has only the selector; Detailed adds classes and nearby text; Forensic also adds the full DOM path and computed styles. Use Forensic when you hand it to an agent.

```powershell
npm --prefix frontend run build:agentation   # build once in the checkout where you use it
```

Then add `?agentation=on` to the page address. This loads the annotation tool only on the current page; refreshing or reopening the page does not load it automatically, and you can also use `?agentation=off` to turn it off.

- The output is written to `build/agentation/peach-agentation.js` and served from `/dev/agentation.js`, with the same access token as `/dist/`. Agentation is licensed under PolyForm Shield, which allows only personal use, and it is not distributed with Peach. So the output is not committed to Git, not included in the standalone bundle, and not placed under `web/`, which gets packaged as a whole. In a checkout where it hasn't been built, this route returns 404 and the page silently skips it.
- The output is built locally: after you switch checkouts or upgrade dependencies, rebuild once and refresh the page for it to take effect.
- Annotations don't include source file paths, and component names are minified. To give the agent a steadier handle, add `data-component` to blocks (one of the attributes Agentation collects by default).
- The tool's own global shortcuts are disabled to avoid conflicts with Peach's Esc and arrow keys; use only the toolbar buttons.
- Annotations sync to the local `agentation-mcp` (`http://localhost:4747`), and agents use its MCP tools to read, reply to, and mark annotations as resolved. To register it in Claude Code: `claude mcp add agentation -- npx -y agentation-mcp server`; only sessions opened after registration have these tools. When the service isn't running, annotations are stored in the browser and uploaded once it starts; it only accepts requests from loopback origins. When the browser asks whether to allow the page to access apps and services on this device, choose Allow.

## Dependency manifests

The frontend has two manifests, each responsible for one thing. All versions are pinned exactly, lock files are committed to Git, and the manifests are the source of truth for version numbers:

- `frontend/package.json`: build, runtime, and test dependencies.
- The repository root `package.json`: registers only packages manually vendored into `web/vendor/` or inlined into `web/index.html`; they are synced by `npm run vendor:web` and checked by `npm run check:vendor`. Build dependencies must not be mixed in (checked by `tests/test_dependency_policy.py`).

For dependency admission rules, see [Dependency policy](DEPENDENCY_POLICY.md); for license information, see [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) in the repository root.

Runtime dependencies in `frontend/package.json`:

| Dependency | Why it's used |
| --- | --- |
| `react`, `react-dom` | The frontend's only rendering layer; BoardUI source is React components and runs without a compatibility layer |
| `react-aria-components`, `react-aria` | Interaction and accessibility semantics for BoardUI inputs, checkboxes, switches, dropdowns, and overlays; `react-aria` also provides the Portal that mounts overlays into containers with `.peach-react` |
| `@internationalized/date` | Date types used by date controls |
| `@tanstack/react-query`, `@tanstack/query-core` | Fetching and caching: page `prefetch` and component `useQuery` share one cache; `query-core` is the `QueryClient` itself, shared by the shell and components, and both versions are pinned in sync |
| `@tanstack/react-table` | Column, sorting, pagination, and row selection state for data tables |
| `react-router` | Client-side navigation and the shared browser history |
| `tailwind-merge` | Removes conflicting utility classes when BoardUI's `cx()` merges class names |
| `clsx` | Conditional class name utility required by EvilCharts source |
| `@remixicon/react` | Built-in icons for BoardUI components |
| `recharts` | Drawing layer for EvilCharts and chart cards |
| `d3-sankey` | Layout calculation for the Sankey diagram on the taste page |
| `motion` | Interface motion and the site-wide reduce-motion setting |
| `sonner` | Stacking and interaction for the site-wide Toast |
| `driver.js` | Step-by-step guidance in the post-install tutorial |
| `diff` | Character-level comparison of two pieces of text on the review page |
| `react-markdown`, `remark-gfm` | Rendering help document snippets |
| `@zumer/snapdom` | Capturing the page when sending feedback |
| `skullet` | Waiting-state placeholders for readings on the follow management page |
| `i18next` | Interface text translation |

Development dependencies in `frontend/package.json`:

| Dependency | Why it's used |
| --- | --- |
| `vite` | Builds the main interface, chunks, the standalone page bundle, and the interface annotation tool |
| `tailwindcss`, `@tailwindcss/vite` | Generates styles from the class names actually used in `src/react/` |
| `typescript`, `@types/react`, `@types/react-dom`, `@types/d3-sankey` | Type checking; types catch drift in registries, props, and endpoint responses at compile time |
| `vitest` | Frontend unit tests, sharing config resolution with Vite |
| `happy-dom` | DOM environment for vitest |
| `playwright-core` | Browser driver for `frontend/e2e/`; drives only the local Chrome and doesn't download browsers; cases run on `node:test` |
| `oxlint`, `@shadcn/lint`, `outtrue` | `npm run lint`: Oxlint rules cover source and tests, and the shadcn and outtrue design rules check Peach's own React source; the rule set is in `frontend/.oxlintrc.json`, and the entry point `frontend/oxlint.config.ts` only wires in the baseline. The outtrue rules are still changing, so after an upgrade, rewrite the baseline and check how the counts changed |
| `oxc-parser` | Parses source for the copy-check and translation-check scripts |
| `@sentry/vite-plugin`, `@sentry/cli` | Generates and uploads browser source maps at build time, for restoring error reports |
| `agentation` | Local interface annotation tool, built separately and not included in the output (see [Interface annotation](#interface-annotation)) |

Repository root `package.json`:

| Dependency | Why it's used |
| --- | --- |
| `@videojs/cdn` | Self-hosted modules for the Video.js player |
| `swiper` | Carousel, thumbnails, and zoom in the photo lightbox |
| `@fontsource-variable/inter` | Interface font Inter |
| `lucide-static`, `@phosphor-icons/core`, `healthicons`, `remixicon` | SVG icons inlined into `web/index.html` |

React tests assert against the real DOM with `createRoot` plus `querySelector` and don't use `@testing-library/react`; see [Dependency policy](DEPENDENCY_POLICY.md#evaluated-candidates-not-adopted) for the reason.
