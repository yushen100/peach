<!-- translated-from: docs/adr/README.md sha256:7c1d2078a74d -->

# Architecture decision records (ADR)

This directory holds Peach's architecture decision records (ADRs). Each ADR records one trade-off: the context at the time, what was chosen, what was given up, and what it costs. ADRs are for contributors and answer "why is it like this?" For how to use, deploy, or develop Peach, see the documents under `docs/guide/`, `docs/deploy/`, and `docs/dev/`.

ADRs are historical records: once merged, the text stays as it is. Later changes are recorded in new ADRs, and both ADRs reference each other in their headers.

## When to write one

- You changed the architecture, data ownership, an external protocol, the distribution method, or a security boundary, and someone will later ask "why was it done this way?"
- You overturned or changed a point in an existing ADR.
- You chose among several workable options, and the rejected options deserve a recorded reason.

Implementation details, operating steps, or the course of a particular investigation go into the relevant document or commit message, not into an ADR.

## Numbers, file names, and status

- The file name is `NNNN-english-phrase.md`. The number is the current highest number plus one, and the first-line title starts with `# ADR-NNNN：`. The number is the only key other places use to reference an ADR; `tests/test_repo_hygiene.py` checks that numbers aren't duplicated and that the file name matches the number in the title.
- A superseded or revised ADR keeps its original text; it isn't deleted or renumbered.

| Status | Meaning |
| --- | --- |
| Accepted (`已采纳`) | Currently in effect. It keeps this status even when some points are revised by later ADRs; the `被修订` (revised by) line in the header states which point no longer applies |
| Proposed (`提议中`) | The approach has been proposed, but whether to adopt it hasn't been decided |
| Deprecated (`已废弃`) | Not superseded by another ADR, but the decision itself has been withdrawn |
| Superseded by ADR-NNNN (`已被 ADR-NNNN 取代`) | Entirely superseded by a later ADR and kept only as history; the parts still in use are noted under `备注` (notes) |

## How to write an ADR

ADR text is written in Chinese, and header field names stay in their original Chinese, such as `状态` (status), `日期` (date), and `修订` (revises). The header follows the title directly as a list of fixed fields; the body has at least three sections: context, decision, and consequences. Follow this skeleton:

```markdown
# ADR-NNNN：State what was decided in one sentence

- 状态：已采纳
- 日期：YYYY-MM-DD
- 修订：[ADR-MMMM](MMMM-文件名.md) (which point of it this changes, in one sentence)
- 关系：Notes on other ADRs this continues or supplements (optional)

## 背景

What problem came up, what the constraints are, and what happens if no decision is made.

## 决策

**一、The first decision.** State clearly what is done and what isn't, and the criteria.

**二、The second decision.** ...

## 被否决的方案

- **Option name.** Why it wasn't chosen.

## 后果

The benefits, costs, and things to watch out for later.
```

Header fields:

| Field | How to write it |
| --- | --- |
| `状态` (status) | Use only one of the four values in the table above |
| `日期` (date) | Drafting date, `YYYY-MM-DD` |
| `备注` (notes) | Optional. Additional notes such as implementation progress or the parts still in use |
| `取代` / `被取代` (supersedes / superseded by) | Whole-document supersession. When you write `取代`, change the old ADR's status to `已被 ADR-NNNN 取代` in the same commit and add a `被取代` line |
| `修订` / `被修订` (revises / revised by) | Partial revision, with the changed point in parentheses. When you write `修订`, add the matching `被修订` line to the old ADR in the same commit |
| `修订记录` (revision history) | Content this ADR added later, with dates |
| `关系`, `相关`, `依据`, and so on (relations, related, basis) | Optional. Notes on continuing, supplementing, or referring to other ADRs or documents |

Supersession and revision must be written on both sides, and the index below must be updated at the same time.

## Index by topic

Each ADR belongs to exactly one group. The "Relations" column only lists supersession and revision; for supplementing, continuing, and other relations, see each ADR's header. Decisions related to JavDB are spread across "Sources and scraping" (0144, 0148, 0160, 0166, 0167, 0169, 0176) and 0100, 0107, and 0143.


### Architecture, runtime, and deployment

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0001](../../adr/0001-fastapi-modular-monolith.md) | FastAPI-based modular monolith | Accepted | The backend moves to FastAPI step by step and the code is split by responsibility, but deployment stays a single-process monolith; no microservices. | — |
| [0004](../../adr/0004-network-and-profile-boundary.md) | Local by default, formal network capabilities, and remote access boundaries | Accepted | By default Peach only serves the local computer and the LAN; network capabilities require explicit authorization and rate control, and the app itself never exposes ports directly to the internet. | Revised by 0009 |
| [0009](../../adr/0009-restore-verified-mdns-publication.md) | Restore verified mDNS publication semantics | Accepted | On the LAN, Python zeroconf publishes mDNS on all network interfaces, macOS delegates publishing to the system dns-sd, and the .local name is fixed. | Revises 0004 |
| [0011](../../adr/0011-windows-tray-autostart.md) | The Windows tray owns the runtime after sign-in | Accepted | On Windows, a tray that starts automatically after sign-in manages the service process; exiting and restarting only affect child processes the tray itself started. | — |
| [0017](../../adr/0017-dual-host-local-runtime-and-sync-boundaries.md) | Dual-host local runtime and per-channel sync | Accepted | Two computers each run locally, only one can write the ledger at a time, and code, the ledger, and images sync through separate channels. | — |
| [0020](../../adr/0020-ledger-dirty-detection.md) | Three tiers of criteria for whether a ledger copy has been written | Accepted | Whether a ledger copy has been written is decided by checking, in order, the WAL payload, the file fingerprint, and the content digest. | — |
| [0023](../../adr/0023-generic-distribution-roadmap.md) | Roadmap to open-source Peach as a general self-hosted single-user media app | Accepted | Make Peach a single-user media app that anyone can self-host, in four phases, each accepted independently. | — |
| [0085](../../adr/0085-organization-and-three-code-repositories.md) | Organization and three code repositories | Accepted | The app, website, and demo site are three public repositories under the `peach-mitao` organization. | — |
| [0091](../../adr/0091-restart-prepares-runtime.md) | Restarting the tray prepares dependencies and the ledger schema automatically | Accepted | When the tray restarts, it syncs dependencies from the lock file and migrates the ledger schema. | — |
| [0094](../../adr/0094-entry-pages-bundle-public.md) | Sign-in and error pages are drawn by the page bundle, which is available without sign-in | Accepted | Sign-in and error pages are drawn by the frontend page bundle; the server only provides a thin shell and variables, and the page bundle can be fetched without signing in. | — |
| [0105](../../adr/0105-linux-headless-container.md) | Headless Linux container distribution | Accepted | Provide a headless Linux Docker image that reuses the same app, CLI, and data format. | — |
| [0124](../../adr/0124-amane-runtime-preparation.md) | Separate amane runtime environment with automatic preparation | Accepted | amane uses a separate runtime environment, which source deployments install automatically from the lock the first time it's needed. | — |
| [0125](../../adr/0125-packaged-scraping-runtime.md) | Installers carry a separate scraping runtime | Accepted | All desktop installers and Docker images ship with a complete scraping runtime. | Revises 0043 |
| [0142](../../adr/0142-web-token-rotation-and-ca-distribution.md) | Change the access token and distribute the local CA from the configuration page | Accepted | The configuration page can change the access token on the spot and download the local CA certificate. | — |
| [0146](../../adr/0146-background-writes-serve-the-previous-aggregate.md) | After background tasks write the ledger, pages get the previous aggregate first | Accepted | After a background task writes to the ledger, page requests get the previous aggregate result first instead of recomputing on the spot. | — |
| [0149](../../adr/0149-docker-first-access-setup.md) | Docker first-run setup opens up by request source | Accepted | A fresh Docker deployment enters the first-run setup page first, and the request source decides who can complete setup. | — |
| [0170](../../adr/0170-dual-stack-listening-and-lan-ipv6.md) | LAN listening becomes dual-stack, and IPv6 only accepts LAN sources | Accepted | LAN listening switches to IPv4/IPv6 dual-stack, and IPv6 only accepts connections from LAN sources. | — |
| [0179](../../adr/0179-native-peach-windows-with-browser-fallback.md) | Native desktop main window with browser fallback | Accepted | The desktop app opens Peach in a native window (WebView2, WKWebView) so that it can capture the current screen for feedback. | Revised by 0181, 0182 |
| [0181](../../adr/0181-windows-tray-opens-default-browser.md) | The Windows tray opens Peach in the default browser | Accepted | The Windows tray and launcher open Peach in the system default browser. | Revises 0179 |
| [0182](../../adr/0182-macos-menu-opens-default-browser.md) | The macOS menu bar opens Peach in the default browser | Accepted | The macOS menu bar and Finder open Peach in the system default browser; feedback uses tab capture and SnapDOM. | Revises 0179 |

