<!-- translated-from: docs/zh-CN/adr/0165-item-edits-are-user-owned.md sha256:fdb54d363bf5 -->

# ADR-0165: Values written in "Edit details" belong to the user; automatic writes only fill and never overwrite

**English** · [简体中文](../zh-CN/adr/0165-item-edits-are-user-owned.md)

- Status: Accepted
- Date: 2026-11-15
- Relations: Keeps the field ownership established by [ADR-0034](0034-lone-community-source-fills-and-javdb-settles.md) and others (`user:manual` in `field_owners` ranks highest); supplements [ADR-0052](0052-entity-results-land-when-evidence-is-sufficient.md): assertions the user writes directly in the interface land without review; for leaving a redirect when entities merge, see [ADR-0088](0088-entity-merge-leaves-a-redirect.md)

## Context

When scraping gives wrong or incomplete details, or none at all, the user has nowhere in the interface to fix them: the code, title, actresses, label, and cover can only be changed by rerunning collection or writing an NFO by hand. `field_owners` has long stated that "fields written by `user:*` must not be overwritten by automatic writers", but only bulk changes to the production region used it. Actresses and tags live in `asset_entity` and `asset_tag` and aren't managed by `write_owned_fields`; labels and series have entity links in addition to the `asset` columns; and the cover is a set of files in the data root. To support editing a single video, each kind has to state clearly where the user's change is written and whether later automatic writes will wash it out.

## Decision

**1. Entry point.** **Edit details** next to the detail title changes fields, actresses, label, series, tags, and cover in one go, and writes only when **Save** is clicked. Field writes carry the `mutation_revision` read when the dialog opened; if the background changed this video in the meantime, the whole submission is refused rather than silently overwritten. Sidebar tags become read-only; tags on the follow detail are added and removed under **Edit tags** at the end of the row.

**2. Source-of-truth fields.** The code, title, original title, release date, production region, label, and series go through `write_owned_fields(..., USER_MANUAL)`. **Restore** only clears the manual ownership of that field; the current value stays until the next collection replaces it. For label and series, it also turns the manual link into a replaceable `legacy:asset` link. When label and series are written automatically, videos whose field already belongs to the user don't get the scraped entity link attached; otherwise the detail page would show two labels side by side.

**3. Actresses are recorded per person, not taken over as a whole group.** People the user adds are written as entity links and `performer:` projections with the `user:manual` source, which scraping already doesn't delete when it rewrites the whole group. People the user removes really have their link and projection on this video deleted, and a `review_decision` is recorded: category `performer-removal`, key `<asset id>:<entity id>`, status `rejected`. After scraping lands and rewrites the whole group of actresses, and before folder rules attach people, this decision is applied to remove them again. So removed people don't come back with collection, while people newly added by a source are added as usual; this is the same rule as hiding a single tag. Nothing on the reading side needs to change. When entities merge, the decision is repointed to the one that's kept. If the user adds the person back, the decision is withdrawn.

Why not take over the whole group: if changing actresses once meant no longer accepting people added by sources, the user would either never see correct information added later, or would have to remember to click **Restore**, and **Restore** would throw away their removals and additions along with it.

**4. User-created profiles.** Actresses, labels, and series newly created when a search finds nothing record `user_created: true` in the entity's `metadata_json`. When entity details are refreshed, keys starting with `user_` are kept for all types, so scraping the same person later can't wash out this marker. User-created profiles sit in the same roster as scraped ones, and the interface shows a small **Custom** label translated with the language. No icon is used, since the meaning of gestures and symbols varies by region. When another spelling is scraped, it's merged back with the existing merge.

**5. Cover.** An image the user provides (an upload, the player's current frame, or a sample image) is converted to JPEG and installed as this video's cover through `install_cover`, with `.scraping.json` recording `source: user:manual`. `cover_settled` treats it as final, and the background no longer looks for covers for it; `install_cover` refuses to let automatic sources overwrite it (`UserCoverKept`), and manual cover fetching on the collection page also skips it first. On the first replacement, the original set of files moves into `.user-cover-originals/` in the cover folder, and **Restore scraped cover** puts it back; after several replacements, restoring still brings back the scraped one. Covers are stored by `artwork_key`, and versions and parts with the same code share one.

**6. Out of scope this time.** Renaming files, re-scraping a single video and choosing a source, custom tag groups, and multi-select bulk editing are handled separately.

## Consequences

- Things the user has changed now have uniform protection rules: fields follow `field_owners`, actresses follow the `performer-removal` decision, and covers follow the sidecar source.
- Only four new write points need to honor these rules: `_apply_performer_candidate`, the label and series branch of `_apply_metadata_candidate`, `folder_rules._link`, and `install_cover`. Any later path that rewrites the whole group of actresses or installs covers has to call `drop_removed_performers` or write through `install_cover`. Identity research (`entity_identity_research`) is a flow the user confirms item by item, and doesn't honor removal decisions for now.
- No new migration: decisions reuse `review_decision`, the user-created marker is written in the existing `metadata_json`, and cover backups are files in the data root.
