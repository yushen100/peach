<!-- translated-from: docs/zh-CN/adr/0061-fc2cmadb-cast-lists-name-the-woman-behind-a-nickname.md sha256:6382b7326e2f -->

# ADR-0061: fc2cmadb's actress column becomes the third alias site, taking only the site's primary name

**English** · [简体中文](../zh-CN/adr/0061-fc2cmadb-cast-lists-name-the-woman-behind-a-nickname.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0055](0055-performer-aliases-land-from-two-name-sites.md) (the first point under "Consequences", "don't take fc2cmadb's `alias_name`": fc2cmadb's actress column becomes the third alias site)

## Context

A product name and a person's primary name mean different things. Only the relationship between a primary name and former names given by a source's own person entry can be used to register aliases.

## Decision

**1. The source layer hands over person ids and former names as they are.** `sources.fc2cmadb.parse_actresses` returns
`{japanese_name, external_id, alias_names}` for each person. When it lands, `external_id` is registered as the performer's external id, so later videos attach back
to the same entity by id. The string of former names goes into `alias_names`, not `aliases`: the profile page merge logic registers `aliases` directly as aliases,
which would carry product names into the ledger. `alias_names` only goes into the source snapshot, and the alias follow-up reads it with its own criteria.

**2. The alias follow-up gets one more site, placed first.** fc2cmadb is asked only if she has FC2 videos (ordered by code, at most 3).
The actress column is fetched video by video, two requests per video; it stops as soon as one video matches.

**3. The match criterion is the entry point, not the spelling.** A person in the actress column counts as her only if her name in the ledger appears in that person's primary name or former name field.
Her name here isn't filtered by `rejection`: the entry point is her own video, and the name in the ledger is exactly how that cell on the site is written;
filtering it out would mean it never connects. If more than one person in the actress column matches, it's judged ambiguous and none is taken.

**4. Only the site's primary name is taken.** None of the former names are taken, because the current criteria can't block product names. The site's primary name is judged by points 5 and 6 of ADR-0055
(spellings not taken, and the four kinds not written). If it's already held by another entity, it's recorded in the review artifact as a merge lead. After the primary name is registered, this round uses it
to search minnano-av and av_neme, whose name columns fill in the remaining spellings.

**5. Attribution, withdrawal, and access.** Batch ids, review artifacts, and withdrawal scripts are the same as in ADR-0055. Cookies and 429 cooldowns go through
`scraping_access.SourceTransport`; 403s and challenge pages add a cooldown here. Requests to the site are spaced 2 seconds apart, and one follow-up makes at most 8 requests.
The actress column is cached by video id, including videos the site doesn't have. Only actresses with FC2 videos get one extra item in the fingerprint, so the backlog isn't redispatched wholesale because of the added site.

## Consequences

- This site only provides aliases and doesn't change the canonical name. Where the site's primary name would be a better canonical name (as with 9333), it's changed by hand in the web interface for now;
  automatic renaming and its withdrawal are left for later.
- GirlsDelta (`girlsdelta.com/model/<id>`) was evaluated and isn't added to the pipeline: the collection has no videos from this label, and of the 10 people in its directory who match fc2cmadb
  former name strings, only 9333 had two promotional photos pass the face match against covers (`face_match.MATCH_REQUIRED`);
  9215 has only one cover, and one passing photo isn't enough; the other 8 either didn't pass, or the faces on their covers are blurred.
  It can serve as a corroborating link and avatar source for a single person, but not as alias evidence.
- fc2ppv-db from ADR-0060 hands over `external_id` in the shape described in point 1: each person in the actress column links to `/ja/actresses/<uuid>`,
  and the uuid is registered as an `fc2ppvdb` external id. javten doesn't list performers, so it isn't involved.
- fc2ppv-db's actress pages aren't added to the alias follow-up (tested 2026-09-24): the page data has an `aliases` field, but in a sample of
  120 actresses from the list, only 4 had it filled in; the page for `川北すずね` is empty, while fc2cmadb lists more than a dozen former names for her; the primary name itself is also often a seller's
  label (`色白スレンダー美女×JD`). It provides no spellings beyond fc2cmadb's, and each person asked costs one more request through Cloudflare.
