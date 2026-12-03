<!-- translated-from: docs/zh-CN/dev/DESIGN_GUIDELINES.md sha256:84b7956f2fa0 -->

# Peach design guidelines

**English** · [简体中文](../zh-CN/dev/DESIGN_GUIDELINES.md)

This document explains why the interface is designed the way it is and what counts as good: principles, bad and good examples, and the questions you must answer during acceptance. It is for contributors and maintainers who design and review pages, controls, media viewers, and task feedback. Which component or token to use and how each state looks are written only in [Interface component contracts](UI_COMPONENT_CONTRACTS.md); the mapping between Peach controls and BoardUI entries is in [BoardUI mapping](BOARD_UI.md); for starting a preview, see [Interface acceptance preview](UI_PREVIEW.md); for the agent's execution and acceptance workflow, see the [Web UI skill](../../.claude/skills/peach-web-ui/SKILL.md). These guidelines direct future implementation; they don't mean every page has already been checked item by item.

Open Claude UI provides supplementary reference for this document. For the scope of adoption and gaps in the source, see [Reading and trade-offs](../reference-snapshots/open-claude-ui.md). Its descriptions of Claude's official implementation are third-party claims, and Peach adopts only principles that can be explained by its own needs. Actual parameters follow the project's existing tokens, component contracts, and local acceptance.

## 1. Build hierarchy with content

- First distinguish areas with whitespace, headings, alignment, and existing surface colors. Closed borders mark the boundaries of standalone objects, input controls, or overlays; body text, toolbars, and secondary groups within one container usually use whitespace or a one-sided divider.
- "A single outer frame" is the default judgment for reducing repeated decoration. Standalone editable fields, accessible focus rings, and the necessary boundaries of data tables are still kept according to the component contracts.
- Keep the existing object boundaries of standalone task, creator, and metric cards. Before adopting a reference principle, point out a specific reading or operating problem and compare using the same data; reducing the number of cards is not in itself grounds for an improvement.
- Cards placed directly on the page are distinguished from the page by their fill, with no added outline; outlines are reserved for cards whose fill can't be told apart from the surface they sit on (a white card inside a gray card, a code block inside a card).
- Dividers inside a card come in two kinds by purpose: lines that separate areas such as body, lists, and footer reach both card edges; row dividers within one list align their left end with the text in the row and reach the card edge on the right.
- Keep control geometry stable across normal, hover, selected, focus, and busy states. When a border takes part in layout, reserve the same width; focus uses the existing outline/ring and doesn't change size by thickening the border.
- Check body text, secondary text, dividers, and overlays separately in light and dark themes. Subtle surface contrast must still leave controls and focus recognizable; colors, font weights, corner radii, and shadows all reuse Peach's semantic tokens.

Bad example: the video details shell, synopsis, action bar, and each block of explanation are each wrapped in their own closed card. Good example: the details keep the shell, the synopsis is laid out naturally, the action bar uses whitespace or one divider, and standalone fields keep their own input boundaries.

## 2. Let typography fit the content

