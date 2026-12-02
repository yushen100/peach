<!-- translated-from: docs/zh-CN/adr/0096-follow-authors-as-creators.md sha256:6580eb70cc81 -->

# ADR-0096: Followed authors become creator entities

**English** · [简体中文](../zh-CN/adr/0096-follow-authors-as-creators.md)

- Status: Accepted
- Date: 2026-10-08
- Last reviewed: 2026-10-08
- Revises: [ADR-0019](0019-site-follow-connectors-and-variant-grouping.md) (the author aliases section: followed authors become creator entities)
- Relations: Lands directly per [ADR-0052](0052-entity-results-land-when-evidence-is-sufficient.md); follows the identical-name rule of [ADR-0095](0095-entity-classification.md); follow-up dispatch continues [ADR-0040](0040-tasks-declare-followups-at-the-end.md).

## Context

The follow page groups one person's sources on several sites together, but the group exists only on the follow page: there's no profile page, and clicking the online tier of the roster can only go back to a follow page filter. These authors usually have official publishing channels (FANBOX, Patreon, SubscribeStar, and so on) and social media accounts. The source data already contains this information, but it isn't written to the ledger.

## Decision

Each follow group whose author doesn't have a profile yet becomes one `creator` entity bound to the `follow_source` rows under it, and the profile page is shared with local creators.

- **Timing**: When a follow check settles and there are authors to create or merge, it declares the follow-up `follow-creator`. The follow-up plans and writes in one write transaction and goes through the serial ledger-writing lane. All criteria are deterministic and don't go online.
- **Who gets created**: Every group with no bound entity whose author key is a name. The name uses the follow page's spelling and goes through `canonicalize_entity_name('creator')`; a whole group blocked by platform name, structural directory, or repost site rules is skipped.
- **Listed but not created**: The ledger already has a creator with the same name or alias, or several groups normalize to the same name. Per ADR-0095, identical names can't be associated automatically. The local person's profile page shows "A followed creator is also named {{name}}", and only after the user presses **Same person** is the binding made, with ownership `user:follow-creator`. That cell's reading in the roster's online tier carries "Unconfirmed", and clicking it opens that person's profile page.
- **Merging**: A new source and the sources under an existing entity are bound over directly when they belong to the same name key before binding. This is the follow page's existing grouping, not a new identical-name inference.
- **Links**: Written only once, at binding time; links the user deletes don't come back in the next round. Official channels are recorded as `official`, and social media as `social`. Sources include three kinds: the official source's own address; original-site accounts on archive sites whose shape has been verified (a FANBOX numeric id maps to a pixiv user, a Patreon user id, an OnlyFans user name); and trusted entries from profile cards (the whole opening post on F95, and only handles equal to the author name on boorus). Archive sites and aggregator sites themselves aren't registered as links; the `follow_source` binding already records them.
- **Withdrawal**: Every automatically written record carries `auto:follow-creator` and a batch number. `scripts/revert_auto_landing.py --source auto:follow-creator` unbinds the sources and deletes this batch's links and aliases; an entity is deleted only when nothing else references it. Bindings confirmed by the user aren't in the scope of automatic withdrawal.
- After binding, the follow page's author key becomes `entity:<id>`; the alias table still records by name key, and grouping finds the matching entity by name key.

## Consequences

- The roster's **Creators** tier only lists entities with videos in the library; purely online authors stay in the **Online** tier. Merging the two tiers is handled separately.
- Deleting an alias after binding doesn't split up sources that are already bound.
- The archive id shapes of Gumroad and Fantia haven't been verified, so their original-site accounts aren't restored for now. Existing F95 sources aren't re-parsed against the new profile card allowlist.
- The profile page avatar falls back to the follow side's avatar at read time and isn't written to disk.
- The creator profile page offers an **Online** view (`?media=online`) that shows follow updates from bound sources, while local videos use the **Videos** and **Photos** views. When there are no local videos, online content opens by default. Filters, the video and image tiers, and the photo wall follow the follow page; sources and tags use `author_facets` from `/api/follow` and only count the current author. Closing an online detail keeps the profile page's filters, page number, and scroll position.
- A custom avatar can come from social media avatars, online video covers, and post images; cropping, using the whole image, and installing follow the avatar picker. Candidates only come from content bound to the current entity and not hidden; automatic social media parsing covers X, Patreon, pixiv, and FANBOX, and the user can provide addresses for other images. Image fetches limit credentials, size, and time per source host.
