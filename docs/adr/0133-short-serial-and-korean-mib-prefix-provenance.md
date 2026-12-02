<!-- translated-from: docs/zh-CN/adr/0133-short-serial-and-korean-mib-prefix-provenance.md sha256:4733cd8639e8 -->

# ADR-0133: Register letter prefixes where short and zero-padded numbers coexist, and check MIB prefixes by source

**English** · [简体中文](../zh-CN/adr/0133-short-serial-and-korean-mib-prefix-provenance.md)

- Status: Accepted
- Date: 2026-11-03
- Relations: Revises the zero-padding rule of `catalog_rules.normalise_code_key` and `same_release_code`; supplements `KOREAN_MIB_PREFIXES`, which [ADR-0027](0027-content-region-dimension.md) depends on

## Context

There are two kinds of code collisions, and both let one video's metadata and cover be overwritten by another's.

**Collisions from zero-padding short numbers.** [#296](https://github.com/peach-mitao/peach/issues/296) reported that `MCDV-24` and `MCDV-024` are two different videos. Verified on JavDB on 2026-11-03: the former is an uncensored video from メルシーボークー (Merci Beaucoup) (2015-06-25, 110 minutes), and the latter is a censored video from クリスタル映像 (Crystal Eizou) (2004-12-10, 130 minutes). `normalise_code_key` zero-padded the number part to three digits across the board, and `release_identity` compared the number part as an integer, so the two videos were the same video in the cache key, identity check, and DMM cover verification. JavDB search returns both, so the source reported "the same code matches multiple videos".

**Japanese series mixed into the prefix table.** The first two batches of `KOREAN_MIB_PREFIXES` were taken from file names in the local MIB directory. Compared against a full snapshot of the official site (2026-09-10, 368 videos), seven prefixes, `AR`, `JA`, `MH`, `SIA`, `SY`, `WX`, and `YUJ`, have no videos at all on the official site. After checking the ledger one by one, only `YUJ` is wrong:

- The titles and durations of `YUJ-101` and `YUJ-102` match the official site's `AIN-101` "HOT Big Tits" (41:01) and `AIN-102` "SM PLAY Tattoo Slave" (27:44) one to one, so they're misnamed files; `YUJ-103` was not obtained on the official site.
- `YUJ` is an Attackers series: r18.dev has `YUJ-001` to `YUJ-080`, and `YUJ-072` in the ledger (164 minutes, not in the MIB directory) was judged to be MIB by this table, so no source was asked at all.
- The other six prefixes cover 21 videos in total, all in the MIB directory, 20 to 62 minutes long, with MIB performer names in their titles; they're real MIB videos that the official site either writes differently (Soyeong's `SY-101` is `SOY-101` on the official site) or doesn't list.

## Decision

1. **Short numbers are registered by letter prefix.** `SHORT_SERIAL_PREFIXES` lists letter prefixes where the short number and the zero-padded number have been verified to be two different videos; currently there's only `MCDV`. When a registered letter prefix is written with fewer than three digits, `code_serial` keeps it as written and `code_serial_pattern` only recognizes the original spelling; normalization, identity comparison, file name matching, `metadata.identifies_code`, and DMM cover verification all use these two functions. Leading zeros beyond three digits are still dropped, so DMM's `mcdv00024` is `MCDV-024`. Unregistered letter prefixes keep the original behavior: a short number is an abbreviated spelling of the zero-padded number.
2. **`YUJ` is removed from `KOREAN_MIB_PREFIXES`.** The other six prefixes stay, and the comments state by source batch which ones came from the local directory and which from the official site.
3. **Upgrade repair.** `upgrade_rules.CATALOG` goes up to `catalog-v3`, rerunning the existing code repair: codes written by scans (`scan:filename`) are derived again from file names under the new rules, corrected when the identity differs, and queued for reprocessing; manually entered codes aren't touched.

## Rationale

- A general rule, "always keep short numbers as written", was tried first and overturned by three pieces of existing real evidence: a file name wrote `LAF-041` as `LAF-41`, a source returned `MESU-088` as `MESU-88`, and a cover number was written as `278gyan17`. The vast majority of short numbers are abbreviations, and two coexisting videos are the exception, so they can only be registered one by one.
- This judgment has to be made at scan time, before any source has been asked, so it can't be decided on the spot by durations or search results returned by sources. The registration table is of the same kind as `MAKER_NUMBER_PREFIX` and `_RELEASE_PREFIX_ALIASES`, with a verification source attached to each entry.
- The cost of registering a letter prefix is asymmetric: a censored video casually written as `MCDV-24` will be recognized as the uncensored one. The censored one is written with three digits on JavDB, so keeping the original spelling gets one fewer video wrong than always zero-padding.
- The six prefixes the official site doesn't have can't be removed just because "the official site doesn't have them". Removing them would change the region inference of these 21 videos from "Korea" to "undetermined", and scraping, covers, and directory organizing would all treat them as JAV (when `asset.region` is empty, it's inferred live from the code).

## Rejected alternatives

- **Generate the prefix table from the official site snapshot.** This would delete the six prefixes above, and the 21 real MIB videos would be misjudged along with them. The official site snapshot is used for checking, not as the only source.
- **Distinguish Korean and Japanese videos by a duration threshold.** Official site videos run 8.7 to 95.6 minutes, overlapping with Japanese videos, so wherever the threshold is set it would misjudge, and it would need changing every time a long video came out.
- **Pick by source duration on a collision.** At scan time there's no source data yet, and the cache key is already set; by the time a pick is made at the source stage, the collided cover and metadata have already been written under the same key.
- **Add a duration check for prefixes like `SY` so Japanese videos with the same number can also be scraped.** The local computer has no Plum `SY` videos, and the cost would be changing scraping routes and fetching the duration once more for every query. This can be done when a real case appears.

## Consequences

- `YUJ-072` is scraped through the censored chain. The region inference of `YUJ-101` to `YUJ-103` becomes undetermined; correcting their codes (`AIN-101`, `AIN-102`) is a real ledger write and is authorized separately.
- `MCDV` scan codes zero-padded under the old rules change back to the original spelling after the upgrade and are reprocessed; the same repair reruns all collection items of `_catalog_plan` and duration re-probing, and writes a ledger backup first.
- When a new colliding letter prefix is verified later, add an entry with evidence to `SHORT_SERIAL_PREFIXES` and bump `CATALOG` again.
