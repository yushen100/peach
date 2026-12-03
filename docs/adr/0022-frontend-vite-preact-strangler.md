<!-- translated-from: docs/zh-CN/adr/0022-frontend-vite-preact-strangler.md sha256:45d57e6ad5b7 -->

# ADR-0022: The frontend moves to Vite + TypeScript + Preact with page-by-page strangler migration

**English** · [简体中文](../zh-CN/adr/0022-frontend-vite-preact-strangler.md)

- Status: Superseded by ADR-0031
- Date: 2026-09-02
- Notes: The strangler migration, committing build output, the `/dist/` route, and the single test entry point still apply
- Superseded by: [ADR-0031](0031-frontend-react-boardui-tailwind.md) (the framework and styling choice changes to React + Tailwind v4 + BoardUI; the strangler migration, committing build output, the `/dist/` route, and the single test entry point carry over)
- Revised by: [ADR-0118](0118-main-bundle-route-chunks.md) ("file names are fixed, without hashes": low-traffic pages are split into hashed chunks)
- Relations: Refines ADR-0001's "separate web surface"; replaces the literal constraint "no React rewrite" in AGENTS.md (the conclusion is unchanged: no wholesale rewrite); ADR-0014's Video.js is kept.

## Context

`web/app.js` is a single 6.7k-line file with no build step and no types, and `app.css` is 2.4k lines; page switching relies on a 25-branch `if` chain, four card templates are each written separately, and `let` state referenced by earlier functions only works because the runtime timing happens not to hit the TDZ. The behavior contract is locked down by about 1600 source-string assertions in `tests/test_web_ui.py`, so changing one implementation means changing a batch of tests.

These costs were tolerable in a personal project. The project is about to be open-sourced as a general self-hosted single-user media app, after which there will be more than one maintainer, and each page will grow more state (follow updates, review, playlists, batch panels). Without types and a component model, every change by a new contributor would require reading the whole file to confirm that nothing else broke on other pages.

Options evaluated but not adopted:

- Staying vanilla and only splitting into ES modules: solves file size but not state management or types; tests could still only assert on source strings.
- Preact + `htm` without a build step: gets a component model, but no type checking, no tree-shaking, and no editor support for template strings.
- A full React / Vue rewrite: violates "only delete old code after the replacement implementation passes its tests", and migrating 6.7k lines of code at once has no intermediate state that can be accepted.
- StyleX (Linear's approach): aimed at style governance across multiple teams, themes, and platforms; Peach has only one set of CSS variables and two themes, and the benefit doesn't outweigh the build chain complexity.

## Decision

- All new frontend code uses **Vite + TypeScript (strict) + Preact + `@preact/signals`**, with the source in `frontend/` and unit tests in vitest.
- **Strangler migration**: the old `web/app.js` keeps owning the shell, navigation, and all pages not yet migrated. Each page is rewritten as a Preact "island", mounted by the old router through the `mountIsland(name, el, props)` / `unmountIsland(el)` contract exported by `frontend/src/islands.ts`; the old page's render function is deleted as soon as the island passes the page source tests and vitest, and no dual implementation is kept.
- Migration order: small, self-contained pages first (a single GET, no shared DOM), then entities, follow updates, and the player; finally the shell and the router itself are migrated in and `web/app.js` is deleted. Each migration covers one or two pages and is integrated as a separate branch.
- **Build output is committed**: `npm run build` outputs to `web/dist/` with fixed file names without hashes, committed to Git. The Python service, PyInstaller packaging, and the macOS read-only runtime don't need Node; in CI, `git diff --exit-code web/dist` prevents drift between source and output.
- **The single test entry point is unchanged**: `scripts/test.ps1` / `scripts/test.sh` gain a `web` domain that runs vitest when Node is present and explicitly skips with an explanation when it's missing; `full` includes it.
- The server adds a static `/dist/{path}` route with the same path traversal, extension, and cache header checks as `/js/{name}`; no CDN is introduced.
- The existing manually vendored video.js / swiper / lucide are left alone for now; whether to switch them to npm dependencies bundled by Vite is decided when the corresponding pages are migrated.
- Keep the number of direct dependencies minimal, and register each dependency with a one-sentence purpose in [docs/dev/FRONTEND.md](../dev/FRONTEND.md); versions are pinned exactly and the lockfile is committed.
- The test contract shifts from "source strings" to "user-visible text, `data-*`, `aria-*`, routes, and API paths"; pure functions (route matching, duration formatting, tag display names, fallback chain resolution) are first extracted into `web/js/*.js` modules so vitest can test them directly.

## Consequences

- Contributors need Node 24+ to change the frontend; changing only the backend still doesn't need it.
- `web/dist/` output diffs appear in frontend PRs; reviewers only need to look at `frontend/src/`.
- During the migration there are two ways of rendering, with the boundary fixed by the island contract; each page can belong to only one of them.
- `tests/test_web_ui.py` is trimmed accordingly as pages move out; keeping old render functions just to preserve assertions isn't allowed.

## Acceptance gate

- Each migration branch: the target page is functionally equivalent on desktop and at 390×844, `-Scope web` and `full` are all green, and `web/dist/` matches the source.
- Definition of migration complete: `web/app.js` is deleted, `index.html` mounts only one entry point, and the frontend sections of AGENTS.md and the README only describe `frontend/`.
