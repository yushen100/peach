<!-- translated-from: docs/zh-CN/adr/0037-import-performer-profile-and-normalize-nfo-tags.md sha256:35acdfa3985e -->

# ADR-0037: New imports fill in person profiles and normalize NFO tags

**English** · [简体中文](../zh-CN/adr/0037-import-performer-profile-and-normalize-nfo-tags.md)

- Status: Accepted
- Date: 2026-09-20

## Context

After a standalone test bundle newly imported `ABW-358`, the NFO already named the actress `涼森れむ`, and r18.dev's object for the same person also gave
a DMM id, kana, romaji, and an `image_url`. ADR-0029 says fields the NFO already gives no longer collect online candidates, so
although the person's true value was correct, the avatar and aliases attached to the online person object were lost along with it.

The tags in the same NFO had another problem: local tags used to bypass `genre_taxonomy` and land as they were, so the page showed
both traditional Chinese spellings and release attributes, for example `主觀視角`, `苗條`, `單體作品`, and `フルハイビジョン(FHD)`.
The first three should respectively be normalized, normalized, and excluded; only custom tags the vocabulary doesn't recognize should keep their original text.

## Decision

**1. NFO tags go through the same genre vocabulary.** Known content terms are projected to Peach's Chinese tags; clear picture-quality, promotional,
release-attribute, and cast-composition terms don't land; unlisted terms are still kept as NFO custom tags in their original form and don't enter the "unknown genre" review.

**2. An NFO person's true value can be merged with the online person profile of the same name.** The online person's normalized canonical name must match the NFO person character for character;
it only fills `external_id`, kana, romaji, the avatar URL, and the profile source, and doesn't replace the NFO's performer list. When the names don't match, online performer candidates
are still discarded per ADR-0029.

**3. Aliases and the avatar are filled right after a person candidate lands automatically.** Aliases are only written to person entities already linked to the asset; they aren't written when they
conflict with another entity's canonical name or alias. The avatar only accepts
`https://pics.dmm.co.jp/mono/actjpgs/<file name>` that Peach builds itself from r18's combined data; even if the candidate file is changed to an arbitrary URL, that URL isn't requested.

**4. The 125×125 DMM image only serves as a first avatar.** It's an official thumbnail bound directly to the source's person id, so the identity is reliable but the resolution
is low; when the avatar is missing, it first removes the initial-letter placeholder, and afterward it can still be replaced with Gfriends, social media, or local images on the **Change avatar** page. It doesn't enter the
high-resolution avatar batch job, and it doesn't lower that batch job's size and face thresholds.

## Rationale

- When a person's canonical name matches exactly and the profile comes from the same release record, there's no need to guess identity from images or fuzzy names.
- Custom NFO tags are user data and can't be deleted just because the vocabulary doesn't recognize them; picture-quality and promotional terms already have clear non-content criteria
  and shouldn't keep polluting content filters.
- Although the official thumbnail is small, it's still more useful than no avatar; marking it as a replaceable first avatar doesn't get in the way of later quality upgrades.

## Rejected alternatives

- **Ignore the online person object entirely when the NFO has performers.** That's exactly why the aliases and avatar were missing.
- **Automatically pick the first Gfriends result with the same name.** The same name can belong to several people, and `ななみ` already has a sample of three people sharing the name; picking an image automatically
  without an identity binding would install the wrong person.
- **Drop all NFO tags the vocabulary doesn't list.** That would delete the user's own categories, which conflicts with the trust boundary for local NFO files.
- **Count the DMM thumbnail as a high-resolution avatar candidate.** 125×125 doesn't meet the existing display and batch-job quality thresholds.

## Consequences

- New imports get searchable kana and romaji aliases and a first avatar as soon as scanning and scraping finish, without opening the review page.
- An old ledger isn't rewritten automatically on upgrade; the new rules apply only when the related items are scraped again.
- The processing status adds counts for aliases, avatars, conflicts, and failures; a network or decoding failure on a single avatar doesn't interrupt the whole import batch.
