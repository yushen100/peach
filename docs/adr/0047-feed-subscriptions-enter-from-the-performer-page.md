<!-- translated-from: docs/zh-CN/adr/0047-feed-subscriptions-enter-from-the-performer-page.md sha256:418a95cd1a83 -->

# ADR-0047: Subscriptions start only from the person page, and the only subscription source is JavDB actor pages

**English** · [简体中文](../zh-CN/adr/0047-feed-subscriptions-enter-from-the-performer-page.md)

- Status: Accepted
- Date: 2026-09-23
- Revises: [ADR-0042](0042-feeds-discover-codes-not-files.md) (narrows "only two kinds are usable: sukebei's native RSS and JavDB actor pages as pseudo-feeds" under "Consequences"; the other points are unchanged)
- Revised by: [ADR-0050](0050-settings-modal-holds-values-pages-hold-work.md) (where subscription sources live, under "Consequences"; the other points are unchanged)
- Revised by: [ADR-0083](0083-feed-subscriptions-by-name-create-performers.md) (relaxes decision 1, "subscriptions start only from the 'Subscribe to new releases' switch on the person page"; "the page sends no URL" and "only JavDB actor pages" are unchanged)
- Revised by: [ADR-0135](0135-dmm-actress-catalogue-as-second-feed-source.md) (relaxes decision 2, "the only subscription source is JavDB actor pages": adds DMM's catalog by actress ID)

## Context

When ADR-0042 landed, there were two entry points: a form under "Subscription sources" on the settings page (source type, pull interval, subscription URL, name),
and the **Subscribe to new releases** switch on the profile card of the person page. The switch builds the actor page URL on the fly from this person's JavDB identity, and the page only sends on and off.

After a day of use: every subscription in the library came from the person page switch, and not one had been created with the form. The only extra use of the form
was entering a sukebei RSS URL by hand, and that kind of source isn't bound to any person. The new releases it discovers can only appear on the home page,
not in that block on the person page. When the user saw the form, the question was "what happens after I fill this in, and where does it update",
which shows it had no place of its own in the interface.

## Decision

**1. Subscriptions start only from the "Subscribe to new releases" switch on the person page.** "Subscription sources" on the settings page only lists existing sources,
which can be toggled, removed, and pulled immediately, and no longer accepts URLs. `/api/feeds/source` only recognizes three actions, `follow`, `enabled`, and `remove`,
and never accepts a URL sent by the page.

**2. The only subscription source is JavDB actor pages.** RSS/Atom parsing, the `rss` type, the upper and lower limits on the pull interval, and
the type dropdown on the settings page are all retired. The `feed_source.kind` column stays: it's the parser's dispatch key, and when a pull encounters an unrecognized type,
it's written into that row's `last_error` as a parse failure, rather than forcing the actor page parser to read it.

**3. The pull interval is fixed at the default 6 hours.** The interval could originally only be changed through the form, and JavDB counts quota by exit IP;
there's no reason to pull more often for an actor page that updates a few times a day.

## Rejected alternatives

**Keep only the URL field, and judge the type from the URL.** The entry point loses two fields, but the problem remains: a manually entered source isn't bound to a person,
and the new releases it discovers can't be seen on the person page. To give it a place, there'd have to be another choice of "who this source belongs to",
which is a question the person page switch already answers.

**Leave the form as it is.** Three of its four fields are useless in the only actual use, and "any HTTPS URL"
is yet another entry point in this application where the page decides where requests go.

## Consequences

- "Subscription sources" on the settings page is left with only the list, the switch, removal, and **Fetch now**.
- Watching sources not organized by person, like sukebei, would require redesigning "where this source's new releases attach", followed by a new ADR.
  The evidence records for sources stay in [docs/SOURCING.md](../dev/SCRAPING_INTERNALS.md#feeds), "Code discovery sources (Feed)".
- If the ledger has old rows of the `rss` type, they'll report a parse failure on the next pull, visible under that row on the settings page,
  and can be removed directly.
