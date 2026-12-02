<!-- translated-from: docs/dev/BOARD_UI.md sha256:025dd4c28fb6 -->

# BoardUI mapping

This document records how Peach interface controls correspond to [BoardUI](https://www.boardui.com/) entries: which upstream each control follows, whether it's copied as is, restyled, or written by Peach, what it deliberately deviates from and why, and which evidence file holds the proof. It is for contributors and maintainers who change the interface; when a code comment says "registered in BOARD_UI", find the evidence through the mapping table here.

How the four interface documents divide the work:

| Document | Question it answers |
| --- | --- |
| [Design guidelines](DESIGN_GUIDELINES.md) | Why it's done this way and what counts as good |
| [Interface component contracts](UI_COMPONENT_CONTRACTS.md) | Which component and which token to use, and how each state looks (the single source of current rules) |
| This document | Which BoardUI entry a Peach control corresponds to, with deliberate differences and reasons |
| [Interface acceptance preview](UI_PREVIEW.md) | How to start an interface preview for people to look at |

This document doesn't contain component choice rules, measured pixels, or upstream hashes: the former are in the component contracts, and the latter are in the evidence files in `docs/reference-snapshots/`. For terms (deliberate difference, not obtained, legacy layer, and so on), see the [Glossary](GLOSSARY.md).

## Adoption principles

- **Copy verbatim; don't change the copy.** BoardUI's public implementation is built on React Aria. Following [ADR-0031](../../adr/0031-frontend-react-boardui-tailwind.md), the source of registry entries is copied verbatim into `frontend/src/react/boardui/` and checked file by file against `UPSTREAM.sha256`. When you need a different composition or appearance, compose it in Peach's own directories and record the difference in `frontend/src/react/boardui/ORIGIN.md`.
- **Legacy pages go through the visual layer.** Pages not converted to React are adapted by the shared HTML controls and native keyboard behavior in `frontend/src/ui-kit/`. `web/board.css` is a visual layer on top of `web/css/`, loaded with the page, with no switch: the base for size, color, and layout is in `web/css/`, and `board.css` only overrides. Its selector specificity must beat the base, so read both files when you change styles.
- **Adopt visuals and component semantics, not the framework.** Peach keeps Vite, FastAPI, and its existing media behavior; interactions with no Board equivalent, such as the video player, photo lightbox, and immersive queue, keep their dedicated implementations, and only the surrounding cards and controls are unified.
- **Pro is only an appearance reference.** Pro templates and charts are referenced only for their public appearance and information hierarchy; paid source isn't used. Peach's own charts don't claim to come from Pro and don't promise Pro update rights.
- **When evidence is insufficient, write "not obtained".** Upstream behavior, values, or source that can't be obtained are written as "not obtained" and aren't replaced by guesses; for evidence levels, see [`peach-reference-evidence`](../../../.claude/skills/peach-reference-evidence/SKILL.md).

## Licenses

- BoardUI's free source is used under the MIT terms stated on its official site; the license text is in `web/vendor/boardui-LICENSE.txt`, and the copied scope and entry hashes are in `frontend/src/react/boardui/ORIGIN.md`.
- Remix Icon is registered under the Remix Icon License included in the package (`web/vendor/remixicon-LICENSE.txt`, `web/vendor/remixicon-ORIGIN.md`); the Apache 2.0 stated on its official site doesn't replace the actual package license.
- The full table of third-party components and licenses is [`THIRD_PARTY_NOTICES.md`](../../../THIRD_PARTY_NOTICES.md) in the repository root.

## Control mapping table

Adoption modes: **As is** = the verbatim-copied BoardUI entry is used directly; **Restyled** = reuses upstream structure or parameters, with appearance or behavior adjusted for Peach; **Peach-written** = there is no upstream source, so Peach implements it from the public appearance. The files linked in the evidence column are all in `docs/reference-snapshots/`.

| Peach control | BoardUI entry | Adoption mode | Deliberate differences and reasons | Evidence |
| --- | --- | --- | --- | --- |
| `Button`; legacy layer `.primary` | Button | As is (React); restyled (legacy layer) | Wider horizontal padding: Chinese characters are wider than Latin ones, and with equal padding on all sides, the text touches both edges; pressing doesn't follow the upstream scale, since the gradient change already reads as pressed | [Button measurements](../../reference-snapshots/boardui-pro-access-card-measured.md) |
| `IconButton`; filter overlay `FilterIconButton` | Icon Button | As is; the filter overlay uses a wrapper | Icon-only buttons clear the default padding; the favorites entry, Shuffle, and metadata update share the same wrapper | [Registry record](../../reference-snapshots/boardui-registry-measured.md) |
| `LinkButton`, `ButtonLink` | Link Button | As is | External links keep the external-link glyph and blue text; the glyph on buttons with text uses `--icon-inline` instead and scales with font size | [Registry record](../../reference-snapshots/boardui-registry-measured.md) |
| BoardUI `Input`, `HintText` | Input | As is | `errorMessage` associates the validation error with its input | [`upstream/boardui-input.json`](../../reference-snapshots/upstream/boardui-input.json) |
| Numeric settings with units (`NumberSetting`) | Number Field, Switch | As-is components with Peach validation | The unit follows the number field, with range errors below it. Turning off an optional setting hides the field. Turning it back on restores the last valid value | [Number setting](../../../frontend/src/react/settings-panel/number-setting.tsx) |
| BoardUI `Switch`; legacy Toggle | Switch | As is; restyled (legacy layer) | Keeps checkbox and switch semantics | [Registry record](../../reference-snapshots/boardui-registry-measured.md) |
| `SegmentedRadioGroup`; legacy Switch (radio segments) | Segmented Control | Restyled | The dark-theme thumb is one step brighter than the track: Peach's dark pages are deeper, and the upstream value would match the track; uses the compact tier when in the same row as the sort button | [Page comparison](../../reference-snapshots/boardui-pages-measured.md), [Settings and tabs](../../reference-snapshots/boardui-settings-tabs.md) |
| `Select` (`frontend/src/react/components/select.tsx`) | Select | As is, plus a prefix | Accepts a text `prefix`, so dropdowns in toolbars show what they select without being opened; the panel's minimum width follows the trigger | `frontend/src/react/boardui/ORIGIN.md` |
| BoardUI `Checkbox`; legacy `.ui-pcheck` | Checkbox | As is; restyled (legacy layer) | The unchecked border in dark theme is raised one step, or the box can't be seen in dark theme; the legacy layer uses the sprite to simulate the stroke animation | [Tables and checkboxes](../../reference-snapshots/boardui-table-measured.md#checkbox-与-checkbox-card) |
| `CheckboxCard` (follow source rows) | Checkbox Card | As is | Checkbox on the left, the right of the row left for action buttons; selected rows get a focus-ring-colored outline | [Tables and checkboxes](../../reference-snapshots/boardui-table-measured.md#checkbox-与-checkbox-card) |
| `RadioCard`, `Radio` (review candidates) | Radio Card, Radio | As is | Expanding the evidence uses collapsible body text outside the radio card, so it doesn't select the source | [Review cards](../../reference-snapshots/boardui-review-cards.md) |
| `BoardTabs`, `PillTabList` (management navigation, page sections, review categories, configuration sections, search autocomplete categories) | Tabs (PillTab) | Restyled | The gray selected surface uses Peach's neutral color; React Aria collections mount the decoration layer through a Portal; Peach's routes, tab semantics, and arrow keys are kept | [Settings and tabs](../../reference-snapshots/boardui-settings-tabs.md) |
| Legacy underline tabs (`wireBoardTabs`, `wireBoardSegments`) | Tabs, Segmented Control | Restyled | Rearranged to the upstream font size, spacing, and count badges | [Page comparison](../../reference-snapshots/boardui-pages-measured.md) |
| Settings overlay, favorites window (`settings-rows.tsx`, `SettingsDialogClose`) | Settings Modal | As is (settings rows); restyled (shell) | Navigation uses a glass material; the favorites window reuses the settings overlay layout without introducing page Tabs or a tree hierarchy | [Settings and tabs](../../reference-snapshots/boardui-settings-tabs.md), [Page comparison](../../reference-snapshots/boardui-pages-measured.md#收藏窗口2026-10-14) |
| `ModalFrame` | Modal | Restyled | The backdrop uses Peach's semantic color `--color-scrim`; Portal and instant keyboard close are kept | [Overlay evidence](../../reference-snapshots/boardui-overlays-measured.md#modal) |
| Menu panels (anchored menus, Select, context cards, library menu, search suggestions, notification center menu) | Dropdown (`menu-styles.ts`) | Upstream parameters as is | All dropdowns site-wide share the same open/close motion; panel border and shadow keep the Board layer's style (upstream values not obtained) | [Overlay evidence](../../reference-snapshots/boardui-overlays-measured.md#dropdown-菜单开合) |
| Toast (`frontend/src/react/toaster.tsx`) | Notification surface plus Sonner's stack | Peach-written | No status circle or countdown bar; single-paragraph body, at most one undo; the success state uses the primary color (upstream token not obtained) | [Overlay evidence](../../reference-snapshots/boardui-overlays-measured.md#notification-与-toast) |
| `BoardNotificationCenter` | Notification Center | Restyled | Connected to Peach's notification categories, localization, navigation, and retry on the right | [`upstream/boardui-notification-center.json`](../../reference-snapshots/upstream/boardui-notification-center.json) |
| `Note`, Banner | None (Announcement not obtained) | Peach-written | Persistent feedback stays where it happened, failures carry a retry entry, and they aren't turned into notifications that disappear on their own | [Overlay evidence](../../reference-snapshots/boardui-overlays-measured.md#notification-与-toast) |
| Site-wide tooltips (`frontend/src/board-tooltip.ts`) | Tooltip | Restyled | Positioned with the native Popover; meaning and keyboard focus visibility are kept | [Registry record](../../reference-snapshots/boardui-registry-measured.md) |
| `DataTableFrame`, `DataTable` (driven by TanStack Table) | Table; Data Table read but not copied | As is (Table) plus Peach compositions | Selected rows get a thin blue background; the compact-tier segmented control isn't adopted; rows aren't focusable, and focus lands on controls inside cells | [Tables and checkboxes](../../reference-snapshots/boardui-table-measured.md) |
| Index search and tag suggestions | Search Field, ComboBox | As is | Index search filters by the entered text. Tag entry offers a list of candidates | [Upstream entries](../../../frontend/src/react/boardui/ORIGIN.md) |
| Work row menus | Context Menu | As is with Peach row actions | Right-clicking or long-pressing opens the menu. Selection and detail actions follow the page’s own behavior | [Upstream entries](../../../frontend/src/react/boardui/ORIGIN.md) |
| Uploads and capacity readings | File Upload, Progress, Meter | Peach drop target with upstream indicators | Each entry point validates the accepted file types and counts. Upload progress follows request-body bytes and waits for the server response after transfer | [Upstream entries](../../../frontend/src/react/boardui/ORIGIN.md) |
| `Pagination`, `DataTableFooter` | Pagination | As is with localization | `TemplateCopyProvider` localizes page numbers for screen readers. Previous and next page labels use the current language | [Tables and checkboxes](../../reference-snapshots/boardui-table-measured.md#pagination) |
| `Chip`; tags on the filter bar | Chip, Badge | As is (Chip); Peach-written (tags) | Active filters are based on the tags in the details panel, with a remove button: each one must be removable in place and recognizable as the same term across pages | [Page comparison](../../reference-snapshots/boardui-pages-measured.md) |
| BoardUI `Avatar`; identity avatars | Avatar | As is, plus a dark-theme exception | Image-less avatars don't use the upstream dark default background, which matches the card surface | [Page comparison](../../reference-snapshots/boardui-pages-measured.md) |
| Sidebar and switcher | Sidebar | Restyled | The database identifier goes into a disc, and hover and expanded states share the same ring; mobile uses a backdrop | [Page comparison](../../reference-snapshots/boardui-pages-measured.md#排名列表批量条与侧栏切换器2026-09-08) |
| `StatCard`, `PlainStat`, `SnapshotStat` | Stat Cards | As is for static readings, with Peach compositions | Taste summaries and resource sync use the footer to show the source or scope. Interactive cards keep their actions. Change badges appear only when a comparison is available | [Page comparison](../../reference-snapshots/boardui-pages-measured.md#首页两排复核分页与数据管理页2026-09-09) |
| `ExpandableRanking` and ranking bars | Bar List (Pro not obtained) | Peach-written | Keeps the bottom fade and expansion height transition; shows final values directly, with no entrance animation | [Page comparison](../../reference-snapshots/boardui-pages-measured.md) |
| Stats and taste charts (radial, radar, heatmap, flow) | Radial, Radar, Heatmap, Sankey (Pro not obtained) | Peach-written | Implemented from the public documentation; the radar is drawn only with at least three valid dimensions; implementation and dependencies are in ORIGIN | [Registry record](../../reference-snapshots/boardui-registry-measured.md#charts-公开行为) |
| Folder tree and breadcrumbs | Tree View, Breadcrumb, Direction | As is | Breadcrumb buttons use Peach navigation; Next.js isn't introduced | [Page comparison](../../reference-snapshots/boardui-pages-measured.md#目录浏览2026-10-17) |
| Outer frame of setup, sign-in, and error pages (`frontend/src/react/pages/auth-card.tsx`) | Auth Card | Peach-written from the public design | Sign-in is at most 400px wide and setup is at most 560px wide. The card uses `background-primary-default` in light mode and `background-secondary-default` in dark mode and holds the path, access mode, and password forms | [Page comparison](../../reference-snapshots/boardui-pages-measured.md#首次设置页2026-09-10) |
| Scan and fetch buttons (`ProcessingActions`) | Split Button appearance, `menu-styles.ts` | Peach-written | The trigger is an `iconOnly` `Button`, and the panel uses the React Aria `Popover`; `DropdownTrigger` doesn't fit into `Button`'s size tiers | `frontend/src/react/boardui/ORIGIN.md` |
| Resident processing tasks, three processing intensity levels | Agent Progress, Composer Panel Effort (public demos) | Peach-written | Progress advances with real server stages and doesn't treat timing as completion | [Scan task controls](../../reference-snapshots/processing-task-controls.md) |
| Post-install tutorial card | NotificationViewport, Announcement; RareUI Task List | Peach-written | Tasks are checked off automatically by actual state and can't be checked manually | [Post-install tutorial](../../reference-snapshots/rareui-boardui-post-setup-tutorial.md) |
| AI Assistant conversation and input area | Multi-agent Chat, Composer Attachments; references the public pages of Chat Starter, Questionnaire, Web Search, Agent Progress, and Task List | Peach-written | Suggested replies come from the current round's model response, and number keys work only inside the suggested reply area; the query trace changes with actual request state | [Multi-agent Chat](../../reference-snapshots/boardui-multi-agent-chat.md), [Conversation attachments](../../reference-snapshots/boardui-composer-attachments.md) |
| Narrow-screen search box morph | None (based on liquid-gooey) | Peach-written | The outline morphs elastically, without substituting clipping or opacity | [Search morph](../../reference-snapshots/liquid-gooey-search-measured.md) |
| Video player, photo lightbox, immersive queue | No direct replacement | Peach-written | Keep dedicated interactions; only the surrounding cards and controls are unified | — |

## Controls missing upstream and written by Peach

The following controls have no corresponding source in the BoardUI registry and are written by Peach in `frontend/src/react/components/` and other directories; for each one's implementation location and reason, see "Parts not copied verbatim" in `frontend/src/react/boardui/ORIGIN.md`.

- Feedback and waiting: `Note`, `TaskProgress`, semantic waiting animations, `EmptyState`, the Toast stack, and skeletons. Determinate progress uses the BoardUI bar or circle.
- Structure and collapse: `Fieldset`, settings sections, `CollapseRegion`, and the overlay scrollbar. `Disclosure` uses `AccordionItem` for ordinary explanations and native `details` for searchable settings and row disclosures.
- Selection and actions: `SelectionDock`, the icon picker overlay, the two-option switch, `ProcessingActions`, the three processing intensity levels.
- Data display: readings that double as tabs, rankings, radial charts, radar charts and ranking bars, heatmaps, flow charts.
- Media: video player, photo lightbox, immersive queue, media carousel.

## How to update

1. Before aligning with or upgrading an upstream entry, gather evidence according to [`peach-reference-evidence`](../../../.claude/skills/peach-reference-evidence/SKILL.md): first obtain live behavior and source, and write "not obtained" for what you can't get.
2. Write measured values, upstream hashes, and the comparison process into the evidence file on the same topic in `docs/reference-snapshots/` (BoardUI uses `boardui-*`); mutable upstream originals are locked by `docs/reference-sources.json`.
3. For verbatim-copied entries, recopy them according to `frontend/src/react/boardui/ORIGIN.md` and recompute `UPSTREAM.sha256`.
4. In this document, update only the row in the mapping table: adoption mode, deliberate differences and reasons, and evidence link. Current interface rules are changed in [Interface component contracts](UI_COMPONENT_CONTRACTS.md).
