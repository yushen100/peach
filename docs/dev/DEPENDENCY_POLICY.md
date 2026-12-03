<!-- translated-from: docs/zh-CN/dev/DEPENDENCY_POLICY.md sha256:a3653d9014b1 -->

# Dependency and reuse policy

**English** · [简体中文](../zh-CN/dev/DEPENDENCY_POLICY.md)

This document is for contributors who add, restore, or rewrite a capability: what must hold before you introduce a dependency, which capabilities must use existing implementations, which Peach writes itself, which candidates have been evaluated and rejected, and which current implementations replace old scripts. For the decision background, see [ADR-0010](../adr/0010-reuse-before-reimplementation.md); it isn't repeated here.

Not covered here: for the license and source list of third-party components, see [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md); for what each frontend package is for, see [Frontend structure and development](FRONTEND.md#dependency-manifests); for adopted community patches, see [Adopted community patches](../maintain/ADOPTED_PATCHES.md). Exact versions live only in manifests and lock files; this document doesn't state version numbers.

## Before you introduce a dependency

Check each item. Where the "Enforcement" column names a test, not meeting the condition fails `tests/test_dependency_policy.py` or the corresponding test; "Review only" means PR review enforces it.

| Condition | What to do | Enforcement |
| --- | --- | --- |
| Check existing implementations first | Search the current tree and Git history by capability, inputs and outputs, and data side effects. A missing old file name doesn't mean the capability is missing; check [Old implementations and their current successors](#old-implementations-and-their-current-successors) first | Review only |
| Do a POC first | Do a no-write POC with the current task's real input, then choose one of three: a direct dependency, a reference implementation pinned to a revision, or keeping an in-house implementation | Review only |
| Check the candidate | License, maintenance status, platform and Python compatibility, dependency size, packaging, known failures; a homepage or a similar name alone can't decide adoption | Review only |
| Has a first consumer | The first real consumer and its isolated tests land in the same batch as the dependency; candidate dependencies without a consumer aren't introduced | Review only |
| Pin exact versions | Direct Python dependencies use `==`, including optional groups, `build-system`, and `resources/ocr/environment/` | `test_python_dependencies_are_exactly_pinned`, `test_ocr_environment_has_isolated_dependencies_and_a_takeover_recipe` |
| Every import has an owner | Every external module the code imports directly must be declared by some manifest; a transitive dependency that's imported directly must also be declared explicitly | `test_every_imported_external_module_has_a_declared_owner` |
| Frontend manifests are consistent | Frontend packages are pinned exactly; paths in `web/vendor/` match the versions in the root `package.json`; every symbol in the icon sprite has an owner | `test_frontend_manifest_is_exact_and_matches_vendored_paths`, `test_every_sprite_symbol_has_a_declared_owner` |
| Included in automatic updates | New manifests are added to `.github/dependabot.yml`; npm manifests have a takeover recipe in `scripts/adopt_dependency_bump.py` | `test_automation_monitors_all_dependency_manifests`, `test_every_npm_manifest_under_dependabot_has_a_takeover_recipe` |
| amane bridge isolation | The bridge has only one direct dependency, pinned by sha, and its dependency tree is locked separately from the main application | `AmaneBridgeManifestTests`, `test_bridge_dependencies_are_isolated_from_application_dependencies` |
| Registered in the third-party list | Add a line to [THIRD_PARTY_NOTICES.zh-CN.md](../../THIRD_PARTY_NOTICES.zh-CN.md) and to the English version: name, license, purpose, source, without a version | `test_every_direct_dependency_is_listed_in_the_third_party_notices` (checks the names in both versions; whether the license is correct is review only) |
| Verbatim source copies | Put them in a separate folder with an `ORIGIN.md` giving the source, the pinned commit or file hashes, and the differences. Don't change the copy; combine differences in Peach's own folders | The BoardUI and EvilCharts copies are compared file by file against `UPSTREAM.sha256` by `tests/test_frontend_build.py`; others are review only |
| Reference implementations | When an external project isn't suitable as a runtime dependency but has a more mature data model or algorithm, pin a revision as a reference. When the license doesn't allow derivatives or the source is unstable, use it only as behavioral evidence and don't copy code. Original texts are locked in `docs/reference-sources.json` | Review only |
| Keeping an in-house implementation | State the rejected candidates and the constraints that can't be replaced; "special requirements" alone isn't enough. Register it in the matching table in this document | Review only |

## License compatibility

Peach is released under AGPL-3.0-or-later. Current practice:

- GPL-licensed tools are connected across a process boundary. amane (GPL-3.0) runs as a separate subprocess with its own manifest and lock ([ADR-0043](../adr/0043-amane-sites-via-thin-bridge-subprocess.md)); FFmpeg, x264, and untrunc are called as separate executables. When they're distributed with the package, their licenses and complete corresponding source are included.
- AGPL models can be distributed with the package: NudeNet 320n (AGPL-3.0, the same as Peach) is in `tools/face-models/`, with the license that comes with the wheel.
- GPL and AGPL reference projects are consulted only for public protocols, data models, or algorithms; their source isn't copied.
- Projects with no declared license or with a license that forbids derivatives (for example, PolyForm Noncommercial) aren't copied or distributed; unlicensed data can only be private input and isn't distributed with the application.
- Third-party marks don't become AGPL just because they're in the same repository; rights belong to the original holders ([ADR-0026](../adr/0026-legal-entity-marks-ship-with-repo.md), [Trademark notice](../TRADEMARKS.md)).
- Development tools under non-open-source licenses are used only for builds or local development and don't go into release artifacts: `@sentry/cli` (FSL-1.1-MIT), `agentation` (PolyForm-Shield-1.0.0).

## Capabilities that must be reused

Each row of the table below is one capability. New code must use the implementation in the "What to use" column; Peach writes only the part in the "Peach's responsibility" column. For licenses and sources, see [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).

| Capability | What to use | Peach's responsibility |
| --- | --- | --- |
| HTTP | HTTPX; curl_cffi when a browser fingerprint is needed | Source policy, DTOs, redaction, site restriction, size limits, a uniform User-Agent; GET retries belong to the connector (HTTPX's built-in retries only cover connection failures, not read timeouts or transient HTTP statuses), and POST isn't replayed |
| Web service | FastAPI, Starlette, uvicorn | Access policy, response header policy, disconnect listening |
| HTML parsing | Beautiful Soup 4 | Source-specific selectors and source records |
| Bitmaps and SVG | Pillow; resvg-py for SVG | Quality checks for avatars and marks, candidate cache, fallback |
| Search | SQLite FTS5 | Indexed fields, sorting, and filtering |
| Scheduled tasks | APScheduler | Start timing, frequency, single instance, mutual exclusion of manual and automatic runs; doesn't handle safe stop points |
| Locks and atomic writes | filelock, `fsutil.atomic_write_*` | Lock scope and state file format |
| Process control | psutil; native Windows Job Object and process APIs (`ctypes`) | Task ownership, safe stop points, recovery records |
| Local file events | watchdog | Debouncing, write-complete detection, path mapping; cloud-drive mounts aren't subscribed |
| LAN discovery | zeroconf; `dns-sd` on macOS | Service lifecycle and address selection |
| SMB | smbprotocol | Root folder authorization, request deadlines, cancellation, credential isolation |
| Cloud drives | CloudDrive2's official gRPC (grpcio, protobuf, a subset of the official proto); no unofficial SDKs | Binding account paths to mount points, revision conflict checks |
| Local downloads | qBittorrent WebAPI v2, called directly with HTTPX | Path mapping and registering landed files |
| Resource indexes | torznab parser; bencode2 for torrents | Request budget, response limits, sorting, and number of candidates |
| Media probing and transcoding | FFmpeg, ffprobe (the bundled version is built from pinned source) | Compatibility checks, hardware backend selection and fallback, caching |
| Recovering MP4s with missing indexes | untrunc | Choosing the reference file, acceptance, and replacement |
| MKV and HLS parsing | ebmlite; m3u8 for HLS playlists | Read limits, cache identity, and keeping failures |
| Player | Video.js (with hls.js and dash.js) | Source authorization, duration semantics, fallback order, subtitle menu, statistics |
| Photo lightbox | Swiper core API | Gallery source and order, thumbnail cache |
| Subtitles | The browser's `TextTrack` and WebVTT | Pairing in the same folder, format conversion, encoding detection |
| Frontend foundations | React, React Aria Components, TanStack Query and Table, react-router, Motion, Sonner; for when each was introduced, see [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md) | Page composition, state, and write strategy |
| Interface components | A copy of the BoardUI registry | Composition and differences; see [BoardUI adaptation](BOARD_UI.md) |
| Charts | EvilCharts (a Recharts fork), d3-sankey | Aggregated data and the privacy boundary |
| Icons | Lucide, Health Icons, Phosphor, Remix Icon | Tags, states, and interaction design |
| Translation, diffs, tours | i18next, jsdiff, Driver.js | Terms and message codes, choosing comparisons, steps and progress |
| Faces, text, QR codes | OpenCV with pinned opencv_zoo models, NudeNet 320n | Main face selection, thresholds, framing sidecars |
| OCR | Windows `OcrEngine`, Apple Vision, RapidOCR (a separate subprocess on Linux) | Promotional words, sampling distribution, and review tiers |
| Names and browsing history | pyahocorasick, browserexport, and the SQLite backup API | Word boundaries, private storage, domain analysis, and candidates |
| Traditional/Simplified Chinese and word segmentation | OpenCC (used only when generating vocabularies), wordninja-enhanced | Conflict rejection, domain vocabularies, review CSVs |
| Public suffixes | tldextract (using the bundled suffix list) | — |
| Sessions, certificates, and signatures | ItsDangerous, `hashlib.scrypt`, OpenSSL for issuing, cryptography for parsing and Ed25519 signature verification, qrcode | Deadlines and revocation, CA lifecycle and reissue policy |
| Remote diagnostics | sentry-sdk, `@sentry/vite-plugin`, `@sentry/cli` | Consent, field allowlist, aggregation, and daily limits |
| Feedback screenshots | Browser tab capture and SnapDOM; the Windows screenshot host uses WebView2 | Excluded regions and attachment limits |
| Remote access | cloudflared | Download verification and process ownership |
| Scraping studio official sites and reposting sites | amane, across a process boundary | Source chain, identity verification, cooldowns, and candidates |
| Desktop packaging and updates | PyInstaller, Inno Setup, dmgbuild; Sparkle for macOS updates | Data directory, migration blocking, folder replacement, release signing |
| Releases and Python environments | glab, rclone, GitHub CLI, uv and `uv.lock` | Artifact identity and verification, affected domains, and environment identity |

## Domain logic Peach must implement itself

The following are product behavior and are implemented by Peach:

- Canonical identities, aliases, and sources of actresses, labels, creators, and tags; the old ID of a merged entity finds the new entity through a tombstone (ADR-0088).
- Profile behavior, Watch later, playlists, taste, and recommendation ranking.
- Binding and fallback policies for local, 115, PikPak, and online sources.
- Authorization for paid sources, privacy classification, and importing [candidate](GLOSSARY.md) reviews.
- Cross-type evidence for junk files, manual review, and recycle bin semantics.
- Private acquisition sources, provenance citations, and discovery keywords; creator-level visual sampling semantics.
- Capability contracts for inference providers and agent providers.
- Task ownership, progress, cancellation, cost, and evidence rules.

The following are infrastructure rather than product behavior; the rejected candidates and the constraints that can't be replaced are recorded separately:

| In-house implementation | Rejected candidates | Constraints that can't be replaced |
| --- | --- | --- |
| `mp4index.py` bounded MP4 keyframe index | PyAV, pymp4, Bento4 | Reads only `moov`/`stss`/`stts` and avoids whole-file traffic; PyAV needs demuxing, pymp4 depends on old Construct, and Bento4 is an extra binary |
| `mp4repair.py` rebuilds a missing `ctts` and saves the new header as a sidecar | `ffmpeg -c copy`, untrunc, Bento4 `mp4edit` | The original file isn't touched by a single byte; remuxing can't recover display order, untrunc repairs truncation, and `mp4edit` rewrites the whole file in place |
| `certs.py` pinned project CA and short-lived leaf certificates (encoding by calling OpenSSL) | mkcert, issuing with cryptography | mkcert takes over the local CA and private key and can't keep a CA fixed across devices; cryptography would only replace the encoding and can't remove the CA lifecycle policy |
| `migrations.py` SQLite migrations | Alembic | Brings in SQLAlchemy, Mako, and greenlet; only sequential SQL, checksums, backups, and packaged resource lookup are needed |
| Gofile API over direct HTTP | Community wrappers | There's no official SDK; wrappers can't get around Premium permissions and don't reduce the credential isolation and normalization work |
| `netwatch.py`, chunked streaming, sync, versions, and Windows updates | General-purpose replacements | System notifications without PyObjC, single-writer ledger rules, Git and PyInstaller update conventions; general-purpose replacements keep the same amount of rules or expand dependencies |
| `downloads_pikpak.py` PikPak cloud download | PikPakAPI, direct p115client | PikPakAPI is GPL-3.0-only, async-only, and swallows the verification page URL, so only its protocol constants are borrowed; p115client competes with the CloudDrive2 mount for authorization slots (ADR-0089) |
| `organize.py` folder organizing | amane's organizing templates | Only its placeholders and grouping semantics are borrowed; Peach's media stays in place, and organizing is started by the user (ADR-0039) |
| `wants.py` Wanted list | SakuraMedia's wants and subscriptions | Used only as behavioral evidence; import reconciles automatically by code (ADR-0090) |
| `jobs.PidFileLock` batch process lock | portalocker | It has no consumer, so it isn't introduced under the rule that candidate dependencies must not sit idle |
| `record_rehome.py` reattaching personal records to new files | Reattaching by file fingerprint, changing foreign keys to `ON DELETE SET NULL` | A vanished file can't be fingerprinted; the code is the only key stable across versions (ADR-0087) |
| `mount_reachability.py` mount reachability | APScheduler thread executor, TCP 445 probing | The scheduler can't cancel blocking file system calls; a reachable port doesn't prove a share is readable |
| `keyboard-shortcut.ts` keyboard shortcuts | tinykeys, hotkeys-js, react-hotkeys-hook | The first two could replace only a few lines of matching, while recording and per-platform display would still be custom; the last one's recording hook works only in React, and global listening is in the legacy layer |

Keeping an in-house implementation isn't a permanent exemption: when the constraints change or a candidate is updated, do the POC again, and don't skip external searching because of this table's conclusions.

## Evaluated candidates not adopted

| Candidate | Why it wasn't adopted |
| --- | --- |
| fsspec | SMB still uses smbprotocol underneath, so it can't replace media tool input and cancellation |
| pysmb | Supports only SMB1/2 and doesn't cover the SMB3 requirement |
| pathvalidate | Generic symbol replacement removes the hyphen in codes and the period before the extension |
| ftfy | Heuristic encoding repair goes beyond removing noise from file names |
| fastapi-health | In an offline trial it treated the status dictionary as a truth value; levels, CLI, and redaction would still have to be custom |
| Tree-sitter | In a trial it misparsed named tuple members and JSX query parameters |
| anti-slop | Most diagnostics are blank-line requirements; its rules forbidding `unknown`, runtime `typeof`, and module mocks don't suit this project |
| Velopack | Requires its own install folder and package format |
| WinSparkle | Requires an appcast and a native update interface; Peach shows progress in the web interface |
| Task Scheduler `RestartOnFailure` | Manages only instances it started itself, not the desktop shortcut or the restart script |
| `TaskDialogIndirect` | Needs a common-controls v6 activation context |
| pywin32 | Not a runtime dependency; the tray monitor can only load the standard library |
| pylnk3 | Windows' built-in WScript.Shell COM can already read and write shortcuts |
| Masonry | Requires maintaining another set of positioning and post-image-load layout calls; positioning is left to native CSS Grid |
| Fluid Functionalism Registry | The extra Radix, fonts, and context don't fit BoardUI composition |
| npm `history` | No new version since 2022, and it brings `@babel/runtime`; react-router's built-in history is used |
| `unstable_HistoryRouter` | Wraps updates in `startTransition`, merging two consecutive changes into one render |
| `@testing-library/react` | `createRoot` plus `querySelector` is enough, and the assertions are against the real DOM anyway |
| Human segmentation models | On collage images they label almost the whole frame as a person, so they can't pick a framing subject |
| ffmpegthumbnailer | GPL-licensed; by default it takes the frame at the 10% position, while Peach picks frames by black-pixel ratio |
| Frontend QR code libraries | The page already has server data; another npm dependency and vendor manifest isn't worth it |
| Starlette `SessionMiddleware` | A single uniform duration can't support each device choosing its own deadline |
| Hishel | Works by source URL and cache headers, can't avoid signed URL updates, and doesn't keep successful media permanently |
| browser-history | Bookmark support is marked experimental and untested, and general reading copies the file first |
| bookmarks-converter | Its conversion model brings in SQLAlchemy; only flat URLs, titles, and dates are needed |
| pysubs2 | Adds a runtime dependency for a few dozen lines of subtitle conversion |
| ffmpeg-python and similar command wrappers | Don't provide device drivers or hardware availability checks |
| face_recognition, dlib | Need compiling and are large |
| InsightFace | Models are restricted to non-commercial use and need onnxruntime |
| PaddleOCR, EasyOCR, Tesseract | Need a separate runtime; codes on box spines only need digits and Latin letters |
| Haar cascades, Pigo | The former isn't in the OpenCV 5 wheel and has a low detection rate; the latter reports faces where there are none |
| Custom MSER heuristics | Can't catch semi-transparent watermarks |
| PP-HumanSeg | Marks almost the whole collage cover as a person |
| The nudenet package itself | Needs onnxruntime; only the model is taken from its wheel |
| HEIF plugins | Add codec dependencies |
| cairosvg | Needs the native cairo library installed separately on Windows |
| minisign, signify, SSHSIG, GPG | The client would need an extra parser or external tool |
| qbittorrent-api | Calling WebAPI v2 directly is enough |
| torf | Far more features than needed |
| fastbencode | Equivalent to bencode2, but without a pure-Python fallback |
| bencode.py, bencodepy | The former uses the BitTorrent license; the latter hasn't been updated since 2015 |
| Media Foundation `h264_mf` | Reported `MF_E_UNSUPPORTED_D3D_TYPE` in testing |
| libaom | Only AV1 decoding is needed, so dav1d is used |
| pytest cache, Turborepo | Can't replace content-bound test records and integration checks |
| Jellyfin, Emby, and other media servers | Can't maintain the ledger, personal records, and the Windows path convention directly |
| javapi (ANDonekey) | No declared license, and it's a Go deployment service |
| javdb-python (phoenixthrush) | Parses a different site; the protocol doesn't match |
| yt-dlp, gallery-dl, cyberdrop-dl as runtime dependencies | Full downloaders bring download, account cache, and site capabilities that aren't needed; only their protocol models are reused |
| Three.js, Pixi | Not suitable for the video wall |

## Old implementations and their current successors

When you can't find an old script, check this table first: its capability has usually been merged into the implementation on the right, so don't rewrite one under the old name.

| Deleted or old name | Current implementation | Rule |
| --- | --- | --- |
| `rm-web.py`, `rm-web.html` | `src/peach/api.py`, `src/peach/web_contract.py`, `web/index.html` | Don't restore the old HTTP server |
| `rm-javlookup.py` | `scripts/scrape_codes.py` | Extend source adapters; don't fork the scraper |
| `rm-probe.py` | `src/peach/media_probe.py`, `scripts/probe.py` | Probing and recording -1 on failure exist only in `media_probe`; keep the resume semantics |
| `rm-sheets.py` | `scripts/sheets.py` | Share the FFmpeg and task primitives; don't build a new frame sampling pipeline |
| `rm-ledger.py`, `scripts/ledger.py` | `peach init`, `peach scan` (`src/peach/cli.py`, `src/peach/scan.py`) | Ingestion and database creation have only one entry point, `peach` |
| `rm-status.py`, `scripts/status.py` | `peach status` | The status command is read-only and has only one entry point |
| `rm-suggest.py`, `scripts/suggest.py`, `moods.json` | `scripts/taste_history.py` and the collection page filters | Ranking and mood filtering stay in the application |
| Private `--database` and `--backup-dir` options and custom backups in individual database-writing scripts | `src/peach/scripting.py` | There's only one set of write options: `--db`, `--apply`, `--backup`; `--apply` must be given together with `--backup` |
| `rm-trafficwatch.py` | `scripts/traffic_watch.py` | Stops only process trees owned by the task |
| `rm-sha1.py` | `scripts/sync_sha1_115.py` | Reuse provider hashes; don't blindly recompute hashes for cloud-drive media |
| `import_performer_portraits.py` | `scripts/audit_performer_portraits.py`, `scripts/localize_performer_names.py` | The successors only produce CSVs and don't write avatar files |
| `normalize_code_suffix.py` | `catalog_rules.jav_display_metadata`, `scripts/audit_jav_display.py`, `scripts/audit_code_creators.py` | Compact codes are restored only with release evidence; whole-library audits are read-only |
| `dedupe_performer_creator.py` | `scripts/merge_duplicate_identities.py` | The successor's criteria cover three passes: cross-kind, same-kind, and proper subset |
| RSS adapter layer (feedparser) | `src/peach/feeds.py` | feedparser isn't a dependency; new discovery feeds follow the conventions of `peach.feeds` (ADR-0042, 0047, 0083) |
