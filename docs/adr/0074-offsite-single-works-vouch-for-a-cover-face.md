<!-- translated-from: docs/zh-CN/adr/0074-offsite-single-works-vouch-for-a-cover-face.md sha256:84700074dc06 -->

# ADR-0074: Covers of two solo videos outside the collection must corroborate each other before a face is cropped as the avatar

**English** · [简体中文](../zh-CN/adr/0074-offsite-single-works-vouch-for-a-cover-face.md)

- Status: Accepted
- Date: 2026-09-25
- Revises: [ADR-0053](0053-followups-dispatch-when-a-run-settles.md) (the fingerprint of the avatar backlog)
- Revises: [ADR-0067](0067-performer-profiles-land-in-their-own-table.md) (the scope of point 6, "images from the two sites aren't used as avatars")

## Context

The avatar follow-up has three tiers: a single gallery image, multiple gallery images identified by cover faces (ADR-0056, 0057, 0062), and a face cropped from the cover of one of her
solo videos. All three need the collection, or a gallery that recognizes her. For an actress the gallery doesn't recognize and who appears only in compilations in the collection, nothing can be installed.

Both videos of `杉野綾子` in the collection are 15-person compilations. The image picker popover framed one face on the DVAJ-495 cover, which compared as
`葵つかさ` (cosine 0.529, threshold 0.363), and her own face couldn't be detected on the same image. The largest face on a compilation cover is most likely
another performer who leads the cast, so compilation covers can't be used for cropping faces.

She has an id on avwikidb, bound by the actress profile follow-up (ADR-0067). The site's solo video filter page
`/actor/<id>/works/?filter=single` lists videos in which she appears alone that aren't in the collection, with covers on DMM.

## Decision

**1. The fourth tier runs only when no face can be cropped from collection covers** (`avatar_offsite_cover_face`). It requires that she has an id on avwikidb,
no face can be cropped from the covers of her solo videos in the collection, and gallery comparison wasn't interrupted for lack of a model. Without an id, the previous tier's
conclusion is returned as is, with no network access.

**2. Read the actress page first, and the filter page only if that's not enough; each video is judged again by its cast list.** The actress page was already fetched by the profile follow-up and is most likely cached;
it lists at most 8 videos, and `pageProps.singleCount` is the site's count of solo videos. Only if the page lists fewer than that number is the
filter page fetched. The video list reads `pageProps.movies` from `__NEXT_DATA__`, not the cards' `alt`, where a dozen-odd names would be
truncated to "ほか". Only videos whose cast list has exactly one person, whose site id is hers, are kept (`avwikidb.single_works`).
If the filter parameter stops working and the page lists compilations too, compilations are still kept out. Codes already in the collection are skipped; those covers belong to
the collection tier. One follow-up takes at most 8 videos.

**3. Cover addresses are built by DMM's floor.** For `videoa`, it tries `awsimgsrc.dmm.co.jp/pics_dig/digital/video/` first,
then `awsimgsrc.dmm.com/dig/digital/video/`; the jacket for `videoc` (amateur) is `.../digital/amateur/<cid>/<cid>jp.jpg`;
`mgs` uses the `mgsImageUrl` the site provides. Requests carry DMM's Referer; the "now printing" placeholder image and images that can't be decoded both count as not obtained.
Original cover images are stored in the candidate cache `provider-cache/performer-avatars/offsite-cover/`, not in the collection's cover directory:
that directory is the collection's set of covers, and inventory, spine frames, and framing sidecars all count by it.

**4. Install only when cover faces from two different videos pass the threshold against each other.** What's compared is the cropped square, not the whole cover. Only a pair with cosine between
`COSINE_THRESHOLD` (0.363) and `NEAR_DUPLICATE` (0.9) counts as corroboration: at 0.9 or above it's a reissue of the same photo,
which counts as only one piece of evidence. If the site gets one video wrong, the two faces won't match, and nothing is installed.

**5. The installed image is the widest face among those that corroborate, recorded under the cover face crop tier.** The source record has `provider: cover-face`,
`identity_verified: false`, and `offsite: true`, with `cover_url` and the corroborating evidence (avwikidb id, codes,
and the cosine of each pair). Later, a portrait identified from the gallery, or a wider cropped face, will still replace it. When two videos can't be found, nothing is installed,
all cropped faces are kept in the candidate cache, and one click in the image picker popover swaps one in.

**6. A failed avwikidb page fetch isn't recorded.** When the site is in cooldown or the page can't be fetched, the conclusion depends on that day's network, not on
her videos and names. As with a missing comparison model, `Attempts` isn't written, and it's tried again in the next round of backlog dispatch.

**7. The fingerprint gains a segment for the avwikidb id count.** The fingerprint of the avatar backlog is `video count:alias count:avwikidb id count:r rule version`,
and the rule version is 6. Actresses who get an id bound later are queued again; when the rule version changes, the whole backlog is redispatched once.

**8. Point 6 of ADR-0067 still holds.** The site's 125×125 actress image is still not used as an avatar; what's used here is the video cover.

## Consequences

- For actresses who appear only in compilations in the collection and aren't recognized by the gallery, as long as avwikidb has two solo videos and the same person's face can be cropped from their covers,
  an avatar can be installed automatically.
- Those with only one solo video, or whose cover faces across several videos don't match each other, aren't installed automatically; the image picker popover gains clickable candidates.
  杉野綾子 is in this category: the only usable face for her is one from EEA-266.
- Only the first page of the filter page is read. For actresses with enough solo videos to need paging, the first page already has enough to take 8. The filter page's actual layout was not obtained:
  avwikidb was in cooldown during implementation, so the structure was inferred from the actress page's `pageProps`, and rechecking the cast list covers cases where the layout differs.
- Actresses with few videos only read the cached actress page, with no extra avwikidb request; each follow-up that reaches this tier fetches at most
  8 more DMM images. Page fetches share the profile follow-up's cache and cooldowns, and images go into the candidate cache, so reruns don't download again.
