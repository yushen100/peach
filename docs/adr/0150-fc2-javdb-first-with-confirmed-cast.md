<!-- translated-from: docs/zh-CN/adr/0150-fc2-javdb-first-with-confirmed-cast.md sha256:a64e684a6195 -->

# ADR-0150: FC2 asks anonymous JavDB first and checks dedicated sites by confirmed cast identity

**English** · [简体中文](../zh-CN/adr/0150-fc2-javdb-first-with-confirmed-cast.md)

- Status: Accepted
- Date: 2026-11-07
- Relations: Revises the FC2 lookup order; keeps the field ownership of ADR-0038, the dedicated-site cast priority of ADR-0061, and the anonymous JavDB protocol of ADR-0144.

## Context

Anonymous JavDB can already get the title, cast, date, tags, and cover address by code, but FC2 put it after five dedicated sites, so the budget could run out before it was reached. An existing cache without a cast could also make the FC2 source loop exit before the cast sites. The web sign-in wall doesn't mean the anonymous catalog lacks the video's data.

JavDB's cast field may also hold the name used in the video or an unconfirmed name. Stopping as soon as the cast list is non-empty would take such names directly as canonical cast; name length alone can't tell an alias from an official stage name either.

## Decision

1. FC2 metadata is looked up in the order `javdb → fc2 → fc2cmadb → fc2ppvdb → javten → javarchive`. A source chain the user has overridden in full still takes precedence. Other content types aren't affected.
2. It stops only when there are enough scalar fields. The FC2 seller stays as the seller and doesn't pose as the maker; an empty maker isn't a reason for FC2 to keep going online on its own. Covers keep using the existing image sources, decoding, and quality checks.
3. A JavDB cast member must resolve to a local canonical entity, and that entity must have existing grounding in the R18, r18.dev, or minnano-av name directories, or a trusted `identity=person` assertion. Confirmed aliases reuse the canonical entity; having only a JavDB ID, being the only cast entity, or a name that looks like a person's name doesn't mean the identity is confirmed.
4. Missing cast, production names, and unconfirmed names continue on to the dedicated sites. Unconfirmed JavDB cast members are left to the existing candidate mechanism, with no canonical association created automatically; usable fields such as title, date, and tags are processed as usual. Dedicated-site priority and protection of human-owned fields follow the existing rules.
5. An existing cache without a cast only skips sources that don't provide the needed fields, and doesn't cut off the cast sites after them. Targeted re-scraping after an upgrade must be able to reread FC2 rows missing a cast from old completion receipts; normal evidence, existing cast, and preview results are kept.

## Verification

Stopping and asking further were verified separately with complete anonymous data, no cast, short names, honorifics, and confirmed aliases; unconfirmed cast members were verified to remain candidates. Catalog landing was verified with a temporary database and a fake remote to land in the same round after refresh, and protocol streaming errors were kept as retryable failures.
