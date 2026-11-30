---
kind: reference
---

<!-- translated-from: docs/dev/ONBOARDING.md sha256:6b9c64608d73 -->

# Guided tour

This document is for contributors who change the tutorial center: the tour's structure, how progress syncs across devices, when to change the prompt version, the tour's behavior rules, target maintenance, and code entry points. For project terms, see the [Glossary](GLOSSARY.md).

Users only need to know this: the tutorial center opens from the compass at the top right of the page, you read it as needed, and you don't have to finish every chapter. After it's hidden, you can click "Reopen" at "Preferences → Settings → Maintenance → Runtime and storage → Guided tour". For full usage, see the [official help](https://peach.video/help/).

## Structure

The tutorial center brings together "Get started", "Interface tour", and "Settings tour". First-time setup is still responsible for initial configuration; the tour doesn't replace it.

| Path | Entries | How you read it |
| --- | --- | --- |
| Get started | Media directories, scan tasks, collection | Go straight to the corresponding page; more ways to connect expand on demand |
| Interface tour | Home quick tour and four topics | Choose a chapter and it starts directly, without a chapter intro page |
| Settings tour | Common settings and four topics | Highlights and explains in the actual settings interface; complex options expand within the step |

- "Find and play" covers card, list, and folder modes. The JAV chapter points separately to Collection, New releases, Wanted, Discover, and Online catalog. The "AI Assistant" chapter explains how to connect a service, search the collection, and review the results of collection tools.
- The three tabs share the guide area, icon slot, and popover. Topics only organize chapters; search covers chapters and field descriptions.
- The tour supports continue, back, skip, and exit.

## Progress and sync

- The invitation, completion state, and chapter progress are saved in `profile.settings_json.tutorial_progress` in the local [ledger](GLOSSARY.md) and read and written through `/api/tutorial-progress`, so devices on the LAN using the same instance share them; old preview progress in the browser isn't read.
- Server state is read on startup, when the tour opens, and when the page regains focus; a tour in progress isn't interrupted by another device.
- Saving updates chapter steps inside a transaction instead of submitting a whole client snapshot. When reading or saving fails, the user is told clearly; empty progress never pretends that sync succeeded.

## Prompt version

`web_tutorial.CAMPAIGN` is the version of the tour prompt and is unrelated to the app version number.

- Change it only when a release ships a new tour that clearly needs to be reintroduced; ordinary upgrades and changes to copy, styles, or target fixes don't change it.
- A new prompt version restores the invitation and entry on all instances (including instances that dismissed or finished the old tour), while keeping chapters already read. Once any device handles the prompt, other devices on the same ledger follow that state.

## Behavior rules

- **Invitation**: the first invitation frames the compass at the top right. Clicking the compass or "Open tour" enters the tutorial center. Clicking the backdrop, the close button, pressing Esc, or choosing "Not now" only closes the invitation and keeps the compass.
- **Finishing**: choosing "Finish tour" in the first invitation or the tutorial center ends the whole tour and hides the compass on all devices; reading through the 4-step quick tour also hides the entry. Read progress is kept, and unread steps can still be continued. "Reopen" restores the entry on all devices and keeps read progress.
- **Skipping**: "Skip chapter" exits the whole tour segment without moving to the next step and doesn't count as completion; read progress is kept.
- **Returning**: after each chapter is completed, skipped, or closed, the settings overlay opened by the tour closes, the page from before the start is restored, and you return to the tour window, keeping the original tab and search terms. When started from preferences, it returns to their background page; when the settings address was opened directly, it returns to the home page.
- **Completion**: a chapter counts as completed only when all of its steps have been read; steps whose targets are missing don't count. Completed chapters show a check and "Completed", and the guide area button changes to "Replay" in the secondary style; replaying doesn't clear read progress.
- **Playback-related steps**: the details, rating, playback, and subtitle steps open details with a real video from the collection. During the tour, only the player controls are shown: the main video stream isn't requested, nothing auto-plays, no viewing is recorded, and saved playback preferences aren't changed. On completion or exit, the details close and no mini player is left. If a mini player is already playing, the tour first asks you to close it, to avoid replacing what you're watching.
- **How to get there**: "How to get there" in a step shows the click path you normally use to reach the feature. Names reuse the page and settings definitions; entry hierarchy, how to restore hidden entries, and the mobile sidebar hint are maintained by the tour, and automatic page changes don't replace these explanations.

## Targets and maintenance

- Preferences reuse control IDs, and configuration components use stable `data-guide-target` markers. Keep the markers when you move components or change displayed copy.
- Settings routes are generated from the app's settings definitions. When you add or remove features or change their meaning, still update the tour content; don't infer a feature's meaning from its position on screen.
- Highlight size and description placement come from the actual DOM, reusing [Driver.js positioning and refresh API](https://driverjs.com/docs/api). The active step repositions after changes in layout, scrolling, viewport, or target nodes; mobile layouts prefer the entry that is currently visible.
- When a target hasn't loaded yet, wait for a limited time. When there is no content, permission is restricted, or the target has been removed, show a missing-target explanation and allow skipping; don't treat another control as the target.
- Clean up old positioning when exiting or switching steps. Submitting settings, playback, downloads, and deletion are still performed by the corresponding pages; the tour doesn't act on the user's behalf.

## The assistant's "Help"

"Help" at the top of the AI Assistant lets you look up common questions directly or type a question. Peach first searches the public docs for the current version, and sends the current question to Cloudflare search only when it needs to check the official site as well. When an AI service is configured, the selected model generates a reply from the public material and the related previous round of help Q&A; when none is configured, it shows the app's built-in troubleshooting steps and the retrieved original text.

## Code entry points

- `frontend/src/onboarding/guide-catalog.ts`: chapters, targets, and descriptions. Configuration page sections don't attach tour descriptions; field descriptions are written in settings rows.
- `frontend/src/onboarding/guide-entry.ts`: the "How to get there" path and hints for steps.
- `frontend/src/onboarding/guide-state.ts`: invitation and reading progress; doesn't change the installation completion state.
- `frontend/src/onboarding/guide-driver.ts`: route switching, target lookup, geometry tracking, and the Driver.js adapter.
- `frontend/src/react/onboarding/`: the tutorial center, directory, guide area, step descriptions, and chapter entries in preferences.
- `src/peach/web_tutorial.py`: server-side progress reads and writes, and `CAMPAIGN`.
- Tests: `tests/test_web_tutorial.py`, `tests/test_onboarding.py`.

Verification covers starting directly, exiting, missing routes and targets, switching candidates on mobile, scrolling, node replacement, and positioning cleanup. Interface preview and confirmation follow [Interface acceptance preview](UI_PREVIEW.md).
