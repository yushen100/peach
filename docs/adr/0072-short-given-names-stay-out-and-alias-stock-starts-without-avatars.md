<!-- translated-from: docs/zh-CN/adr/0072-short-given-names-stay-out-and-alias-stock-starts-without-avatars.md sha256:1493c4e40d92 -->

# ADR-0072: Short given names stay out of the name chain, and the alias backlog starts with actresses missing avatars

**English** · [简体中文](../zh-CN/adr/0072-short-given-names-stay-out-and-alias-stock-starts-without-avatars.md)

- Status: Accepted
- Date: 2026-09-25
- Revises: [ADR-0055](0055-performer-aliases-land-from-two-name-sites.md) (the backlog order in point 1, and the spellings not taken in point 5)

## Context

ADR-0055 didn't take pure kana names of three characters or fewer, but did take short single names written in kanji. A short single name may be shared by several people; when the gallery has only one hit, the avatar follow-up installs it without comparing faces, which can put a namesake's avatar under another person.

The alias backlog was ordered by video count, from most to fewest. Actresses with many videos mostly already have avatars; the ones for whom aliases actually help are those still missing
avatars: one more spelling may turn up a whole batch of images in the gallery.

## Decision

**1. Criterion for a short single name** (`entities.is_short_single_name`): two characters or fewer after removing whitespace, or pure kana of three characters or fewer.
`月島舞香` and `伊吹彩` don't count.

**2. The alias follow-up doesn't take them.** The verdict reads "Short single name; would match others", and they aren't used for lookups either.

**3. Gallery lookups don't use them** (`avatar_picker.name_chain`). The canonical name itself is still looked up; a short alias is looked up only when it equals the canonical name after glyph folding
(`美優` for `美优`), since the two are two keys for the same person in the gallery. Short aliases already in the ledger are kept;
they still take part in name comparisons for search and merging, they just aren't used to find images in the gallery anymore.

**4. The backlog starts with those missing avatars.** The alias backlog first takes actresses with no avatar on disk, each group still ordered by video count from most to fewest,
with the rest following in the original order. Whether an avatar is missing uses the same criterion as the avatar follow-up (`avatar_followup.needs_avatar`).

## Consequences

- Processing tasks fill in aliases for actresses missing avatars first; new spellings found are then used by the avatar follow-up to find images in the gallery.
- Aliases like `舞香` are no longer listed as a "found by this name" source on the avatar picker page.
- Avatars already installed through short aliases aren't removed automatically; if one is wrong, change it on the avatar picker page.
