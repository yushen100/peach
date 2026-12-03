<!-- translated-from: docs/zh-CN/dev/UI_PREVIEW.md sha256:a8d56a585721 -->

# Interface acceptance preview

**English** · [简体中文](../zh-CN/dev/UI_PREVIEW.md)

This document explains how to start an interface acceptance preview for people to look at: prepare a real small sample, verify the source before starting, and provide links to a normal version and a copy-editing version. It is for maintainers and agents delivering interface changes. For how the interface should be built, see [Design guidelines](DESIGN_GUIDELINES.md) and [Interface component contracts](UI_COMPONENT_CONTRACTS.md); for the mapping between controls and BoardUI, see [BoardUI mapping](BOARD_UI.md). The order of preview confirmation and test authorization is set by the [interface skill](../../.claude/skills/peach-web-ui/SKILL.md) and isn't repeated here.

User-visible acceptance previews use a standalone copy of a small sample of the real ledger (see the [Glossary](GLOSSARY.md)), keeping the original videos, people, and their relationships, and reusing the existing image cache. Fixtures from isolated automated tests are not acceptance previews and don't go into the demo site's data sources either. The entry points for generating the sample and starting the preview are registered locally by the maintainer, not in the repository. When a real sample isn't obtained, state which source is missing and add real records; don't substitute synthetic videos, fake names, or assembled relationships.

## Prepare the sample

The sample is a standalone data directory containing `database/ledger.db` and a `sample-manifest.json` pointing to the original ledger (`source` holds the original ledger path, and `counts` holds the row count of each table).

The sample coverage list enumerates, from actual records: landscape, portrait, images, audio, archives, other resources, multiple performers, long titles, watch later, watched, ratings, trash, missing files, play queues, and playlists. Covers and person identities referenced by new-release discovery and Wanted records must also be kept; don't copy the cache only by collection assets. Resources the source has but the sample lacks are filled in from the original data; images that the source itself didn't obtain keep their real missing state and are marked in the list. Types with no real records are listed as not covered, and no data is assembled to stand in for them.

When the sample snapshot and the current original ledger show real field changes, re-extract from the original ledger to keep the facts complete; don't hand-edit sample fields to fit a scenario.

## Verify the source before starting

Run this before the preview starts listening on a port:

```text
python scripts/check_ui_preview.py --source-data <original data directory> --sample-data <sample data directory> --output <report path>
```

`--output` is optional; when given, the report is also saved to that path, which goes outside the repository. The script opens the original ledger and the sample with SQLite `mode=ro`, modifies neither database, and checks the following in order:

- The sample data directory and the original data directory don't contain each other; `sample-manifest.json` exists, and `source` points to the original ledger.
- Every video and person in the sample exists row by row in the original ledger, with video identity and title fields and person identity fields matching the original ledger; relationships between videos and people all come from the original ledger; the manifest counts match the actual row counts.
- Original paths and file digests of the avatar, cover, poster, logo, and photo caches. Responsive thumbnails of avatars and covers are derived by the app from the cached originals, and actual cropping and display are verified visually separately.

If any check fails, the script outputs `{"ok": false, "error": …}` and exits with code 2, and starting and delivery stop. On success, it outputs a report whose `kind` is `real-ledger-subset`, containing per-table counts, the number of cached images, and a summary of the sample contents. The report only proves the data source; avatars, covers, lists, details, and the target interactions still need to be checked in the browser for actual pixels and states. A successful start and a healthy `/healthz` can't replace visual verification.

## Run and deliver

Provide an accessible preview, and state which real sample was used and which scenarios you have viewed. The original ledger, original media, and credentials stay separate; the preview intercepts business modification requests and turns off background scheduling, ledger sync, mDNS, and auto-play in details. Report tests, production switchover, and release results separately; a preview doesn't stand in for a conclusion that something has taken effect.

## Copy-editing version

Every page preview handed to the user comes with both a normal version and a copy-editing version, normal version first, including first-time setup, sign-in, error pages, the main interface, new routes, and the demo site. The normal version removes the `edit` parameter; the editing version adds `?edit` when there are no query parameters and `&edit` when there already are. Both links keep other query parameters and fragments.

The editing version reuses the core, adapters, and save interface of the [copy editing tool in the source environment](RUNTIME_INTERNALS.md#copy-editing-tool-in-source-environments). Injection into the main interface doesn't automatically cover standalone page shells such as first-time setup; when a target page lacks the integration, add the shared entry as part of the current interface task. Don't treat the presence of the parameter as enabled, and don't build a separate editor.

The pages, `PROJECT_ROOT`, copy sources, backups, and build output of a source preview must point to this task's isolated worktree. The preview still intercepts business writes, and only lets through `POST /dev/copy-save` and `POST /dev/copy-apply` to the local same-origin editor, keeping authentication, source digest verification, and backups. Reloading Python copy applies only to this task's preview process and isn't handed to the production tray. The demo site keeps browser drafts and doesn't claim to have written back to source.

Before providing the preview, confirm on the target page that the "Copy editing" floating bar, hover range, in-place input, and cancel all work. On first integration or when the save flow changes, use an isolated temporary copy of the source to check saving, building or reloading, taking effect after refresh, and keeping the `edit` parameter; valid evidence from the same worktree and entry can be reused. After checking, restore the temporary copy and keep the user's changes. When a capability isn't obtained, state the specific page and error, and don't claim the editable preview is ready.

Layout acceptance and control operation use the normal viewing state; in the copy-editing version, you can operate the page with "Pause editing". The editor's toolbar, hover range, and source selection follow the current modal overlay, return to the page once the overlay closes, and make room for the selection action bar at the bottom of the page. Source changes produced by the editor are included in the current task's diff, regression, and integration; they don't write to the real ledger or change production configuration.
