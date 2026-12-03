<!-- translated-from: docs/zh-CN/adr/0006-external-metadata-batch-boundary.md sha256:14308f5c5626 -->

# ADR-0006: External metadata batch boundary

**English** · [简体中文](../zh-CN/adr/0006-external-metadata-batch-boundary.md)

- Status: Accepted
- Date: 2026-08-14
- Revised by: [ADR-0044](0044-scraping-stack-converges-to-two.md) ("default query adapter" and the `REGISTERED_SOURCES` registration point: registration moves to `SOURCE_SPECS`, and chain membership is decided by `metadata_routes.ROUTES`)

## Context

Peach needs to look up performers, studios, series, and content categories for codes online, but the protocols, rate limits, and availability of external sites are unstable, and the results they return can't become ledger truth directly.

## Decision

- External metadata is an explicit, resumable batch capability; it doesn't enter the hot path of web requests or the application startup flow.
- Only standardized codes are sent to declared sources; local file paths, file names, media content, playback behavior, and credentials are never sent.
- Scraping first writes per-source raw JSON and a resumable CSV of field candidates; only an explicit approval of a specific source value in `/review` writes to the ledger, and no whole-batch `--apply` back door is kept.
- Writes include source/confidence/provenance and write both the canonical `entity`/`asset_entity` and the compatibility projection the current UI uses.
- The default query adapter has changed from "Javinizer-Go v1.5.1 single-source JSON CLI" to a multi-source allowlist (added 2026-08-29): a source must be registered explicitly before it can enter the scraping plan. The registration point is `REGISTERED_SOURCES` in `src/peach/metadata_policy.py`: r18dev, libredmm, dmm, javlibrary, javdb, javbus, jav321, mgstage, tokyohot, aventertainment, caribbeancom, dlgetchu, fc2, and javstash, graded as official / official_mirror / community. New sources are registered explicitly at the same point. Peach aggregates sources, normalizes fields, stores evidence, and carries out approvals itself; it never calls their organizer or lets a source tool hold Peach's database.
- P0 fields cover actresses, labels, series, release date, and content tags. The release time is stored only as `YYYY-MM-DD`; official and official-mirror tag sources rank ahead of community sources, and each item still needs approval.
- Responses of 403/429/503 put the source into a per-source cooldown; HTML sources are treated as volatile adapters, and their failures must not block Peach.
- The import script itself has no side effects; network and real database operations happen only on the explicit command path in `main()`.

## Rejected alternatives

- Scraping synchronously when a page opens.
- Overwriting manually set fields without review.
- Uploading file paths, full file names, or media to third parties for matching.
- Treating volatile HTML structure as a core domain protocol.

## Impact

Metadata arrives with a delay, and the source parsers need maintenance; in return, results are traceable, rerunnable, rate-limited, and replaceable source by source, and external failures don't affect local playback.

The item about the "default query adapter" and the `REGISTERED_SOURCES` registration point has been superseded by ADR-0044: per-source registration lives in `metadata_policy.SOURCE_SPECS`, chain membership is decided by `metadata_routes.ROUTES`, and Javinizer-Go has been retired. <!-- copy-lint-disable-line -->
