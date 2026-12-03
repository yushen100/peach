<!-- translated-from: docs/zh-CN/adr/0032-single-origin-community-covers-and-javbus.md sha256:dab126a05b1b -->

# ADR-0032: Community covers with only one image source are still used, and JavBus becomes the third community source

**English** · [简体中文](../zh-CN/adr/0032-single-origin-community-covers-and-javbus.md)

- Status: Accepted
- Date: 2026-09-15
- Revises: [ADR-0030](0030-community-sources-need-cross-checks.md) (handling covers with only one image source: use them anyway, and add JavBus as the third community source)

## Context

ADR-0030 uses a community source's cover only when two image sources agree. In the issue list, IPX-060 has an image only on javdb,
and every official edition of MIDE-594 returns only a "coming soon" placeholder. Videos like these never got a cover, and every round of scraping reported them as issues.
On 2026-09-15 the user checked: MIDE-594 has a cover on JavBus.

An inventory of `cover-fetch-log.csv` the same day: of the 466 codes missing covers, 82 had JavBus
snapshot cover URLs in the Javinizer-Go cache. `cached_metadata` treated snapshot covers as official candidates regardless of source, so images from community sites bypassed image-source corroboration;
and when JavBus can't find the original code, it returns a different video (`scripts/scrape_codes.py`).

Decision: even when there really is only one image source, that beats having no cover and staying stuck in the issue list.

## Decision

**1. A single image source is used anyway.** `verified_cover` still first looks for the largest image on which two image sources agree; when all usable images come from the same
image source, it takes the one with the most pixels, the returned corroborating image sources are empty, and `verified_by` in `.scraping.json` records `[]`, meaning uncorroborated.
When two image sources each provide an image but they don't match, the image is still not used; if there's a small official image, it falls back to that.

**2. JavBus becomes the third community source.** Sources are asked in the order AVBase, JavBus, javdb; the JavBus video page `/<code>`
takes one request, the image source is recorded as `javbus`, and a 404 on the code page or a mismatched code on the page is recorded as "none".

**3. The user provides cookies.** JavBus has an age gate, and javdb has a login wall. Both accept a cookie in the fetch settings, and public scraping
sends it with each request (`session` in `scraping_access.SOURCES`). Peach doesn't read the browser's cookie store; when a page returned by JavBus
has no 「識別碼」 (ID code), it reports "most likely the age check page" and asks the user to paste a cookie, rather than recording "none".

**4. Community site snapshots are not official candidates.** Javinizer-Go's snapshots of community sites such as JavBus and javdb are used only to judge the label and decide which
official channel to take; their cover URLs and content_id don't enter the `best_cover` candidates.

## Rationale

- Covers are rebuildable artifacts and aren't written to the ledger; covers with an empty `verified_by` can be listed from the sidecar for rechecking.
- Two image sources giving different images is a conflict backed by evidence, which is not the same as "there's no second image source"; in the former case the image is still not used.
- Images from community sites should follow the community source rules, and can't be treated on equal terms with official URLs just because they came in a snapshot.

## Rejected alternatives

- **Peach ships a fixed age-verification cookie.** The label lookup script `localize_studio_names.py` once sent `age=verified`;
  a test on 2026-09-15 showed that a code page without a cookie returns a quiz-style age verification page. Whether a fixed value gets past the gate was not obtained;
  a cookie from the user passing the gate themselves is more reliable.
- **Keep requiring two image sources.** Videos listed by only one site would never get a cover.

## Consequences

- For each video whose official sources come up empty, scraping asks JavBus one more time; when no cookie is pasted, the issue list says to paste one.
- Covers with an empty `verified_by` are uncorroborated and may be the wrong image.
- The `/scraping` page gains a JavBus entry, and the JavDB entry accepts a cookie.
- Batch `fetch_jav_covers.py` only uses cover URLs from official snapshots; videos with images only on community sites are left to the scraping task.