### Library, scanning, and playback

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0002](../../adr/0002-media-engine-and-stash.md) | Media Engine and the gradual exit of Stash | Accepted | The ledger is the single source of truth, media capabilities move into MediaEngine, and Stash is first reduced to a switchable adapter and then phased out. | Revised by 0021 |
| [0014](../../adr/0014-standard-range-and-videojs.md) | Standard Range, Video.js, and segmented playback boundaries | Accepted | Playback uses standard HTTP Range throughout, and the detail page player uses a locally pinned version of Video.js. | Revised by 0016 |
| [0016](../../adr/0016-remote-mp4-default-range-hls-opt-in.md) | Remote MP4 defaults to standard Range, and HLS becomes opt-in | Accepted | Remote MP4 files on 115 and PikPak play directly over Range by default, and HLS is used only when explicitly requested. | Revises 0014; revised by 0163 |
| [0021](../../adr/0021-close-stash-adapter.md) | Close the Stash adapter; media resolution only uses the file system | Accepted | Remove the Stash adapter and the endpoints that existed only for it; media resolution only reads the file system. | Revises 0002 |
| [0036](../../adr/0036-empty-folder-cleanup-also-purges-vanished-rows.md) | Empty folder cleanup also deletes ledger rows whose files have vanished | Superseded by ADR-0080 | Empty folder cleanup also deletes ledger rows whose files have disappeared from disk. | Superseded by 0080 |
| [0039](../../adr/0039-media-stays-put-until-organize-is-asked-for.md) | Media stays in place by default; organizing is an explicit, previewable, revertible operation | Accepted | Scanning and scraping never move files; organizing happens only when the user clicks, and can be previewed and rolled back. | — |
| [0041](../../adr/0041-new-files-are-pushed-in-scanning-is-the-backstop.md) | New files are pushed in by events; full scans only fill gaps | Accepted | New files are imported through file system event pushes and share the same import logic as full scans. | Revised by 0155 |
| [0080](../../adr/0080-resource-sync-owns-empty-folders-and-purges-vanished-rows.md) | Resource sync checks once and executes once; invalid records are deleted permanently | Accepted | Resource sync handles both checking and executing: deleting invalid records, deleting empty folders, and clearing orphaned caches. | Supersedes 0036; revised by 0087 |
| [0087](../../adr/0087-vanished-files-keep-personal-records.md) | Files that vanish from disk are marked "Gone"; personal records stay and attach to the new version | Accepted | Videos that disappear from disk but have personal records are marked "Gone"; the records are kept and reattached when a new version is imported. | Revises 0080 |
| [0115](../../adr/0115-library-and-storage-root-identity.md) | Library and storage root identity | Accepted | Libraries and storage root directories each have a stable UUID and aren't identified by name or order. | — |
| [0116](../../adr/0116-library-processing-policy.md) | Library source colors and processing policy | Accepted | Each library can set a source color and a processing policy (automatic, local only, custom). | — |
| [0123](../../adr/0123-smb-media-access.md) | SMB media read/write and tool input | Accepted | Read and write explicitly declared shares over SMB; FFmpeg reads through the local loopback address. | — |
| [0131](../../adr/0131-scan-relocates-missing-row-by-code.md) | Scans repoint in-library rows whose files are gone to the new file by code | Accepted | When a scan finds a new file and the old row with the same code no longer has its file, the old row is repointed to the new file. | — |
| [0155](../../adr/0155-push-discovery-backstop-is-manual-sync.md) | Files missed by push discovery are filled in by manual sync, with no scheduled full scan | Accepted | Files missed by push discovery are filled in when the user clicks "Sync new files"; there is no scheduled full scan. | Revises 0041 |
| [0163](../../adr/0163-browser-reports-decoding-capability.md) | The browser reports its decoding capability, and the server direct-plays, remuxes, or transcodes accordingly | Accepted | The browser reports the formats it can decode, and the server uses that to decide on direct play, remuxing, or transcoding. | Revises 0016 |

