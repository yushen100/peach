<!-- translated-from: docs/zh-CN/adr/0008-entity-pages-links-and-watch-queue.md sha256:3014b06b9336 -->

# ADR-0008: Entity profile pages, link sources, and the Watch later queue

**English** · [简体中文](../zh-CN/adr/0008-entity-pages-links-and-watch-queue.md)

- Status: Accepted
- Date: 2026-08-14

## Context

Peach needs long-lived, stable profile pages for actresses, labels, creators, and series, instead of treating every click on a name as a temporary list filter. Profile pages need a bio, aliases, official/social/directory links, personal source evidence, and search terms. "Watch later" expresses the intent to queue something; it is not a like, dislike, or watched judgment. An automatic Mix is a one-off recommendation; it becomes a playlist with a name and a stable order only after the user saves it.

## Decision

- Canonical identities stay in `entity`; the bio and low-cardinality descriptive fields are stored in `metadata_json`.
- `entity_link` stores typed links. Official, social, and directory links are clickable; `source_reference` is private source evidence: the API only exposes the label/host name to the web page, never the full URL.
- `entity_search_term` stores discovery or source search terms that the user maintains. Peach does not automatically search for or download infringing copies.
- `watch_queue` is isolated per profile and kept separate from video feedback. The first deployment uses the single-user local default profile.
- `playlist` and `playlist_item` store the name, source, stable order, and current item per profile. Saving a Mix copies the queue as it was at that moment and is not regenerated later; renaming, adding, removing, reordering, and resuming playback all go through the same transaction boundary.
- Entity avatars use locally cached files with a recorded source. Verified online images take priority; crops from the contact sheet of a representative video are only a fallback. Stash's default silhouette can't be used as an avatar source.
- Clear duplicate labels are merged by a "preview first, then review" script. The old name is kept as an alias; the flat `asset.studio` continues as a compatibility projection.
- Public web URLs use domain nouns and don't expose the internal `entity` table: `/performers/{name}`, `/studios/{name}`, `/creators/{name}`, `/series/{name}`. The JSON contract keeps `/api/entity` for now as a compatibility endpoint not tied to the implementation, until it is split separately.

## Rejected alternatives

- Encoding "Watch later" as `feedback='seen'` or another overloaded video marker.
- Exposing private retrieval/source URLs directly in the web interface.
- Merging labels automatically just because their names collide after punctuation is removed.
- Treating Stash placeholder images or search result thumbnails as high-resolution actress avatars.

## Impact

Entity profiles can accumulate trustworthy metadata without changing the video model, and different profiles can have their own queues and playlists in the future. A saved automatic Mix isn't affected when recommendations are recalculated; when media is permanently deleted, its playlist entries must be removed and resume-playback references cleared at the same time. Link and avatar importers must record their sources and go through review; the cost is an extra layer of review, but it keeps private source history from turning into an automatic infringing retrieval flow or a cache of low-quality images.
