<!-- translated-from: docs/zh-CN/adr/0083-feed-subscriptions-by-name-create-performers.md sha256:329a079816ca -->

# ADR-0083: The subscription sources tab subscribes by actress name and creates people missing from the ledger

**English** · [简体中文](../zh-CN/adr/0083-feed-subscriptions-by-name-create-performers.md)

- Status: Accepted
- Date: 2026-09-27
- Revises: [ADR-0047](0047-feed-subscriptions-enter-from-the-performer-page.md) (relaxes decision 1, "subscriptions start only from the 'Subscribe to new releases' switch on the person page"; "the page doesn't send addresses" and "only one kind, JavDB actor pages" are unchanged)
- Revised by: [ADR-0143](0143-userscript-performer-pages-subscribe.md) (relaxes the rejected option "create directly from the lookup results without letting the user check", only for actress pages in the userscript)
- Relations: shares the rules for judging identity from actor cards with [ADR-0081](0081-performer-profile-followup-binds-javdb-actor-ids.md).

## Context

ADR-0047 narrowed the subscription entry point to the switch on the person page, assuming the person you want to subscribe to is already in the ledger. In actual use this often isn't so:
you see a newcomer and want to keep up with her new releases, but she has no videos on this computer, so her person page doesn't exist and there's nowhere to click the switch.
The only way was to get one of her videos first, wait for cataloging to recognize her, and then go back to the person page to turn on the subscription.

The "Follows" list on the Subscriptions page has its own "New follow", which looks up candidates by link, name, or id and then registers them.
The subscription sources tab only had a list, and the user wanted the same thing: give a name and subscribe.

`feeds.match_performers` stated: "this only associates and doesn't create entities: adding a person to the ledger based on a name a source gave
amounts to turning an unreviewed assertion into an entity". That reasoning targets performer names written on videos pulled in by the feed — what the source said.
Subscribing by name is the user picking from JavDB actor cards on the spot; it's what the user said, not what the source said.

## Decision

**1. The subscription sources tab gains "Add JAV subscription".** You enter an actress name, the server fetches actor cards from JavDB's actor search
(`javdb.SEARCH`, through the same `SourceTransport` and per-host rate limit as the feed), and the page lists each card's
on-site id, all its spellings on the site, and its record type. Lookup only reads and doesn't write; `GET /api/feeds/lookup?q=`.

**2. The page still doesn't send addresses.** On registration it sends the checked actor ids (`POST /api/feeds/source`,
`action: follow-name`, `{name, ids}`), and the server builds the addresses from the ids on the spot (`entry_links.javdb_actor_pages`),
going through the same `feeds.follow_entity` as the person page switch. Decision 1 of ADR-0047 is relaxed to "subscriptions start from the person page switch or
by name from the subscription sources tab"; everything else is unchanged.

**3. Who this person is, decided in this order.** If a checked id already belongs to someone in the ledger, it's that person; if none has an owner, the name is matched against a canonical name
or unique alias in the ledger (`entities.resolve_entity`); if still unrecognized, a new `performer` is created. When several cards belong to different
people in the ledger, it refuses and lists them, so the user merges them first. The lookup results already say "who this will attach to" (`held_by`, `known`),
so you don't find out only after clicking.

**4. Pre-checking is only for the same person.** The cards whose spellings have the same key as the entered name (`match_key`) are judged by ADR-0081's
`one_person` to be the same person or not (at most one card per record type): if so, they're pre-checked; if the site has more than one person with that name, none are checked.

**5. The source is written as `user:feed-follow`.** The `metadata_json.source` of a newly created entity and the
`entity_external_ref.metadata_json.source` of bound ids both record this one value, not passing as `auto:performer-profile`;
when withdrawing whole batches by source (ADR-0052), it's clear which ones the user clicked on the spot. The other spellings on the card aren't written to `entity_alias`;
that's the job of the actress profile follow-up (ADR-0067).

## Rejected alternatives

**Only allow subscribing to people already in the ledger.** This doesn't solve the scenario in the context: before she has any videos is exactly when you most want to keep up with her new releases.

**Create directly from the lookup results without letting the user check.** When the site has more than one person with the same name, it would attach to the wrong person; `one_person` only judges
"whether these cards whose names match are the same person", not "whether that's the person the user wants".

**Also write the spellings on the card as aliases.** Those spellings come from the site, not from the user's click; ADR-0081 already has the follow-up write them under its own
source, and writing them in two places would make attribution unclear on withdrawal.

## Consequences

- In `KIND_LABELS`, the actor page kind is renamed "JAV subscription": the type label describes what the user subscribes to, not the fetching implementation.
- An actress created by name has no videos: `/api/entity` can open her profile page with the subscription switch, but the video index and search suggestions
  both join on videos, so she only appears in the subscription sources table and the new releases row until a video is attributed to her.
- `performer_profile_followup._bind` is made public as `bind`, so both paths share the same id binding code.
- `FeedFollowByNameTest` in `tests/test_feeds_web.py` pins down the candidates, pre-checking, attribution order, and refusal conditions.