### Writing to the ledger, review, and ledger maintenance

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0018](../../adr/0018-narrow-auto-apply-for-empty-scraped-fields.md) | Fill-ins for empty fields land without review under narrow conditions | Accepted | A fill-in candidate is written directly without review when all three hold: the field is empty, there is only one candidate, and the code appears in the file name. | Revised by 0025, 0079, 0082 |
| [0025](../../adr/0025-agreed-values-land-without-review.md) | Fill-in candidates with agreeing values land without review | Accepted | When several sources give the same value for the same empty field, it can be written without review, and the fields eligible for automatic writes expand to all P0 fields. | Revises 0018 |
| [0029](../../adr/0029-local-nfo-fills-empty-fields.md) | Fields from local NFO fill empty fields without review | Accepted | Fields from a local NFO take the NFO as their only candidate and can be written without review when the field is empty. | — |
| [0030](../../adr/0030-community-sources-need-cross-checks.md) | When official channels come up empty, fill from AVBase and javdb; community sources skip review only when they corroborate each other | Accepted | When official sources have no result, ask AVBase and javdb; fields that only come from community sources skip review only when two sources agree. | Revised by 0032, 0034 |
| [0032](../../adr/0032-single-origin-community-covers-and-javbus.md) | Community covers with only one image source are still used, and JavBus becomes the third community source | Accepted | Community covers are used even when there is only one image source, and JavBus joins as the third community source. | Revises 0030 |
| [0033](../../adr/0033-online-sources-only-fill-empty-fields.md) | Online sources only fill fields that have no value in the ledger | Accepted | Fields that already have a value in the ledger no longer produce online candidates, and candidates equal to the current value don't enter the review queue. | Revised by 0035 |
| [0034](../../adr/0034-lone-community-source-fills-and-javdb-settles.md) | A lone community source still fills empty fields; javdb settles disagreements among community sources | Accepted | Even a single community source can fill an empty field, and when community sources disagree, javdb's value is used. | Revises 0030 |
| [0035](../../adr/0035-javbus-is-a-fallback-and-official-replaces.md) | javbus is only a fallback source; an official source speaking alone replaces the current value | Accepted | Candidates whose code doesn't match are discarded entirely, javbus is only a fallback, and when only official sources remain, they replace the current ledger value directly. | Revises 0033 |
| [0037](../../adr/0037-import-performer-profile-and-normalize-nfo-tags.md) | New imports fill in person profiles and normalize NFO tags | Accepted | New imports fill in person profiles, and NFO tags are normalized through the same vocabulary. | — |
| [0038](../../adr/0038-field-priority-chain-settles-dissent.md) | Disagreements settle automatically by a field priority chain; review only keeps identity questions | Accepted | Field disagreements take values automatically by the source priority chain, and review only keeps questions that need a person to judge identity. | — |
| [0052](../../adr/0052-entity-results-land-when-evidence-is-sufficient.md) | Entity-level results land when the evidence is sufficient | Accepted | Entity conclusions with deterministic code criteria that can be reverted as a batch by source are written to the ledger directly, without candidates. | Revises 0040; revised by 0122 |
| [0079](../../adr/0079-stale-decisions-rejudge-and-fc2-descriptive-names-auto-reject.md) | Stale decisions are re-judged by automatic landing, and FC2 descriptive names are rejected automatically | Accepted | Stale review decisions are handed to automatic writes to judge again, and FC2 descriptive names are rejected automatically. | Revises 0018; revised by 0082, 0086 |
| [0082](../../adr/0082-collected-genres-union-tags-and-narrow-folder-identity.md) | After new terms are collected, tags fill by union; human-approved tags are only added, never removed; directory names narrowly back up code recognition | Accepted | After a new tag term is collected, tags are filled in by union; tags approved by a person are only added, never removed; when the file name has no recognizable code, the directory name can be used. | Revises 0018, 0079 |
| [0086](../../adr/0086-fc2-honorific-and-bare-name-agree.md) | An FC2 performer's `Xちゃん` and another source's `X` count as two sources agreeing | Accepted | When an FC2 performer is written as "Xちゃん" and another source writes "X", the two count as agreeing. | Revises 0079 |
| [0108](../../adr/0108-nfo-verification-and-reviewed-overwrites.md) | Local NFO verification and overwrite review | Accepted | Local NFOs are also verified online through the source chain; fill-ins are written directly, and overwriting existing values requires review. | Revised by 0139 |
| [0126](../../adr/0126-upgrade-effective-repairs.md) | Upgrades automatically process existing metadata and derived caches | Accepted | When Peach starts after an upgrade, it backs up and migrates the ledger first, then automatically processes existing metadata and derived caches. | — |
| [0138](../../adr/0138-user-triggered-ledger-backup-and-restore.md) | User-triggered ledger backup and restore | Accepted | Users can back up the ledger manually and restore from a backup when no other task is running. | — |
| [0139](../../adr/0139-verification-differences-settle-by-rule.md) | Verification differences settle by deterministic criteria; the review page keeps only what needs a person | Accepted | Verification differences are decided by a set of deterministic criteria to keep, merge, overwrite, or hand to a person, and the review page only lists what needs human judgment. | Revises 0108 |
| [0141](../../adr/0141-review-page-reverts-settlement-writes.md) | The review page lists and reverts automatic writes from verification settlement item by item | Accepted | The review page lists automatic writes from verification settlement item by item; you can select them, preview, and revert. | — |
| [0154](../../adr/0154-upgrade-repair-item-state.md) | Per-video upgrade repair state goes into a state table, with deferral and backoff redispatch | Accepted | Upgrade repairs record state per video; failures are deferred and redispatched with backoff. | — |
| [0165](../../adr/0165-item-edits-are-user-owned.md) | Values written in "Edit details" belong to the user; automatic writes only fill and never overwrite | Accepted | Values the user writes in "Edit details" belong to the user; automatic writes only fill empty fields and never overwrite. | — |

