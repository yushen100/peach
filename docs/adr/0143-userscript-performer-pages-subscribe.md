<!-- translated-from: docs/zh-CN/adr/0143-userscript-performer-pages-subscribe.md sha256:1a4961157ea3 -->

# ADR-0143: The userscript subscribes to new releases on actress pages, and JavDB confirms a unique person when only a name is available

**English** · [简体中文](../zh-CN/adr/0143-userscript-performer-pages-subscribe.md)

- Status: Accepted
- Date: 2026-11-05
- Revises: [ADR-0083](0083-feed-subscriptions-by-name-create-performers.md) (relaxes the rejection of "create directly from lookup results without letting the user select", only for actress pages in the userscript)
- Relations: The subscription sources tab still has the user select cards. Subscription addresses are still assembled on the fly by the server from the JavDB actor id and the DMM actress ID (ADR-0047, ADR-0135).

## Context

When browsing actress pages on JavDB, DMM, MISSAV, and similar sites, the user wants to add her to Peach's new release subscriptions directly, without going back to Peach
to search the name and select an actor card. The three kinds of pages carry different identities: the JavDB actor page address has the site's id, the DMM actress video list address has
the actress ID, and the MISSAV actress page only has the name.

There was also feedback that subscribing to an actress "finds nothing". Subscribing by name relied only on JavDB actor search, so when JavDB was cooling down, rate-limited, or returned the sign-in page,
the whole path failed, and even people the library recognized and already had IDs for couldn't be subscribed.

## Decision

**1. Endpoints dedicated to the script.** `GET /api/jav-browser/performer?source_url=…&names=…` identifies the person and returns the subscription state,
and `POST /api/jav-browser/performer` subscribes or unsubscribes. Both use the dedicated token added by the browser and don't accept subscription addresses.

**2. Identifying the person by the page's ID.** If the JavDB actor id or DMM actress ID (`dmm` and `r18dev` share one set) is already held by someone, that's the person;
if nobody holds it, the page's name is matched against canonical names or a unique alias, and if that fails, she is created and the ID is bound to her. When a DMM page gives no name, her name is asked from
DMM by ID. This is the same thing as the user selecting a card in the subscription sources tab: the page itself is that person.

**3. When only a name is available, JavDB confirms a unique person.** If the library recognizes her and already has an ID, she's subscribed directly. Otherwise JavDB is searched by name for actor cards,
and only the cards whose name matches and that `one_person` judges to be the same person are registered and subscribed; when more than one person shares the name or nothing is found,
Peach doesn't guess and asks the user to subscribe from her JavDB actor page. On 2026-11-05 the user required that this path "only add when it can be confirmed to be one person".

**4. Subscribing by name isn't blocked by JavDB search.** When the lookup in the subscription sources tab can't search JavDB, if the name matches her in the library
with an existing ID, she is returned with an explanation of why the JavDB search failed, and the page offers "Subscribe to her from the library".

## Rationale

- ADR-0083 rejected automatic card selection because the name entered might refer to another person with the same name. An actress page's name comes from her own page,
  and additionally requiring that only one person's card on JavDB matches the name leaves about as much room for attaching the wrong person as the user looking at cards and selecting one in the tab.
- IDs are firmer than names: pages with an ID skip search, so subscribing works even while JavDB is cooling down.

## Rejected alternatives

- **Creating the entity even when only a name is available and waiting for the profile follow-up to fill in the ID.** A subscription needs an ID to fetch new releases, so creating a person who can't be subscribed only
  adds an empty subscription.
- **Having the script list multiple cards for selection when a MISSAV page finds several.** The floating card can't fit a list of cards; when several people share the name, the JavDB actor page takes over,
  since its address carries the id.

## Consequences

- `web_feeds` exposes `subscribe_performer`, `fetch_new_sources`, `subscribable`, and
  `create_followed_performer`, shared by the person page toggle, the subscription sources tab, and the script endpoints.
- An actress created from a DMM ID has only the DMM video list as a subscription source; the JavDB actor page is subscribed in the next round after the profile follow-up binds the id.
- `PerformerPageFollowTest` in `tests/test_feeds_web.py` pins down address parsing, the three ways of identifying the person, and the rejection conditions.
