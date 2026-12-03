<!-- translated-from: docs/zh-CN/dev/ARCHITECTURE.md sha256:f2642a99a6fb -->

# Architecture

**English** · [简体中文](../zh-CN/dev/ARCHITECTURE.md)

This document covers the parts Peach is made of, what each part is responsible for, how data flows, how runtime data is layered, and which directions are explicitly out of scope. It's for contributors changing the Peach code for the first time. The reasoning behind each trade-off is in the [decision records](../adr/README.md). To find source code by capability, see the [Codebase map](CODEBASE_MAP.md). For deployment and configuration, see [Configuration reference](../deploy/CONFIGURATION.md).

## Product shape

Peach is a FastAPI modular monolith: the frontend and backend are logically separate but deploy as a single process. It's single-user and locally self-hosted by default; online following, external metadata, and pluggable AI are all first-class capabilities.

The application port isn't exposed directly to the internet. For remote access and the authentication boundary, see the [Security policy](../../SECURITY.md). For LAN, VPN, and Cloudflare entry points, see [Network access](../deploy/NETWORK_ACCESS.md).

## Structure overview

```text
              Browser (React SPA)                 Userscript
                       │                               │
                       ▼                               ▼
  ┌──────────────────────────── FastAPI process ─────────────────────────────┐
  │ api.py assembles: auth · pages · config · feedback · userscript ·        │
  │                   media · subtitles · /api/{route} dispatch              │
  │                              │                                           │
  │       web_router handler table → web_* domain modules                    │
  │            │                 │                     │                     │
  │            ▼                 ▼                     ▼                     │
  │       Task system      Media Engine     Source & HTTP adapters           │
  │    (jobs, task_runs)      (media)       (sources, follow, http)          │
  │            │                 │                     │                     │
  └────────────┼─────────────────┼─────────────────────┼─────────────────────┘
               ▼                 ▼                     ▼
        Peach database     Platform path       Online sources /
          (ledger.db)   mapping (platform)     AI services /
                                 │             cloud drives & downloaders
                                 ▼
             Local disks · mounted cloud drives · SMB
```

Data flow:

```text
Local/cloud/online sources ──scan, probe──▶ ledger.db ──▶ FastAPI ──▶ pages and player
External metadata, AI ──candidates──▶ review or rule-based landing ──▶ ledger.db
```

External metadata and AI results first become [candidates](GLOSSARY.md) with a source and confidence. They're written to the database only after human review or through a registered rule; for the rules, see [ADR-0052](../adr/0052-entity-results-land-when-evidence-is-sufficient.md).

## Core boundaries

Each part does one thing, and parts talk to each other only through the interfaces listed below.