### Sources and scraping

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0006](../../adr/0006-external-metadata-batch-boundary.md) | External metadata batch boundary | Accepted | External metadata goes through explicit, resumable batches that only send standard codes; results become candidates first and are written to the ledger only after approval. | Revised by 0044 |
| [0024](../../adr/0024-mark-manifest-not-bundled-bytes.md) | Source manifest, updatable parsers, and local image cache | Accepted | Distribute the source manifest and parsers, not image bytes; the local computer fetches, verifies, and caches images on demand. | Revised by 0026, 0073, 0044 |
| [0027](../../adr/0027-content-region-dimension.md) | Content region is its own dimension, and JAV is a projection of it | Accepted | A video's region is a separate field (Japan, Korea, China, Western, Other) determined by release system, and JAV is one filter on it. | — |
| [0043](../../adr/0043-amane-sites-via-thin-bridge-subprocess.md) | amane scraping sites connect through a thin bridge subprocess | Accepted | amane's scraping sites connect through a separate bridge subprocess, and Peach only reads the single line of JSON it outputs. | Revised by 0125, 0060 |
| [0044](../../adr/0044-scraping-stack-converges-to-two.md) | The scraping stack converges: self-written for official sites, amane for community sites, Javinizer-Go retired | Accepted | Code metadata keeps only two ways of fetching, self-written parsers and the amane bridge, and Javinizer-Go is retired. | Revises 0024, 0006; revised by 0048 |
| [0048](../../adr/0048-each-site-has-one-owner-amane-makers-in-official-stage.md) | Each site has one owner: amane studio-level parsers join the official tier | Accepted | Each site uses only one fetching path: sites with a self-written parser are only queried through it, others can go through amane, and studio official sites join the official tier. | Revises 0044; revised by 0059 |
| [0059](../../adr/0059-dmm-graphql-backs-up-r18dev-on-the-censored-chain.md) | DMM's GraphQL catalog backs up r18.dev on the censored chain | Accepted | Censored videos ask DMM's GraphQL catalog for metadata after r18.dev. | Revises 0048 |
| [0060](../../adr/0060-fc2-archives-behind-cloudflare-take-the-browser-cookie.md) | The FC2 chain adds FC2PPV-DB and JAVten, and sites behind Cloudflare get in with the browser's cookies | Accepted | The FC2 source chain adds FC2PPV-DB and JAVten, and sites behind Cloudflare borrow the browser's cookies. | Revises 0043; revised by 0065 |
| [0065](../../adr/0065-cloudflare-sources-load-in-the-local-browser.md) | Sources behind Cloudflare are opened in the local browser, which passes the challenge itself | Accepted | Sources behind Cloudflare are opened in a local Chromium-based browser, which passes the challenge on its own. | Revises 0060; revised by 0171 |
| [0100](../../adr/0100-censored-javdb-content-tags.md) | Censored content tags prefer JavDB | Accepted | Content tags for censored videos prefer JavDB's original terms. | — |
| [0107](../../adr/0107-cover-quality-and-javdb-evidence.md) | Official HD covers come first, and JavDB images are only review evidence | Accepted | Covers prefer official HD images; JavDB images are only review evidence and are never used as the actual cover. | — |
| [0133](../../adr/0133-short-serial-and-korean-mib-prefix-provenance.md) | Register letter prefixes where short and zero-padded numbers coexist, and check MIB prefixes by source | Accepted | Letter prefixes where the short and zero-padded numbers are two different videos are registered separately, and MIB prefixes are checked by source. | — |
| [0144](../../adr/0144-javdb-scraping-uses-the-anonymous-api.md) | JavDB scraping uses the anonymous API and maps categories back to detail page terms by id | Accepted | JavDB scraping switches to the anonymous API, and categories are mapped back to the original terms on the detail page by id. | Revised by 0148, 0160, 0167 |
| [0145](../../adr/0145-amateur-chain-asks-the-name-wikis-for-the-cast.md) | The amateur chain asks two name wikis when the cast is missing | Accepted | When an amateur video has no cast, look it up in two people-identifying wikis after MGStage. | — |
| [0148](../../adr/0148-javdb-api-host-and-signature-fallback.md) | The JavDB anonymous API cools down per host and has backup signing material | Accepted | The hosts of the JavDB anonymous API are used in order, each with its own cooldown, and there is backup signing material. | Revises 0144 |
| [0150](../../adr/0150-fc2-javdb-first-with-confirmed-cast.md) | FC2 asks anonymous JavDB first and checks dedicated sites by confirmed cast identity | Accepted | FC2 videos ask anonymous JavDB first, then query dedicated sites as needed once the cast's identity is confirmed. | — |
| [0160](../../adr/0160-javdb-scraping-falls-back-to-detail-pages.md) | When the JavDB API can't answer, scraping and outside-library details fall back to web pages | Accepted | When the JavDB API is cooling down or returns nothing, scraping and outside-library details read the web detail page instead. | Revises 0144; revised by 0166, 0169 |
| [0166](../../adr/0166-javdb-background-reads-are-anonymous.md) | JavDB background page fetches don't use the signed-in account, and account suspension is recognized separately | Accepted | JavDB background requests don't carry sign-in cookies by default, and a suspended account can be recognized separately. | Revises 0160; revised by 0176 |
| [0167](../../adr/0167-less-reliance-on-javdb.md) | Less reliance on JavDB: bypass it when there's an alternative, and keep fetched video metadata as local data | Accepted | Bypass JavDB when an alternative source exists, and keep fully fetched video metadata long term as local data. | Revises 0144 |
| [0168](../../adr/0168-no-single-source-for-outside-works.md) | Metadata, resources, and covers for outside-library videos don't rely on a single source | Accepted | Metadata, magnet links, and covers for outside-library videos are requested from several sources at once, not just one. | Revises 0068 |
| [0169](../../adr/0169-javdb-resource-page-fallback.md) | Read the video page when the JavDB resource API requires sign-in | Accepted | When the JavDB resource API requires sign-in, read the magnet link section and comments on the video page instead. | Revises 0160 |
| [0171](../../adr/0171-scraping-browser-window-or-headless.md) | The background scraping browser has a kept-window mode and a windowless mode, and neither steals focus | Accepted | The background scraping browser can keep a window or run without one, and neither mode takes over the foreground. | Revises 0065 |
| [0176](../../adr/0176-javdb-attended-login-and-account-fallback.md) | JavDB sign-in in the local browser with a background session fallback | Accepted | You can sign in to JavDB in the local browser, and when the background hits a sign-in wall, it retries once with the saved session. | Revises 0166 |

