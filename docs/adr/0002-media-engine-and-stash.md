<!-- translated-from: docs/zh-CN/adr/0002-media-engine-and-stash.md sha256:ce2cbce0c5dd -->

# ADR-0002: Media Engine and the gradual exit of Stash

**English** · [简体中文](../zh-CN/adr/0002-media-engine-and-stash.md)

- Status: Accepted
- Date: 2026-08-14
- Revised by: [ADR-0021](0021-close-stash-adapter.md) (the Stash adapter part: close the Stash adapter; media resolution only uses the file system)

## Context

Stash covers only 2,551 local scenes, while the ledger covers 24,980 videos from multiple sources: local, 115, PikPak, and online. Peach Web already uses the ledger and file streaming directly, but the project still has 19 scripts that connect directly to Stash GraphQL and 11 scripts that borrow FFmpeg/FFprobe from Stash's private directory.

## Decision

- The ledger is the core source of truth for assets, behavior, and knowledge.
- Define `MediaBackend`/`MediaEngine`, with capabilities that include at least probe, preview, stream plan, transcode, and search.
- Stash first becomes an adapter that can be turned off; it is integrated only through its public GraphQL/HTTP protocols, and its implementation is not copied.
- The native backend directly uses configurable FFmpeg/FFprobe, standard HTTP Range/HLS, and SQLite FTS5, and no longer hard-codes Stash's binary directory.
- The write direction gradually changes to ledger → optional Stash exporter, ending the Stash → ledger round trip between two databases.

## Classification

- What Peach must adapt itself: cross-source identity, cost and availability policy, behavior events, online follow updates, unified entities, and provenance.
- What should be reused: FFmpeg/FFprobe, HTTP Range, HLS/DASH, SQLite FTS5, and Stash GraphQL during the transition.
- What should be replaced: scattered GraphQL helpers, Stash's private FFmpeg paths, the incomplete hand-written Range in `rm-web.py`, and the duplicated probe/preview pipelines for local media.

## License boundary

Stash v0.31.1 is AGPL-3.0. Peach can call an unmodified Stash as a separate process over its protocols; it does not copy or port Stash's Go implementation. Distributing or modifying Stash, or bundling a GPL FFmpeg build, must separately meet the corresponding source code, license, and notice obligations. Engineering conclusions are not a substitute for legal advice.

## Gate for removing Stash completely

The 2,551 scenes and all entity relationships, hashes, previews, and playback capabilities have been reconciled; the 19 direct GraphQL connections and 11 private FFmpeg paths are down to zero; direct/transcode, Range/seek, search, and fallback all pass on desktop and at 390×844; and a shadow period with Stash turned off and one-step rollback have been verified.