- Continuously changing readings such as time, counts, and progress use tabular figures, with stable units and precision; labels, names, and body text keep their corresponding text styles.
- Choose wrapping and truncation by content: titles and descriptions keep semantic reading, while resource identifiers such as paths, file names, and URLs use the existing middle ellipsis; full values that need review have an explicit way to view or copy them.
- Long strings wrap safely in the content area that actually holds them, and flex/grid children are allowed to shrink. Buttons, badges, and short labels must not be squeezed into a vertical column of single characters.
- Icons on the same line as text (leading icons on buttons with text, bylines, tags, navigation, site logos) use `--icon-inline` (`1.2em`) and scale with the font size of their text. This is based on measurement: in 14px body text, the ink of a Chinese character is about 13px, and sprite strokes take up about 75% of a 24-unit frame, so a `1.2em` frame makes the two the same height. `cap` measures only Latin capitals (about 10px at 14px), so the Chinese interface doesn't use it to size icons.
- Standalone icons (icon-only buttons, play and fast-forward on covers, status dots, avatars, color swatches) don't follow the text; they take a fixed value from the size tier of their control. When the sidebar navigation collapses into an icon column, it still uses `--icon-inline`, so icon size doesn't change between expanded and collapsed.
- Links that point outside the site (source pages, official sites, reference sites, documentation, another Peach's write endpoint) always open in a new tab with `rel="noopener noreferrer"`, using `<a>` or a link button rather than a button plus `window.open`, so they can be middle-clicked and their address copied. External links with text have an external-link glyph after the text (`RiExternalLinkLine` on the React side, `icon('external-link', 'ui-externalmark')` in HTML strings, both sized `--icon-inline`); the ready-made form on the settings page is `ExternalLink`. Links that show only a site logo or brand icon don't get it. When Peach changes port or returns to its own entry after first-time setup, it still navigates in the current page, and external player protocol links don't open a new page either. The external-link glyph only means "leaving Peach"; in-app navigation doesn't use it.
- Verify icons and text against the actual baseline of the current font; adjust number scaling, fixed negative offsets, and variable font axes only when you have the actual font and pixel evidence. Keep the project's existing Chinese font fallback and the criteria for input font size on phones.

## 3. Adapt to the component's available width

- Page layout is decided by the viewport; reusable components that can be embedded in the sidebar, details, or overlays are decided by their own container width. Breakpoints go where the content still fits, not copied from an external product's screen widths.
- When a toolbar tightens, first reduce auxiliary information, then shorten labels that stay understandable, then move secondary actions into an existing menu; the primary action, the current selection, and recovery entries stay reachable.
- Hide text only when the icon's meaning is clear and it has an accessible name. Mutually exclusive options keep the visible name of the current option; a row that can't be compressed clearly uses local horizontal scrolling or wrapping.
- In acceptance, check the same component in a narrow container on a wide page, as well as on desktop, on a phone, with long Chinese text, long resource names, and enlarged text. When columns can't fit their necessary content, switch to a single column or an existing overlay.

## 4. Input and focus come first

- During input method composition, Enter, arrow keys, and Escape serve the candidate list first; search, submission, and suggestion menus must not take them over by mistake. Use composition events and the native `isComposing`; when compatibility really requires it, add a `keyCode === 229` check, and verify with Chinese and Japanese input.
- Handle Escape by the current interaction layer: first exit input candidates, a suggestion menu, or a drag, then handle the outer dialog. Intercepting the outer close must not prevent the input method from finishing its own operation.
- A group of mutually exclusive options uses the corresponding Tabs/radio contract; after arrow-key navigation, the option is visible within its own scroll area, and Tab can leave the group. Menus skip unavailable items, and empty lists and dynamically removed items have a clear destination for focus.
- Modal layers reuse the focus management of native dialog or React Aria; on entry, give meaningful focus, and on close, return focus to the trigger if it still exists. If the trigger is gone, return focus to a reasonable entry in the current area.
- Secondary actions that appear on hover are also reachable by keyboard focus and on touch screens; hidden or collapsed content leaves no Tab stops behind.

## 5. Keep the user's reading position

- Appended content, background refreshes, and local state changes don't steal the scroll position. Keep following only when the user is already following the latest content; active wheel, touch, or keyboard browsing stops following immediately.
- Task logs that auto-follow provide a "Jump to latest" entry. Cooldown time and bottom tolerance are for filtering programmatic scrolling and must not force someone who is reading back to the bottom when the timer ends.
- Edge fades only hint that there is more content in that direction; remove the fade on a side with no overflow or once scrolled to that edge. Keep visible space for the first and last text, focus rings, and actions, and recompute when content or container size changes.
- Multi-stop opacity curves are an optional visual approach for fades; their strength and distance must be verified on Peach's themes and media backgrounds. Scroll state and unmount cleanup continue to be handled by the existing Scroller/overlay scrollbar.

## 6. Gestures can be interrupted and recovered

- Click and drag are distinguished by an explicit movement threshold. Once a drag starts, show the dragged object and the real drop position; when the drag finishes, don't also trigger the object's click action.
- Pointer capture, `pointercancel`, lost capture, Escape, and unmount all have cleanup paths. Canceling returns to the starting state; reordering also provides an alternative entry usable by keyboard or touch.
- Geometry during a drag follows the pointer directly; only snapping after release uses existing motion. Interrupted motion continues from the currently visible state instead of restarting the whole movement.
- The minimum size of resizable panes and the collapse and expand entries are decided by real content. Dragging across iframes must be verified for event continuity; a transparent overlay that doesn't receive events can't be taken as evidence of event blocking.
- Optimistic display is used only for preferences or ordering that can be restored exactly; when persistence fails, restore a consistent state and keep the reason. The results of ledger writes and irreversible actions are decided by the server.

## 7. Media viewing keeps space and cost continuous

- Zoom anchors on the mouse position or the gesture center, so the detail being viewed stays nearby. Zoom limits, actual size, and fit-to-window definitions continue to use the existing lightbox contract.
- Coordinate calculations use consistent image and viewport spaces, distinguishing the original fitted size from the transformed display size; drags compute from the start position plus displacement, to avoid accumulating the same displacement.
- Shared-element transitions from thumbnail to large image are used only when the source, target, and media identity are clear, and they compute the actual image display area, cropping, and corner radius. When the source has unmounted, the API isn't available, or reduced motion is on, open and close directly and restore focus.
- Lightbox, carousel, and playback reuse Swiper, MediaCarousel, the stage, and the shared player. The preload range is decided by source cost and the local cache; hidden media doesn't play because of preloading, and closing and switching stop media according to the existing lifecycle.

## 8. Feedback comes from real state

- An operating area first shows the object, scope, and current state, and expands details on demand. Pending, running, waiting for source, succeeded, failed, canceled, and partially completed each keep their own meaning; authorization prompts appear only when a real permission boundary requires them.
- Choose waiting states, receipts, and persistent errors according to the [component contracts "Waiting and receipts"](UI_COMPONENT_CONTRACTS.md#waiting-and-receipts). The principle is that readings come from real state: when the total is known, show the real reading, and clearly mark estimates; animation timing and simulated responses must not produce a success conclusion.
- Failures keep the input, the object, and the reason, and offer a recovery action that is currently possible. Automatic retry is used only for operations an existing policy allows, and the interface shows the server's actual waiting state; refreshing or opening a panel doesn't start extra retries.
- Collapsing details doesn't change a task's running state. Streaming output can keep the area's structure stable, and the user can still collapse logs they don't need to keep reading; don't force everything open just because a task is running.
- Incremental content updates only the affected area, and asynchronous results are bound to the current request and object, keeping the reading position and selection; don't rebuild the whole content area for each new fragment.

## 9. Motion serves the operation

- Use motion to explain position, selection relationships, and layer changes; high-frequency controls give feedback as fast as possible. Reuse existing Motion and CSS tokens, and verify parameters with real distances, reversed operations, and continuous input.
- Reduced motion covers both CSS and JavaScript animation (including skeleton shimmer on pseudo-elements), and continuous waiting animations stop on a still frame; continuous pulses, Canvas, and per-character blur must not carry the only state information. When several places on one screen are waiting at once, only the ones actually progressing move. Hiding and unmounting stop the animations in that area, and the operation can still complete when transitions fail or the transition API is missing.
- Text and tables put clear reading first. Ambient light, success bounces, notification sounds, and the like are adopted only with a clear product purpose and a user setting; media volume and notification sounds are managed separately.

## 10. Controls state what they select

- Controls whose value alone tells you what is being selected don't need a name: icon buttons, name fields, and dropdowns whose every option is self-explanatory ("20 videos per page", "Last 30 days"). In a sort dropdown, "Duration" or "Rating" alone isn't clear, so add a prefix as in the next item.
- A single form field: put the name above the control (`FolderField`, `SettingsRow`, `FieldLabel`).
- Dropdowns placed side by side in a toolbar or a repeated block, whose value alone isn't clear: write the name into the trigger as a light prefix before the value (the `prefix` of `Select` in `frontend/src/react/components/select.tsx`; hand-made triggers also use a `text-text-tertiary` prefix). This way, repeated blocks don't each need an extra row for a label.
- A title at the top of the popover is given only to grid-style pickers (icons, color swatches): the cells have no text, so a title is needed to say what is being selected. List dropdowns already have a name outside, so the popover doesn't repeat it.

Bad example: the dropdown in the library title row shows only "Auto fill-in", and you only see "Choose processing" after opening it; "Move to library" has a label above it, and the popover also says "Which library to move to". Good example: `Processing Auto fill-in ▾`, `Color ● Emerald`, and "Move to library" keeps only the label above.

## 11. Control heights come in four tiers

The whole site doesn't use one height; controls of the same kind that sit next to each other use the same tier. The four tiers are defined on `:root`, and BoardUI sizes correspond to them:

| token | Height | BoardUI | Where it's used |
| --- | --- | --- | --- |
| `--control-h-inline` | 28px | Chip, inner part of segmented controls and tabs | Tags in body text and cards, tag removal, small tools next to headings, rating hit areas; never a toolbar row of its own |
| `--control-h-compact` | 32px | `size="small"`, Select `sm` | Table row actions, pagination, card hover actions, secondary actions in cards, filter bars |
| `--control-h` | 36px | Default size, Select `md` | Form fields and buttons in the same group, "Save settings", page and section actions, table toolbars, outer frame of segmented controls and tabs, sidebar and settings navigation |
| `--control-h-large` | 40px | Top bar `.ib` | Top bar search and icon buttons, player control bar, studio pills on the home page |

When tiers mix in one row:

- In a row with inputs or dropdowns, buttons and icon buttons use the same tier; form rows default to 36px. Icon buttons use the same tier as text buttons in the same row.
- Segmented controls, button groups, and tab groups align by their outer frame: the frame takes the row's tier, and the inner part takes the next tier down (36 with 28).
- The same action uses only one tier on one page; secondary actions in cards and row actions use the compact tier.
- Tags, corner badges, ratings, and avatars don't take part in the row's alignment; the inline tier is not placed on the same toolbar as the compact tier or above. When unsure, go up one tier.

Bad example: in the library card, a row of 36px dropdowns is followed by a 32px "Add directory"; on the settings page, "Save settings" on the credentials card is 32px while it's 36px everywhere else. In acceptance, collect the heights of visible controls row by row in the browser; two or more tiers among controls of the same kind in one row is a problem.

## 12. Layer type scale and motion

- A type step is a set of font size, line height, and font weight, taken as a whole step by level: body text, secondary text, captions, section headings, and page titles each have their own step. Don't assemble mixed steps, and don't check only the font size. For the specific steps, see [component contracts "Type scale and spacing"](UI_COMPONENT_CONTRACTS.md#type-scale-and-spacing).
- Editable inputs on phones keep a 16px font size to avoid browser zoom; the outer space taken by focus rings counts toward the surrounding whitespace, so focus rings aren't clipped.
- Layer motion by interaction frequency: transitions that change layout layers, such as expanding the sidebar or the settings panel, use longer durations and decelerating curves; high-frequency overlays such as menus and tooltips use short durations; state movement follows real position and size. For the specific parameters, see [component contracts "Motion"](UI_COMPONENT_CONTRACTS.md#motion).
- Rows within a group keep their dividers, and individual stat cards aren't outlined; boundaries that appear only after scrolling (such as the fade below a heading) show with scrolling and disappear when back at the edge.
- Interactions with no Board equivalent, such as player dragging, time progress, and immersive slicing, keep their media semantics and aren't changed for a uniform look. When the system has reduced motion on, decorative animation is turned off.

Bad example: table body text uses a 13px font size with a 20px line height, assembling a mixed step that is neither body nor compact. Good example: tables use the body step as a whole by default, and switch to the compact type step as a whole only when it's explicitly chosen.

## Acceptance questions

| Where to check | Questions you must be able to answer |
| --- | --- |
| Areas and controls | Do boundaries express standalone meaning? Does switching state change size? Are focus and dark-theme text distinguishable? Can you tell what each dropdown selects without opening it? Are controls of the same kind in one row the same height tier? Are type steps used as whole steps? |
| Containers and text | Is a narrow panel on a wide page usable? Are long Chinese text, long paths, and enlarged text still readable? |
| Input and keyboard | Does confirming in the input method submit or close the window? Can Tab move in and out? Where does focus go after closing? |
| Scrolling and gestures | Does new content steal the reading position? Can canceling a drag restore the state? Are hidden controls still focusable? |
| Media | Does zoom keep the position of the detail? Can missing images and failed transitions be recovered? Does preloading trigger extra playback or unbounded source requests? |
| State and motion | Which result does the terminal state come from? What does a failure keep? Are fast reversed operations, reduced motion, and unmounting handled completely? |

Pick behavior or layout acceptance rows from the table according to the actual change, and use the project's unified test entry point. When you only change these guidelines, check the docs, source locks, and context gates; when a page adopts a principle, then verify the corresponding real behavior and visuals.