### Identity and entities

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0005](../../adr/0005-canonical-entities-and-compatibility-projection.md) | Canonical entities and compatibility projection | Accepted | People, labels, tags, and so on are represented as canonical entities; the flat fields on videos are only compatibility values projected from entities. | — |
| [0013](../../adr/0013-folder-names-are-candidate-evidence.md) | Directory names are only candidate evidence for creators | Accepted | A directory name can only produce a creator candidate; confirming ownership requires evidence such as watermarks, codes, release metadata, or user confirmation. | — |
| [0026](../../adr/0026-legal-entity-marks-ship-with-repo.md) | Legal entity marks ship with the repository | Accepted | Small identifying images for legal entities such as labels, publishers, and sites ship with the repository; images of natural persons don't go into the repository. | Revises 0024 |
| [0049](../../adr/0049-labels-belong-to-a-maker-without-becoming-one.md) | A label belongs to a studio but isn't treated as one | Accepted | A label records the studio it belongs to but is still handled as a label, and its videos aren't reassigned. | Revised by 0051 |
| [0051](../../adr/0051-labels-can-sit-under-a-label.md) | A label can sit under another label | Accepted | A label's parent can be another label, with no depth limit but no cycles allowed. | Revises 0049 |
| [0054](../../adr/0054-fc2-sellers-are-labels-descriptive-names-are-not-performers.md) | FC2 sellers are recorded as labels, and descriptive names don't create actress entities | Accepted | FC2 videos all use the label FC2-PPV, sellers are recorded as labels, and descriptive names don't become actresses. | — |
| [0055](../../adr/0055-performer-aliases-land-from-two-name-sites.md) | Actress stage names land deterministically from the name columns of two sites, without candidates | Accepted | The follow-up task that fills actress aliases reads the name columns on minnano-av and av_neme, cross-checks them both ways, and writes directly. | Revised by 0061, 0063, 0064, 0072 |
| [0061](../../adr/0061-fc2cmadb-cast-lists-name-the-woman-behind-a-nickname.md) | fc2cmadb's actress column becomes the third alias site, taking only the site's primary name | Accepted | fc2cmadb's actress column serves as the third site for filling aliases, and only the primary name on the site is taken. | Revises 0055 |
| [0063](../../adr/0063-alias-followups-enter-av-neme-by-page-name-and-retry-unfetched.md) | Alias follow-ups: entering av_neme by page name, redispatching "not obtained", and quotas for the backlog | Accepted | When filling aliases, av_neme is first fetched directly by page name, "not obtained" markers have an expiry, and the backlog gets a separate quota. | Revises 0053, 0055; revised by 0064 |
| [0064](../../adr/0064-name-columns-listing-two-entities-merge-them.md) | Merge two actress entities automatically when a name column lists them as the same person | Accepted | When a name column lists two actress entities as the same person, they merge automatically, keeping the side with more videos. | Revises 0055, 0063 |
| [0067](../../adr/0067-performer-profiles-land-in-their-own-table.md) | Actress profiles land in a single `performer_profile` table, and avwikidb is only used for IDs and cross-checks | Accepted | Actress profiles are stored in a separate `performer_profile` table, and avwikidb only provides IDs and cross-checks. | Revised by 0074 |
| [0072](../../adr/0072-short-given-names-stay-out-and-alias-stock-starts-without-avatars.md) | Short given names stay out of the name chain, and the alias backlog starts with actresses missing avatars | Accepted | Short names of two or three characters don't enter the name chain or get looked up in galleries, and the alias backlog prioritizes actresses without avatars. | Revises 0055 |
| [0081](../../adr/0081-performer-profile-followup-binds-javdb-actor-ids.md) | The actress profile follow-up searches javdb by name and binds actor ids | Accepted | When filling actress profiles, search javdb actor cards by name and bind the actor id only after confirming it's the same person. | — |
| [0088](../../adr/0088-entity-merge-leaves-a-redirect.md) | Entity merges leave a tombstone, and old ids redirect through it to the current entry | Accepted | Merging entities leaves a redirect record, and old ids automatically redirect to the merged entry. | — |
| [0095](../../adr/0095-entity-classification.md) | Identity, occupation, and video roles are recorded separately | Accepted | Identity type, occupation, and video role are recorded separately, each with its own source assertions, and identical names aren't linked automatically. | Revised by 0099 |
| [0098](../../adr/0098-creator-identity-followup.md) | After scraping, look up creator identity on Japanese reference sites by page name | Accepted | After a processing task ends, look up creator identity on Japanese reference sites by page name; matches are written directly and can be reverted as a batch. | — |
| [0136](../../adr/0136-avbase-talent-page-backs-up-performer-profiles.md) | avbase actress pages back up the actress profile follow-up | Accepted | When filling actress profiles, avbase actress pages fill in after minnano-av and before avwikidb. | — |

### Avatar evidence

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0056](../../adr/0056-gallery-avatars-are-matched-by-cover-faces.md) | When a gallery has several pictures under the same name, identify the person by cover faces | Accepted | When a gallery has several photos under the same name, pick by face matching against the covers of her solo videos. | Revises 0040, 0053; revised by 0057, 0066, 0070 |
| [0057](../../adr/0057-gallery-pictures-corroborate-each-other.md) | Two gallery photos can vouch in place of a cover reference | Accepted | When no photo matches a cover, two different photos that each pass the threshold against the same cover and pass against each other can also confirm identity. | Revises 0056; revised by 0062 |
| [0062](../../adr/0062-gallery-pictures-vouch-for-each-other-without-a-cover.md) | Without a cover reference, two photos from two gallery directories vouch for each other | Accepted | When there's no cover reference at all, two different photos from two different gallery directories can vouch for each other. | Revises 0057; revised by 0066, 0104 |
| [0066](../../adr/0066-small-gallery-pictures-vouch-and-stand-in.md) | Small gallery images can vouch, and can be installed as a last resort | Accepted | Gallery images below the size threshold can serve as evidence, and when everything else fails, they can also be installed as the avatar. | Revises 0056, 0062; revised by 0102 |
| [0070](../../adr/0070-small-faces-are-enlarged-before-matching.md) | Small faces are cropped and enlarged before matching | Accepted | When a face is too small, crop it and enlarge it to 480 pixels before extracting features for matching. | Revises 0056 |
| [0074](../../adr/0074-offsite-single-works-vouch-for-a-cover-face.md) | Covers of two solo videos outside the collection must corroborate each other before a face is cropped as the avatar | Accepted | When no face can be cropped from collection covers, the covers of two solo videos outside the collection corroborate each other, and then the face is cropped as the avatar. | Revises 0053, 0067 |
| [0099](../../adr/0099-account-work-portraits.md) | Individual bloggers get auto-cropped faces from two corroborating videos; other accounts use a representative video frame as a placeholder | Accepted | Avatars for individual bloggers are cropped automatically after frames from two videos corroborate each other; other accounts use a frame from a representative video as a placeholder. | Revises 0095 |
| [0102](../../adr/0102-profile-avatar-priority.md) | Sharp profile images take priority over cover crops | Accepted | Sharp profile images with a short side of at least 300 pixels take priority over faces cropped from covers. | Revises 0066 |
| [0104](../../adr/0104-independent-gallery-avatar-evidence.md) | Independent corroboration in avatar galleries | Accepted | A gallery can identify a person by having two different photos from two directories corroborate each other independently, without relying on a cover reference. | Revises 0062 |

### Entity fact seed

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0073](../../adr/0073-entity-facts-ship-as-a-seed-pack.md) | Public entity facts ship with the repository, and import only fills gaps in existing entities | Accepted | Public text facts about actresses, labels, and so on are packaged with the app, and import only fills gaps in entities already on the local computer without creating new ones. | Revises 0024; revised by 0075, 0111 |
| [0075](../../adr/0075-seed-pack-refreshes-its-own-rows-and-lands-after-scans.md) | The seed pack imports automatically after scans settle, replaces only the rows it wrote, and hands conflicts and duplicate identities to a person | Accepted | The seed pack is imported automatically after scans settle, only replaces rows it wrote itself, and hands conflicts and duplicate identities to a person. | Revises 0073; revised by 0106, 0122, 0111 |
| [0106](../../adr/0106-seed-correction-history-and-explicit-withdrawals.md) | The seed keeps a correction history and precisely withdraws its own incorrect assertions | Accepted | The seed pack keeps a correction history and can precisely withdraw assertions it got wrong, without touching what others wrote. | Revises 0075; revised by 0111 |
| [0117](../../adr/0117-public-entity-seed-distribution.md) | The public entity fact seed ships with the app | Accepted | The public entity seed lives in `resources/seed/` and ships with each app version; maintainers export, review, and commit it. | Revises 0111 |
| [0122](../../adr/0122-seed-performer-names-and-gallery-preparation.md) | Seed Chinese names and avatar gallery preparation | Accepted | The seed can change an actress's canonical name to a Chinese name and prepare the avatar gallery in advance. | Revises 0075, 0052 |

