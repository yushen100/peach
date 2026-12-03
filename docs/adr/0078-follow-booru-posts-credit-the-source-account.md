<!-- translated-from: docs/zh-CN/adr/0078-follow-booru-posts-credit-the-source-account.md sha256:7b7db937e3fc -->

# ADR-0078: booru posts credit the publisher by the source account

**English** · [简体中文](../zh-CN/adr/0078-follow-booru-posts-credit-the-source-account.md)

- Status: Accepted
- Date: 2026-09-26

## Context

rule34.xxx tags the authors of animations, models, scenes, and voice-overs all as artist. When you follow a creator by artist tag,
the stream mixes in works others made with their models, but the cards are credited to the followed creator. For example, 17070008 carries
five artists including 2hour2, billyhhyb, and madruga3d; its source is `x.com/2hour2hour`, and the actual author is
2hour2, with billyhhyb having only provided the model.

Hiding these posts by source was rejected: the voiced versions by LazyProcrastinator and InitialA are likewise published by the voice actors
and would be hidden along with them. The user chose to keep them and only correct the credit.

## Decision

`web_follow._item_credit` computes this on read and doesn't write the ledger. When a rule34xxx or rule34paheal post meets all
of the following conditions, the entry payload carries `credit: {poster, credited}`:

1. An account can be recognized from the first URL in the source: X, Twitter, Patreon, SubscribeStar, Pixiv, and Ko-fi take the first path segment,
   Bluesky takes the second segment, and fanbox takes the subdomain.
2. The followed creator is also among the artist tags.
3. The account matches an artist tag, and the match isn't the followed creator. Only letters and digits are compared; a prefix of four or more characters
   also counts as the same person (`2hour2hour` against `2hour2`). When the same person has several spellings, the one exactly matching the account is taken,
   and otherwise the longest.

The author name on the card and the detail view changes to `poster`. If you also follow this person, their source name and avatar are used; otherwise only initials are shown,
without borrowing the followed creator's avatar. Below it is an extra line, "Credited: `credited`", explaining why this entry appears in this stream.
Posts where no account can be recognized or no tag matches are credited to the followed creator as usual, with no guessing.

## Basis

A read-only trial run on the real ledger on 2026-09-26 changed the credit on 201 of 4826 posts. Most were voiced versions:
LazyProcrastinator ← ecchiwaffle, 38 posts, and InitialA ← evilaudio, 27 posts. 17070008 computed as
`{poster: 2hour2, credited: billyhhyb}`.

## Consequences

- Filtering, grouping, and follow sources don't change: these posts are still in the followed creator's stream and can still be found by filtering by author.
- Posts with no source, or with an on-site link as the source, can't be distinguished; about half of posts with multiple artists fall into this category.
- Versions published by voice actors are likewise credited to the voice actors, and credited separately from versions published by the animation's author.
