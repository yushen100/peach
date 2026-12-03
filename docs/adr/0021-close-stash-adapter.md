<!-- translated-from: docs/zh-CN/adr/0021-close-stash-adapter.md sha256:d349a0454b5a -->

# ADR-0021: Close the Stash adapter; media resolution only uses the file system

**English** · [简体中文](../zh-CN/adr/0021-close-stash-adapter.md)

- Status: Accepted
- Date: 2026-09-01
- Revises: [ADR-0002](0002-media-engine-and-stash.md) (the Stash adapter part: close the Stash adapter; media resolution only uses the file system)
- Relations: Step 5 of [docs/dev/STASH.md](../dev/STASH.md); the revision completes step 6

## Context

ADR-0002 made Stash "an adapter that can be turned off", and step 5 of the roadmap ([docs/dev/STASH.md](../dev/STASH.md)) was "shadow-compare the same batch of assets and turn off the adapter". This step was never done, so `StashAdapter` stayed in `MediaEngine`'s backend list, looking like an alternative source still in use.

On review, it wasn't just "rarely used"; it had **never taken effect at all**, and two independent criteria both hold:

| Criterion | Observed |
| --- | --- |
| The adapter's own entry point | `stream_candidates` depends on Stash external IDs in `media_binding`, and the scan flow doesn't maintain that binding |
| The only caller | In the whole repository, `MediaEngine.stream_candidates` is only called by `tests/`; `api.py` never calls it once |

The playback path only uses `FilesystemBackend`, yet the backend list explicitly shows another source.

## Decision

- Delete `StashAdapter`, along with the whole layer of contracts that existed only to carry it: `MediaBackend`, `MediaCapabilities`, `StreamCandidate`, `FilesystemBackend.capabilities/stream_candidates`, `MediaEngine.capabilities/stream_candidates`, and the `adapters` constructor parameter.
- Delete `MediaAsset.bindings` and `external_id()`, and the SELECT in `media_asset()` that looks up `media_binding` per asset; it only served this adapter and necessarily returned 0 rows.
- `MediaEngine` keeps `repository + filesystem`: there's only one path for resolving media, and whatever decided that path can be read directly.
- **Data stays untouched**: the `media_binding` table, the `asset.stash_scene_id` column, and the 12858 `asset_tag` rows with `source='stash:*'` are the provenance of historical assertions and are all kept. This change is to the code, not the ledger.
- `src/peach/stash.py` is kept: the two offline import scripts `scripts/ledger.py stash` and `scripts/import_stash_entities.py` still use it. They aren't in the service process, so when Stash isn't running, only these two commands stop working.

## Consequences

- At runtime, the FastAPI service no longer sends any requests to `127.0.0.1:9999`. Whether to uninstall Stash becomes a purely local operations decision that has nothing to do with Peach.
- Each `media_asset()` call makes one fewer SQLite query.
- Transcoding, previews, and search are unaffected: they were always Peach's own implementations (`TranscodeService`, `PreviewService` plus the FFmpeg contact sheets of `scripts/sheets.py`, and SQLite queries) and never went through Stash. `transcode`/`search` in `MediaCapabilities` were only declared fields that no caller ever read.
- Restoring Stash as a playback source would mean redoing the `media_binding` backfill as well. Git is the archive, and this code stays in the history.

## What wasn't done

`scripts/ledger.py stash` (backfilling scenes/tags/studios/performers) and `scripts/import_stash_entities.py` (identity import) are still there. They have already run and written their results into the ledger, and are now only useful when re-importing, which requires the Stash process to still be alive. They'll be retired together when Stash is actually uninstalled, corresponding to step 6 of [docs/dev/STASH.md](../dev/STASH.md).

## Revision: the two offline import scripts are retired (2026-09-08)

Stash is no longer kept as a fallback, and step 6 of [docs/dev/STASH.md](../dev/STASH.md) is completed with it: `scripts/ledger.py`, `scripts/import_stash_entities.py`, and `src/peach/stash.py`, which existed only for them, are deleted together, and no part of the repository connects to Stash anymore. The "data stays untouched" item is unchanged: `media_binding`, `asset.stash_scene_id`, and the assertions with `source='stash:*'` are still provenance and aren't cleaned up. Re-importing is only possible by retrieving the scripts from Git history.