1. **Peach database ([ledger](GLOSSARY.md))**: Stores media records, personal actions, metadata sources, and profiles such as people in SQLite. The application treats the data stored here as authoritative. The same database can be copied between devices, with only one writer at a time. `src/peach/sync.py` handles copying; when both sides have changed, it switches to read-only and asks which copy to keep. **There is no multi-primary merge** ([ADR-0017](../adr/0017-dual-host-local-runtime-and-sync-boundaries.md)).
2. **API / application layer**: FastAPI serves pages, JSON, media responses, and the write boundary. `src/peach/api.py` only assembles: it includes eight APIRouters in order: `routes_auth`, `routes_pages`, `routes_configuration`, `routes_feedback`, `routes_jav_browser`, `routes_media`, `routes_subtitles`, `routes_api`. The `/api/{route}` route at the end of `routes_api` must be registered last. It hands the remaining requests to the handler table in `src/peach/web_router.py`, which dispatches them to domain modules such as `web_catalog`, `web_entity`, `web_stats`, `web_batch`, and `web_follow`. For request conventions, see the [API reference](API.md).
3. **Platform layer**: `src/peach/platform.py` converts media paths in the database to the file paths the current system actually reads. A video record's `asset.path` uses Windows format on every system; `asset.location` identifies the media source, for example `local` or `115`. `[media.locations]` holds the folder prefixes in the database, and `[media.mounts]` holds the actual local folders. For example, `R:\media\a.mp4` in the database can map to `/media/a.mp4` in a container, and Linux doesn't need an `R:` drive. Docker, Linux, and macOS all use these two settings; Windows uses the database paths directly. When the matching actual folder is missing, the platform layer refuses to read, the source shows as offline, and the media records in the database are kept. CloudDrive uses a drive letter on Windows and a macFUSE mount folder on macOS; this layer handles the system differences. The `PEACH_MEDIA_MOUNTS` environment variable can temporarily override the actual folders. For how to write the configuration, see [Path mapping](../deploy/CONFIGURATION.md#path-mapping).
4. **Media Engine**: FastAPI holds a single `MediaEngine` (`src/peach/media.py`); local files and mounted cloud drives are both native backends. Remote MP4 uses standard Range requests by default; `/api/stream-plan` returns time-based HLS segments only when explicitly enabled. HLS is the exception rather than the default because HEVC-in-TS silently plays a black screen ([ADR-0016](../adr/0016-remote-mp4-default-range-hls-opt-in.md)).
5. **Web**: A mobile-first single-page app. The main interface is rendered by a React route tree; application domain controllers, shared state, and controls live in `frontend/src/`. It uses Tailwind v4 and the BoardUI source, and the build output is committed to `web/dist/`. For the frontend boundary, see [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md); for module responsibilities, see [Frontend](FRONTEND.md); for page addresses, see [Page addresses](ROUTES.md).
6. **AI**: The user's own API key, a custom service with a compatible protocol, or ChatGPT subscription authorization, with a model chosen per task (`src/peach/ai_connections.py`, `src/peach/ai_inference.py`, `src/peach/ai_openai_oauth.py`). AI only produces candidates with sources and evidence; once the user accepts them, they follow the manual write path ([ADR-0003](../adr/0003-ai-provider-boundaries.md), [ADR-0180](../adr/0180-ai-library-tasks-and-official-connections.md)).
7. **Profile**: Single-user by default. The data model reserves user/profile but doesn't introduce a full account system.
8. **Follow sources**: Entries returned by protocols such as RSS/Atom are first converted to a unified metadata format; raw metadata, human confirmation, and database writes are handled separately. The Wanted list `want_item` registers videos outside the collection by code (release ID), and scanning matches registered videos against the list by code automatically ([ADR-0090](../adr/0090-want-list.md)).
9. **Task system**: Peach defines source costs, disk-space protection, process ownership, progress, and source evidence itself (`src/peach/jobs.py`, `src/peach/task_runs.py`); HTTP, scheduling, media probing, images, and protocol parsing use mature components.
10. **Downloads**: Peach hands magnet links to cloud-drive offline download (115 through CloudDrive2 gRPC, PikPak directly) or to the local qBittorrent Web API. After the files land, push discovery, download reconciliation, and scan registration still bring them into the collection ([ADR-0089](../adr/0089-cloud-offline-download.md), [ADR-0174](../adr/0174-local-download-qbittorrent.md)).
11. **HTTP / search**: Network adapters share the long-lived HTTPX transport in `src/peach/http.py` by default. Exceptions are all registered with evidence: requests that are easily blocked by TLS/HTTP2 fingerprinting (FANBOX's public `post.info`, Iwara) use the browser-fingerprint transport based on `curl_cffi` in the same module, which doesn't solve challenges, sign in, or read paid content. Fetching arbitrary external URLs given by another site's page goes through `src/peach/public_http.py`, which connects only to public HTTPS and pins the connection to the verified address. Sources behind Cloudflare load pages by driving the local browser through `src/peach/browser_transport.py` ([ADR-0065](../adr/0065-cloudflare-sources-load-in-the-local-browser.md)). 115 cloud downloads are submitted through CloudDrive2's gRPC interface ([ADR-0089](../adr/0089-cloud-offline-download.md)). Full-text search over videos uses SQLite FTS5 trigram, falling back to LIKE for short queries.
12. **Interface text**: Text meant for people lives only in the language resources under `resources/locales/`. The frontend reads it with `t()`; the backend writes only codes and parameters, rendered by `src/peach/interface_text.py` ([Interface text and translation](I18N.md)).

## Explicitly out of scope

- Microservices, a message bus, PostgreSQL
- Rewriting the whole frontend in one go; the frontend boundary follows [ADR-0031](../adr/0031-frontend-react-boardui-tailwind.md)
- Extracting OAuth credentials from existing ChatGPT, Codex, or Claude sessions. For the ChatGPT subscription authorization that Peach initiates itself, see [ADR-0180](../adr/0180-ai-library-tasks-and-official-connections.md).
- Treating Stash's private folders or GPL builds as stable packaging dependencies of Peach

For the data defects and license boundary inherited from Stash, see [Stash legacy](STASH.md). For which capabilities must be reused and which are built in-house, and which current implementations replace old ones, see the [Dependency policy](DEPENDENCY_POLICY.md).

## Runtime data directory

Peach keeps its runtime data in the Peach data directory (`peach-data`), separate from the code. When you run from source, it defaults to `peach-data/` next to the project folder; the installed version defaults to `Peach/peach-data` under your user folder. `peach init --data-root` can choose another location, and the `PEACH_DATA_ROOT` environment variable overrides it. The settings file is `config.toml` in the data directory. For the lookup order, moving the data directory, and each setting, see [Configuration reference](../deploy/CONFIGURATION.md).

The directory layers are listed below. The settings file can move any of them outside the data directory:

- `database/`: The SQLite database; the state copied between devices is recorded in `ledger.db.sync.json` in the same folder
- `generated/`: Snapshots, posters, avatars, and label logos; `follow-assets/` and `link-marks/` are rebuildable caches of follow avatars, source icons, and round external-link marks
- `sources/`: Raw input such as browser data, follow feeds, inventories, and exports; not changed after being written
- `state/`: Task checkpoints, local runtime state, and locks
- `secrets/`: Credentials kept only on this computer
- `logs/`: Current runtime logs
- `review/`: Review artifacts
- `tools/`: Locally managed runtimes such as FFmpeg; binaries and licenses aren't committed to Git
- `archive/`: Migration evidence and backups

The kinds of data aren't synced as a whole: the database is copied only through Peach's own replication; credentials, logs, locks, and tools belong only to this computer; and rebuildable caches don't need copying. For why they're separated, see [ADR-0017](../adr/0017-dual-host-local-runtime-and-sync-boundaries.md).
