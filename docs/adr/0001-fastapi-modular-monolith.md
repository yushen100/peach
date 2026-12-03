<!-- translated-from: docs/zh-CN/adr/0001-fastapi-modular-monolith.md sha256:b6626d49cdce -->

# ADR-0001: FastAPI-based modular monolith

**English** · [简体中文](../zh-CN/adr/0001-fastapi-modular-monolith.md)

- Status: Accepted
- Date: 2026-08-14

## Context

Peach already has a working legacy web service. Its data query and write functions are largely independent of the HTTP handler, but media Range, thumbnails, cookies, and error responses are still coupled to `BaseHTTPRequestHandler`. A direct rewrite would leave the existing playback flow without a fallback path.

## Decision

- The backend moves to FastAPI step by step. The frontend and backend are split by code responsibility, but deployment stays a single-process monolith.
- Phase one first provides `/healthz` and the existing `/api/*` JSON entry points; phase two has added the home page, standard media responses, thumbnails, and the preview/logo routes. After the production switchover, the query/write contract has been extracted into `src/peach/web_contract.py`, and the legacy `BaseHTTPRequestHandler` service and the dynamic loader have both been deleted.
- No microservices, PostgreSQL, React rewrite, or full account system.
- Uvicorn runs with a single worker only, until the in-process caches, write locks, and background task state move out of global variables.
- Schema upgrades must be done by an explicit migrator; importing the application and health checks must not change the real database automatically.

## Rejected alternatives

- Rewriting the home page, JSON API, media streaming, and generation tasks all at once.
- Splitting into separately deployed services for the sake of "frontend–backend separation".
- Switching the frontend framework first and restoring existing features afterwards.

## Consequences

FastAPI is now the only web entry point; the JSON contract, media Range, pages, and the two viewports stay compatible. The in-process caches and write locks still require a single worker; later, the contract can be further split into explicit repository/application objects.
