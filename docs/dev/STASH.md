<!-- translated-from: docs/zh-CN/dev/STASH.md sha256:434e9390be2f -->

# Legacy Stash data

**English** · [简体中文](../zh-CN/dev/STASH.md)

This document is for contributors who handle data imported from Stash in the past: which Stash traces remain in the database and which known defects they carry. Peach's code doesn't connect to Stash and provides no Stash import. For the decision, see [ADR-0021](../adr/0021-close-stash-adapter.md). For project terms, see the [Glossary](GLOSSARY.md).

## Retained legacy data

The `media_binding` table, the `asset.stash_scene_id` column, and assertions with `source='stash:*'` are provenance records. Keep all of them; don't clean them up.

## Known defects

Keep these three points in mind when you handle related data:

- Stash's identity model is flat: uploaders, collections, and performers are packed into the same free-text field and stored in the database with a `performer:` prefix. Clean up these assertions with tools such as `scripts/merge_duplicate_identities.py`, using the canonical [entity](GLOSSARY.md) as the reference.
- The unique key of `asset_tag` is `(asset_id, tag)`, so a single assertion can't hold multiple sources; the source can only be approximated by the `source` column.
- `asset.rating` keeps Stash's rating100 scale (0–100): five stars are written as multiples of 20, and clearing a rating writes NULL.

## License

Stash is licensed under AGPL-3.0. Peach didn't copy its Go implementation; it only called Stash's separate process through its public protocol.

The FFmpeg bundled with the Windows and macOS installers is built from pinned sources and distributed under GPL-3.0-or-later, and the corresponding source archive is published with the same Release. The Docker image uses FFmpeg from the distribution's package repository. For third-party components and licenses, see [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).

Official references: [Stash architecture](https://github.com/stashapp/stash/blob/develop/docs/ARCHITECTURE.md), [Scene schema](https://github.com/stashapp/stash/blob/v0.31.1/graphql/schema/types/scene.graphql), [AGPL-3.0](https://raw.githubusercontent.com/stashapp/stash/v0.31.1/LICENSE).