### Tasks and follow-up scheduling

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0040](../../adr/0040-tasks-declare-followups-at-the-end.md) | Tasks declare follow-ups when they end, and the scheduler dispatches them | Accepted | Tasks declare follow-up tasks only when they end; the scheduler deduplicates, limits, and dispatches them, and failures don't roll back the parent task. | Revised by 0052, 0053, 0056, 0084, 0114 |
| [0053](../../adr/0053-followups-dispatch-when-a-run-settles.md) | Dispatch follow-ups once a run settles, and dispatch a slice of the backlog missing images each round | Accepted | Follow-up tasks are dispatched only after a task settles; quotas go to new entities first, a portion of the backlog is dispatched each round, and items tried without change aren't dispatched again. | Revises 0040; revised by 0056, 0063, 0071, 0074, 0097 |
| [0071](../../adr/0071-stock-studios-take-their-share-before-avatars.md) | Backlog labels take a small share before actress avatars | Accepted | When dispatching the backlog, labels take up to 8 slots before actress avatars. | Revises 0053 |
| [0084](../../adr/0084-followups-continue-in-place-until-the-stock-is-done.md) | A backlog follow-up that made progress but isn't done continues in place | Accepted | When a backlog follow-up task makes progress but isn't finished, another one is queued in the same place to continue. | Revises 0040, 0068 |
| [0097](../../adr/0097-feed-check-dispatches-avatar-stock.md) | Each scheduled subscription pull dispatches the avatar backlog | Accepted | On each scheduled subscription pull, the remaining quota is used to dispatch avatar backlog tasks. | Revises 0053 |
| [0114](../../adr/0114-followups-a-download-goes-first-in-the-ledger-lane.md) | Cloud download post-processing goes first in the ledger lane | Accepted | Cloud download post-processing is picked up first in the ledger-writing lane, and other background tasks can't cut in. | Revises 0040 |
| [0134](../../adr/0134-feed-and-follow-checks-stagger-by-source.md) | Subscription and follow checks come due per source, and source cooldowns are recorded only once | Accepted | Each subscription source and follow source comes due on its own phase, the scheduler checks every 30 minutes, and source cooldowns are recorded only once. | — |

### Follows and follow updates

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0007](../../adr/0007-online-follow-feed-adapter.md) | Online follow updates first reuse the RSS/Atom protocols | Superseded by ADR-0019 | Online follow updates initially chose RSS/Atom and later switched to per-site connectors; the boundary principles still apply. | Superseded by 0019 |
| [0019](../../adr/0019-site-follow-connectors-and-variant-grouping.md) | Site follow connectors and variant grouping | Accepted | Each follow site has one connector that only goes online on explicit checks, and different versions of the same video are grouped together for display. | Supersedes 0007; revised by 0096, 0046 |
| [0028](../../adr/0028-follow-groups-fold-within-an-author.md) | Follow groups fold similar titles under the same author, and the list paginates by group | Accepted | The follow page groups similar titles under the same author, and the list paginates by group. | — |
| [0045](../../adr/0045-follow-upload-packs-fold-per-character.md) | The follow page folds batches of short clips uploaded together into one pack per character | Accepted | The follow page folds consecutively uploaded short clips with the same source, the same character, and close ids and durations into one pack. | Revised by 0058 |
| [0046](../../adr/0046-follow-booru-bursts-fold-into-one-work.md) | The follow page folds burst posts of the same work on a booru into one group | Accepted | The follow page groups burst posts on a booru that share work and character tags and are close in time. | Revises 0019; revised by 0058 |
| [0058](../../adr/0058-follow-bursts-anchor-on-declared-origins.md) | Burst posts attach to the group in the same batch that has a declared source, and bursts and consecutive numbers both use site ids | Accepted | Burst posts without a declared source attach to the group in the same batch that has one, and bursts and consecutive numbers are judged by site ids. | Revises 0046, 0045; revised by 0077 |
| [0077](../../adr/0077-follow-reuploads-join-on-a-work-specific-length.md) | Next-day reuploads are grouped by a work-specific millisecond duration | Accepted | Posts reuploaded on a later day are grouped by the work's own millisecond-level duration. | Revises 0058 |
| [0078](../../adr/0078-follow-booru-posts-credit-the-source-account.md) | booru posts credit the publisher by the source account | Accepted | booru posts credit the publisher by the account in the source link, computed on read and not written to the ledger. | — |
| [0096](../../adr/0096-follow-authors-as-creators.md) | Followed authors become creator entities | Accepted | Followed authors that don't have a profile yet become creator entities automatically and share the profile page with local creators. | Revises 0019 |

### JAV subscriptions, discovery, and Wanted

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0042](../../adr/0042-feeds-discover-codes-not-files.md) | Feeds only discover codes, and new releases not in the library stay out of the asset table | Accepted | Subscription sources only discover new codes and download nothing; new releases not yet imported are recorded separately and don't enter the video table. | Revised by 0047 |
| [0047](../../adr/0047-feed-subscriptions-enter-from-the-performer-page.md) | Subscriptions start only from the person page, and the only subscription source is JavDB actor pages | Accepted | Subscriptions can only be turned on from the person page, the only kind of subscription source is the JavDB actor page, and the pull interval is fixed at 6 hours. | Revises 0042; revised by 0050, 0083, 0135 |
| [0083](../../adr/0083-feed-subscriptions-by-name-create-performers.md) | The subscription sources tab subscribes by actress name and creates people missing from the ledger | Accepted | The subscription page can search JavDB actors by actress name and subscribe; if the person isn't in the ledger, they're created. | Revises 0047; revised by 0143 |
| [0090](../../adr/0090-want-list.md) | The "Wanted" list is its own table and is reconciled by code on import | Accepted | The "Wanted" list is a separate table, and videos are reconciled against it by code automatically when imported. | — |
| [0135](../../adr/0135-dmm-actress-catalogue-as-second-feed-source.md) | JAV subscriptions add DMM's per-actress catalog as a second discovery source | Accepted | JAV subscriptions add DMM's catalog by actress ID as a second discovery source. | Revises 0047 |
| [0143](../../adr/0143-userscript-performer-pages-subscribe.md) | The userscript subscribes to new releases on actress pages, and JavDB confirms a unique person when only a name is available | Accepted | The userscript can subscribe to new releases on actress pages, and when only a name is available, JavDB confirms it's a unique person. | Revises 0083 |
| [0161](../../adr/0161-browser-add-registers-wants.md) | Browser add can register videos in "Wanted" | Accepted | When browser add finds no resources, it can register the video in "Wanted" automatically, and the userscript can also register it directly. | — |
| [0164](../../adr/0164-userscript-browsing-as-taste-evidence.md) | Userscript browsing and active downloads as taste evidence | Accepted | Browsing and active downloads in the userscript can be recorded as taste evidence; this is off by default. | — |
| [0177](../../adr/0177-select-jav-subscription-pages.md) | Select by source page in JAV subscription search results | Accepted | In JAV subscription search results, you can check JavDB and DMM pages one by one by source page. | — |

