<!-- translated-from: docs/zh-CN/adr/0076-evilcharts-recharts-charts.md sha256:cf8fd68503b0 -->

# ADR-0076: Charts on the stats and taste pages move to Recharts + EvilCharts, while heatmaps and flow charts stay custom-drawn

**English** · [简体中文](../zh-CN/adr/0076-evilcharts-recharts-charts.md)

- Status: Accepted
- Date: 2026-09-26
- Revised by: [ADR-0118](0118-main-bundle-route-chunks.md) ("every page pays for the extra size" no longer holds once low-frequency pages are split out of the bundle)
- Relations: the React + BoardUI frontend of ADR-0031; `frontend/src/react/evilcharts/ORIGIN.md` records the source and differences

## Context

The radial charts, radar, ranking bars, heatmaps, and flow charts on the Stats and Taste pages were all hand-written SVG, each with its own set of geometry functions. Hovering only changed the reading in the card
header; there were no tooltips and no entrance animations. On 2026-09-26 the user asked for the charts on these two pages to be rewritten with EvilCharts (`https://evilcharts.com/docs`) as a reference,
using the same styling to add data not yet shown, starting with the production pages.

EvilCharts is a set of chart components in shadcn registry form, MIT licensed, with both a Recharts branch and an ECharts branch. Components are copied into the project as source,
the same way BoardUI is integrated (ADR-0031).

## Decision

**1. Use the Recharts branch, with the source copied verbatim into `frontend/src/react/evilcharts/`.** Dependencies are pinned to `recharts@3.8.0`,
`motion@12.43.0`, and `clsx@2.1.1`. This branch draws SVG and series colors are CSS variables: `ChartConfig` uses
`var(--color-chart-N)`, so light and dark follow BoardUI tokens without reading color values in JS; tooltips and axis ticks use Tailwind
classes, which work once bridged to existing BoardUI tokens. Upstream files aren't changed; the differences (path aliases, `cn`, semantic color names, reduced motion, tooltip content,
lint exclusions) all live in Peach's own files, guarded by `UPSTREAM.sha256` and `tests/test_frontend_build.py`. Tooltip content had to be restructured
because the `grid` class used by the upstream container has the same name as `.grid`, the card grid in the legacy stylesheet.

**2. Don't use the ECharts branch.** ECharts draws on canvas by default, and colors are literal values in the option: switching between light and dark means rereading
tokens in JS and resetting the option, Tailwind classes and `@theme` can't reach anything in the chart, and the BoardUI token system breaks off at the chart.
It's also an entire charting engine, and the React island is a single-bundle build (`codeSplitting: false`), so every page pays for the extra size.
Recharts is a React component tree, living in the same root as the existing React Aria and Query, and uses React state directly.

**3. Heatmaps stay custom-drawn, visually aligned with EvilCharts.** Recharts has no heatmap type, and neither does EvilCharts' Recharts branch;
one `rect` per cell is already the minimal implementation, and switching libraries offers nothing to reuse. The heatmap card moves to `frontend/src/react/charts/`, shared by the Stats page's
playback times and the Taste page's browsing times: cell colors use `chart-*`, other cells fade on hover, the tooltip shares the surface of
`frontend/src/react/charts/chart-tip.tsx` with EvilCharts charts, and the header reading still follows the cell being pointed at.

**4. Flow charts keep `d3-sankey`.** EvilCharts' Sankey chart generates CSS variables and gradient ids from node names, and creator names can't be used directly as
identifiers; node labels can only show the node total, while Peach needs to show clue proportions on the right; and neither nodes nor flows can receive keyboard focus. Switching over would require going back to fill in all
three, an uncontrollable amount of change, so only the card shell and header are shared.

## Consequences

- Radial charts, the radar, and bar charts are drawn by EvilCharts components, with hover tooltips and entrance animations; when the system has reduced motion turned on, Recharts
  animations (`isAnimationActive="auto"`) and Motion-driven bar growth draw the final state directly.
- The Stats page adds breakdowns of duration ranges, quality ranges, file types, recent playback times, and play counts; the charts on the Taste page look the same as on the Stats page.
- When upgrading EvilCharts, copy the files again and recompute the hashes; if upstream changes component interfaces, the compositions in `../charts/` change accordingly.
