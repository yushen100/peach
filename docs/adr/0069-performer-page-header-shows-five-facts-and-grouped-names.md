<!-- translated-from: docs/zh-CN/adr/0069-performer-page-header-shows-five-facts-and-grouped-names.md sha256:286eb08610c3 -->

# ADR-0069: The actress page header shows five facts, and aliases are grouped by name type

**English** · [简体中文](../zh-CN/adr/0069-performer-page-header-shows-five-facts-and-grouped-names.md)

- Status: Accepted
- Date: 2026-09-25
- Relations: ADR-0067 "actress profiles land in a single `performer_profile` table"

## Context

ADR-0067 landed the minnano-av profile table in `performer_profile`, stating at the time that "the interface doesn't show these profiles yet".
The actress page header had only the name, aliases, and external links; the facts used to recognize her, such as birthday, measurements, debut video, and active years, were in the ledger but not visible on the page.

Spellings in the profile page's "別名" field carry channel annotations and readings, for example `橋本真紀（舞ワイフ）` and `篠崎ゆう子 （しのざきゆうこ / …）`.
The header listed aliases as one string, with no way to tell which were former stage names and which were names given by a particular channel.

## Decision

**1. The header shows only five facts**: birthday and age, measurements (height, three sizes, cup size), debut (date and title), career (active years, labeled "Career" on the page), and the site's tags.
They sit in a profile table on the right side of the header, separated from the identity information by a vertical rule on wide screens; when the content area is less than 900px wide, they move below the identity information (it measures the content area; with the sidebar expanded, the same window is more than two hundred pixels narrower).
Blood type, birthplace, hobbies, and blog are all in the ledger but don't go in the header. The header is for recognizing the person, and these five facts answer "who is she, what's her build,
when did she debut, is she still active"; with more, the profile table would be noticeably taller than the identity information, leaving empty space on both sides of the avatar.
Facts that couldn't be obtained aren't sent by the server, so the page doesn't draw that cell, and doesn't write "not obtained".
The site's tags are looked up first in the profile-specific `PROFILE_GENRES`, then fall back to the video tag mapping (`genre_taxonomy` plus the user's decisions on the review page),
converted to Peach Chinese tags, with synonyms merged into one. Industries mentioned in the profile are her own work history: adult entertainment work is translated by type and other industries each by their own name, without borrowing video
scene or role-play tags; style changes with an arrow are kept whole, and a cell listing several is split apart; work history such as labels, name changes, and agency moves, and anything judged as non-content,
is left out, and anything not in the table is listed as the original text. That cell lists only the first four, with the rest in a "+N" popover.

**2. Aliases are grouped by name type.** The line under the name is the reading plus the first three names, with the rest in a "+N" popover, grouped as follows:
Current name (the profile page's primary name), Former names (aliases without annotations), names per channel (ordered from most people to fewest), and Other names (spellings in the ledger that the page doesn't list).
Annotations aren't stored separately: they're already in the original "別名" text in `performer_profile.raw_json`, and are split with `minnano_av.name_entries` when read.
The page's primary name isn't in the profile table; `minnano_av.profile` records it under "名前" in the raw text.

- Entries from `r18:performer` are readings and romanizations, not stage names; `javinizer:planning-alias` is a one-time name a video gave her
  (registered deliberately by ADR-0038, needed for lookups). Neither goes in the header, and both stay in the ledger.
- When the canonical name is written in Chinese or Japanese, purely Latin spellings aren't listed, the same rule as `display_aliases`.
- The reading appears only once, first: the reading on the profile page is preferred; without a profile, the alias written purely in hiragana is used.

**3. Read-only, with no new writers.** The header view lives in `performer_header` and only reads `performer_profile` and `entity_alias`;
profiles are still written only by the actress profile follow-up, and withdrawals still go through `revert_auto_landing.py`.

## Consequences

- Before migration `0036` is applied, the ledger doesn't have this table; the actress page opens as usual, the header just has no profile table, and the name line uses only ledger aliases.
- Once the actress profile follow-up gets a person's profile, her header gains the profile table on the right and grouped aliases; those not fetched have only the name line and icon links.
- `performer_profile` stores only one span of active years (`debut_year` to `active_until`). For sites that list several spans (`2015年〜2018年、2019年〜`),
  the normalization rule reads only the first span, so the header shows her as retired; to change this, change `minnano_av.profile`; the raw text is in `raw_json`, so it can be recomputed in place.

## Revision: aliases added manually by the user are always listed (2026-11-09)

"Purely Latin spellings aren't listed" and the spelling filter by name language target noise brought in by fetching sources. Aliases the user added themselves (`entity_alias.source = 'user:alias'`)
are an explicit statement, so for JAV actresses they're always listed in the name menu and the alias line: when there's no spelling in the matching language, the original text is shown, and any not covered by the header groups are added to the "Other names" group.
Headers of non-JAV creators still follow the original rules. Source: community feedback peach-mitao/peach-roadmap#36.