### Downloads

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0089](../../adr/0089-cloud-offline-download.md) | Cloud download hands magnet links to 115 and PikPak, and import still goes through push discovery | Accepted | Cloud download hands magnet links to 115 (through CloudDrive2) and PikPak, and after the download completes, push discovery still imports the files. | — |
| [0093](../../adr/0093-pikpak-browser-login.md) | PikPak signs in through the browser, and after the web session is taken, only Peach renews it | Accepted | PikPak signs in through the browser to get a web session, which Peach then renews on its own. | — |
| [0101](../../adr/0101-cloud-download-postprocess.md) | After a cloud download is imported, the scope that landed in this run is processed automatically | Accepted | After a cloud download is imported, the full video is recognized automatically, and follow-up processing runs on the files that landed in this run. | — |
| [0174](../../adr/0174-local-download-qbittorrent.md) | Local downloads integrate the qBittorrent Web API | Accepted | Local downloads integrate the qBittorrent Web API and reuse the existing download queue and post-processing. | — |

### Frontend and interface

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0008](../../adr/0008-entity-pages-links-and-watch-queue.md) | Entity profile pages, link sources, and the Watch later queue | Accepted | Entities have profile pages and typed external links, videos can be added to the Watch later queue, and the full URLs of source evidence aren't exposed to the web page. | — |
| [0022](../../adr/0022-frontend-vite-preact-strangler.md) | The frontend moves to Vite + TypeScript + Preact with page-by-page strangler migration | Superseded by ADR-0031 | The frontend adopts a Vite + TypeScript build chain and replaces old code page by page; the framework was originally planned to be Preact. | Superseded by 0031; revised by 0118 |
| [0031](../../adr/0031-frontend-react-boardui-tailwind.md) | The frontend moves to React + Tailwind v4 + original BoardUI source and continues page-by-page strangler migration | Accepted | The frontend uses React 19, Tailwind v4, and the original BoardUI source, and keeps replacing old code page by page. | Supersedes 0022; revised by 0118 |
| [0050](../../adr/0050-settings-modal-holds-values-pages-hold-work.md) | The settings modal holds one value per row; forms, long tasks, and dangerous actions go on full pages | Accepted | The settings modal only holds single-value controls that take effect immediately; multi-field forms, long tasks, and dangerous actions go on full pages. | Revises 0047; revised by 0103 |
| [0068](../../adr/0068-code-sample-images-group-the-photo-tab.md) | The actress page photo tab lays out official sample images by code | Accepted | The actress page photo tab lays out official sample images by code; the ledger only stores image URLs, and images are downloaded on first view. | Revised by 0084, 0168 |
| [0069](../../adr/0069-performer-page-header-shows-five-facts-and-grouped-names.md) | The actress page header shows five facts, and aliases are grouped by name type | Accepted | The actress page header only shows five facts (birthday, measurements, debut, career, and site tags), and aliases are grouped by name type. | — |
| [0076](../../adr/0076-evilcharts-recharts-charts.md) | Charts on the stats and taste pages move to Recharts + EvilCharts, while heatmaps and flow charts stay custom-drawn | Accepted | Charts on the stats and taste pages use Recharts + EvilCharts, while heatmaps and flow charts stay custom-drawn. | Revised by 0118 |
| [0103](../../adr/0103-jav-hub-and-settings-groups.md) | JAV hub and settings groups | Accepted | JAV becomes its own hub (Collection, Discover, Wanted), and settings are regrouped by service configuration. | Revises 0050 |
| [0118](../../adr/0118-main-bundle-route-chunks.md) | The main bundle splits out hashed chunks for low-frequency pages | Accepted | Low-frequency pages are split from the main bundle into chunks with content hashes and loaded on demand, while the entry file name stays fixed. | Revises 0022, 0031, 0076 |

### Releases, updates, and branding

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0012](../../adr/0012-version-and-update-boundary.md) | A single source for the version, and a check-only update boundary | Accepted | The version number is defined only in `__version__` and advanced with each release; the tray's Git update check is read-only and only reports. | Revised by 0130, 0137 |
| [0119](../../adr/0119-mainline-changed-scope-release-full-suite.md) | Mainline pushes select tests by change, and version tags run the full suite on three platforms | Accepted | Branch and mainline pushes only run tests affected by the change and platform-sensitive cases; the full suite on three platforms is left for releases. | Revised by 0121, 0183 |
| [0120](../../adr/0120-standalone-update-client-compatibility.md) | Compatibility gate for old clients in standalone package updates | Accepted | Before a release, make sure old clients that are still supported can upgrade to the new version with their own update code. | — |
| [0121](../../adr/0121-release-rehearsal-and-atomic-publication.md) | Version commits rehearse first, and tags only publish, all or nothing | Accepted | The mainline pipeline for a version commit is a full release rehearsal; the tag is created only if everything passes, and the tag only publishes, all or nothing. | Revises 0119; revised by 0127, 0183 |
| [0127](../../adr/0127-verified-release-artifact-promotion.md) | Promote release artifacts from a successful rehearsal | Accepted | Release artifacts are promoted directly from a successful release rehearsal, with no rebuild at tagging time. | Revises 0121; revised by 0183 |
| [0129](../../adr/0129-name-and-logo-policy.md) | The name and logo policy is a separate document, and the source license doesn't change | Accepted | The conditions for using the name and icon are written in a separate policy, and the source code license stays the same. | — |
| [0130](../../adr/0130-macos-sparkle-in-app-update.md) | The macOS standalone package uses Sparkle 2 for in-app updates | Accepted | The macOS standalone package uses Sparkle 2 for in-app updates, enabled only after the signing public key is configured. | Revises 0012 |
| [0137](../../adr/0137-release-sums-ed25519-signature.md) | Windows in-app updates verify the Ed25519 signature of the release checksums | Accepted | Windows in-app updates first verify the Ed25519 signature of the release checksum file, and don't upgrade if the signature is wrong. | Revises 0012 |
| [0140](../../adr/0140-docker-one-click-update-via-watchtower.md) | Docker deployments update in one click from the page through optional Watchtower | Accepted | Docker deployments can optionally add Watchtower to update in one click from the page, and only update when the user clicks. | — |
| [0147](../../adr/0147-image-also-published-to-ghcr.md) | The image is also published to ghcr.io | Accepted | The Docker image is published to ghcr.io in addition to Docker Hub. | — |
| [0152](../../adr/0152-release-notice-after-upgrade.md) | Show platform-filtered release notes after an upgrade | Accepted | After an upgrade, release notes filtered by platform and local data pop up, once per deployment. | — |
| [0183](../../adr/0183-github-only-release-pipeline.md) | Releases run only on GitHub Actions; GitGud is only a backup | Accepted | Rehearsals, tag releases, the R2 mirror, and the GitGud backup all run in GitHub Actions; the repository no longer keeps a GitLab build or release pipeline. | Revises 0119, 0121, 0127 |

