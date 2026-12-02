<!-- translated-from: docs/zh-CN/adr/0060-fc2-archives-behind-cloudflare-take-the-browser-cookie.md sha256:f335157bef67 -->

# ADR-0060: The FC2 chain adds FC2PPV-DB and JAVten, and sites behind Cloudflare get in with the browser's cookies

**English** · [简体中文](../zh-CN/adr/0060-fc2-archives-behind-cloudflare-take-the-browser-cookie.md)

- Status: Accepted
- Date: 2026-09-24
- Revises: [ADR-0043](0043-amane-sites-via-thin-bridge-subprocess.md) (the "Remove fc2ppvdb" section: the old domain fc2ppvdb.com is still considered shut down, and the new domain fc2ppv-db.com is brought back by a parser Peach writes itself)
- Revised by: [ADR-0065](0065-cloudflare-sources-load-in-the-local-browser.md) (point 5, "the UA is site-wide and the user pastes the cookie", and the second item under "Consequences", "automatically passing verification isn't done")

## Context

The FC2 chain is the publisher's product page → fc2cmadb → JavArchive. Removed videos are often missing from fc2cmadb too, JavArchive only gives titles and archived covers,
and in the whole chain only fc2cmadb has a performer column. The user named two sites: fc2ppv-db.com (a new FC2 metadata database started after the old fc2ppvdb.com shut down) and
javten.com (the successor of fc2hub.com, named in the FC2 scraping experience of OpenAver issue #186), asking to "research how to scrape them, and if they need a cookie,
add a cookie in the sources". bigboobs.pink, evaluated at the same time, isn't indexed by FC2 number and only aggregates articles by actress; this ADR doesn't connect it.

## Measurements (2026-09-24)

| Item | fc2ppv-db.com | javten.com |
| --- | --- | --- |
| Gate | Cloudflare JS challenge: both httpx and curl_cffi `impersonate=chrome` return 403 with the title `Just a moment...` | Same |
| Way in | The `cf_clearance` from a browser after passing the challenge; it's bound to the UA and exit IP of the browser that solved it, and a mismatched UA still gets 403 | Same |
| Video page | `/ja/videos/<id>`, server-rendered by Next.js, no `__NEXT_DATA__`, no video JSON interface | `/video/<site number>/id<id>/<title>`; the site number can't be constructed, so first `/search?kw=<id>`; with a single hit, the site redirects straight to the video page |
| What it gives | Actresses (linked to on-site actress pages), seller (the slug matches the publisher's user page), 販売日 (release date), タグ (tags), 時長 (duration), 「流出あり／なし」 (leaked yes/no) | Japanese title, tags, seller name, 時長 (duration), 販売日 (release date) (`videos:published_time`), two FC2 storage cover URLs for the original files |
| Cover | A 360×360 CloudFront thumbnail (`og:image:width` says 800, measured at 360), below the minimum cover width | `storage*.contents.fc2.com` originals, the same file as on the publisher's product page, possibly already deleted after removal |
| None | A 404 page returned with 200, with `<h1>` reading `404` | The search results have no `id<number>` entry |
| Redirect | None | The Location of a single-hit search 302 is written as `http://`, and with a user session it lands on the language version the user last chose (`/tw/`) |
| Language | Original Japanese pages `/ja/` | Has `/tw/`, `/en/`, and `/ko/` translated versions; the Chinese is machine-translated (judged by the user) |
| Performers | `FC2-PPV-4898837` lists `川北すずね`, the original Japanese name | Gives no performers |

## Decision

**1. Each site gets its own self-written parser fitted to the site contract.** `sources/fc2ppvdb.py` (source name `fc2ppvdb`, parser `fc2ppvdb-page`) and
`sources/javten.py` (`javten`, `javten-page`), registered as community sources (`SOURCE_SPECS`): actresses, tags, and sellers are maintained by the sites' users.
Cloudflare challenge pages are recognized by `sources.base.challenge_page` and classified as `cloudflare_challenge`, with wording pointing to the fetch settings.

**2. Chain position: fc2 → fc2cmadb → fc2ppvdb → javten → javarchive → fc2club → javdb.** fc2cmadb gives original images and
the actress column for removed videos, so it's still first; FC2PPV-DB gives actresses and the leaked flag but no covers; JAVten gives Japanese titles, tags, and storage original URLs; JavArchive
only has archived covers and is still last. Both `OFFICIAL_STAGE` and `FC2_STAGE` gain them. The exception of continuing to ask when performers are missing expands from "only ask fc2cmadb" to
`FC2_CAST_SITES = ("fc2cmadb", "fc2ppvdb")`; the performer column's source priority `FIELD_SOURCE_PRIORITY["performers"]` puts fc2ppvdb
after fc2cmadb and before javdb.

**3. JAVten only accepts the original Japanese pages.** `fetch` only takes URLs without a language prefix, and when it lands on a translated page it fetches the original page instead; when `parse` sees a language prefix in `og:url`,
it's classified as `parse_error`, so machine translations aren't written into titles. The Location of the search hop is `http://`: when following redirects, `HttpxTransport` upgrades same-host
`http://` back to `https://` (browsers do the same thing through HSTS); otherwise the Secure `cf_clearance` isn't sent with the plaintext URL,
and even a correct cookie gets the challenge page. It only upgrades, never downgrades, and plaintext URLs on a different host still drop credentials as cross-origin.

**4. FC2PPV-DB doesn't supply covers.** The thumbnails can't even pass the minimum width, so passing them on would only waste a request; covers are left to the tiers before and after it on the chain that point to storage originals.
The "leaked" flag goes into `extra['leaked']`, only as evidence, and isn't projected into a ledger field.

**5. The UA is the site-wide one, not collected per source.** `cf_clearance` is bound to the UA of the browser that solved the challenge, but Peach is a single-user self-hosted application,
and the browser is the user's own Chrome: `peach.user_agent.USER_AGENT` is set from its `chrome://version` (Chrome 153 as of
2026-09-24), and when Chrome's major version goes up, that one place is changed and all outgoing requests switch together. The user's criterion was "don't make me enter a UA separately".
In `scraping_access.SOURCES`, these two sites accept `cookie` and `session`, with `blocked_pause` of 6 hours; saving a new cookie clears that source's
cooldown: the cooldown recorded the toll run up by the old cookie. For sources that accept cookies, the pause wording on 403 points to "update its cookie".

**6. bigboobs.pink isn't connected.** It can be scraped directly (WordPress, no Cloudflare), but only has articles aggregated by actress, with no entry by FC2 number;
it serves as a reference for actress aliases and video aggregation, and doesn't enter the chain.

## Consequences

- The FC2 chain gains two tiers that only send requests when earlier tiers come up empty or performers are missing; without a configured cookie, each gets one 403 and then the whole site cools down starting at 15 minutes, doubling up to 6 hours,
  while the chain continues as usual without affecting the other tiers.
- `cf_clearance` is short-lived (usually a few hours to a day, set by the site), and when it expires the user has to paste it again. This is an inherent cost of these two sites, not a defect in Peach;
  automatically passing verification (headless browsers, third-party solving services) isn't done.
- The cookie must come from the Chrome the UA points to, and the connection method must use the same exit as that browser; when Chrome's major version goes up and `USER_AGENT` doesn't follow,
  the symptom is a 403 even with a correct cookie.
- The performer column gains another source of original Japanese names; when the two sites' actress names disagree, the existing candidate and review process handles it.