### Testing, engineering workflow, and agents

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0010](../../adr/0010-reuse-before-reimplementation.md) | Reuse before reimplementation | Accepted | For a new capability, first check this repository, mature dependencies, and system capabilities and build a POC; Peach only builds its domain-specific differences itself. | — |
| [0015](../../adr/0015-agent-context-layering.md) | Agent context layering and retirement | Accepted | Agent rules are stored in four layers (global, project entry, project docs, and project skills), with budgets and a retirement mechanism. | Revised by 0111 |
| [0092](../../adr/0092-reference-survey-adoptions.md) | Adoptions and rejections from the 2026-10-01 reference project survey | Accepted | Records, for each practice in the 2026-10-01 round of reference project surveys, whether it was adopted, deferred, or rejected. | — |
| [0111](../../adr/0111-private-context-and-seed-exports-stay-outside-git.md) | Private context and ledger exports are kept outside the repository | Accepted | Private content such as personal handoffs, runtime state, and ledger exports lives in the data root and doesn't go into the public repository. | Revises 0015, 0073, 0075, 0106; revised by 0117 |
| [0128](../../adr/0128-test-selection-contracts-and-verified-mainline.md) | Select regression tests by direct consumers and the verified mainline | Accepted | Regression tests select their scope from direct import relationships and the last verified mainline; unknown impact still runs the full suite. | Revised by 0172 |
| [0151](../../adr/0151-trusted-ci-test-proof.md) | Trusted CI test proof for delivering identical content | Accepted | Test proof from trusted CI can serve as the verification record for delivering identical content. | — |
| [0172](../../adr/0172-machine-wide-test-slots.md) | The official test entry point queues by machine-wide slots | Accepted | The official test entry point queues by machine-wide slots, 2 at a time by default, with slots taken according to expected load. | Revises 0128 |
| [0178](../../adr/0178-one-verification-per-content.md) | Verify the same content only once | Accepted | The same content is verified only once: for ordinary changes, the PR's CI tests are the official proof, and the mainline merge reuses it. | — |

### Internationalization

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0153](../../adr/0153-content-translations-live-beside-originals.md) | Content translations live beside the originals, and interface translation doesn't change content | Accepted | Translations of content such as video titles live alongside the originals, and the interface language only translates interface text, not content. | — |
| [0156](../../adr/0156-interface-translation.md) | Interface translation uses zh-CN locale resources as the source, with the glossary and checks in the repository | Accepted | Interface translation uses zh-CN locale resources as the source, the glossary and checks live in the repository, and the community translates through Weblate. | Revised by 0159 |
| [0159](../../adr/0159-interface-text-lives-only-in-locale-resources.md) | Interface text lives only in locale resources; the backend writes no Chinese, logs are in English, and the command line follows the system language | Accepted | Interface text lives only in `resources/locales/`, the backend only outputs codes, logs are in English, and the command line follows the system language. | Revises 0156; revised by 0162 |
| [0162](../../adr/0162-stored-values-use-english-ids.md) | Values stored in files and the ledger use stable English ids | Accepted | Values written to files or the ledger that code later reads back and compares use lowercase English ids. | Revises 0159 |

### AI

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0003](../../adr/0003-ai-provider-boundaries.md) | Pluggable AI providers and credential boundaries | Accepted | AI has two kinds of interfaces, inference and agents; credentials don't go into the ledger, sign-in tokens aren't extracted, and AI output is only a candidate. | Revised by 0180 |
| [0180](../../adr/0180-ai-library-tasks-and-official-connections.md) | Collection AI tasks and official model connections | Accepted | Collection AI tasks run through an API key, a ChatGPT subscription, or a custom provider connection, and the results still need confirmation. | Revises 0003; revised by 0184 |
| [0184](../../adr/0184-self-hosted-chatgpt-authorization.md) | Dedicated ChatGPT authorization on a NAS | Accepted | The desktop transfers a dedicated authorization to the NAS over SSH. The NAS refreshes the credentials, and the administrator can approve one browser for temporary management. | Revises 0180 |

### Diagnostics and community contributions

| No. | Title | Status | Conclusion | Relations |
| --- | --- | --- | --- | --- |
| [0109](../../adr/0109-opt-in-diagnostics-and-population-research.md) | Remote diagnostics and population preference research with explicit consent | Accepted | Remote technical diagnostics and population preference research both require explicit user consent, with purposes and fields listed in advance. | Revised by 0110, 0132 |
| [0110](../../adr/0110-recommended-diagnostics-choice.md) | Technical diagnostics share a recommended option | Accepted | Version statistics and error diagnostics share one "recommended" switch that is checked by default and that users can turn off. | Revises 0109 |
| [0112](../../adr/0112-complete-library-sharing.md) | Complete collection and taste details with explicit consent | Accepted | Sharing complete collection and taste details is off by default and requires a separate preview and explicit consent. | Revised by 0175 |
| [0113](../../adr/0113-population-library-projection.md) | Collection projection for population analysis | Accepted | Population research only receives a collection projection made of canonical IDs and user signals, not complete per-video metadata. | — |
| [0132](../../adr/0132-diagnostics-counts-via-logs-and-sessions.md) | Technical diagnostic counts move to logs and sessions | Accepted | Version statistics are sent as log and session summaries, and each fault uploads only one error event per machine and diagnostic key. | Revises 0109 |
| [0157](../../adr/0157-diagnostic-instances-and-research-receipts.md) | Random diagnostic instances and research snapshot receipts | Accepted | Diagnostics use a randomly generated instance identifier, and research snapshots get a receipt after sending. | — |
| [0158](../../adr/0158-environment-conditions-are-counted.md) | Environment conditions are only counted, without locating events | Accepted | Environment conditions such as a full disk or insufficient permissions are only counted, and no locating event is uploaded. | — |
| [0173](../../adr/0173-public-metadata-contributions.md) | Public metadata contributions enter the seed after separate consent and review | Accepted | Public metadata contributions require separate consent and enter the seed only after review. | Revised by 0175 |
| [0175](../../adr/0175-community-sharing-participation.md) | The community program uses a single participation entry | Accepted | Collection research and public metadata contributions merge into one "Contribute to Peach" participation switch, and technical diagnostics are set separately. | Revises 0112, 0173 |
