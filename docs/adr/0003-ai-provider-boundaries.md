<!-- translated-from: docs/zh-CN/adr/0003-ai-provider-boundaries.md sha256:29fae3189c78 -->

# ADR-0003: Pluggable AI providers and credential boundaries

**English** · [简体中文](../zh-CN/adr/0003-ai-provider-boundaries.md)

- Status: Accepted
- Date: 2026-08-14
- Notes: Interface boundaries; implementation is phased
- Revised by: [ADR-0180](0180-ai-library-tasks-and-official-connections.md) (the phase-one rule "no real model requests are sent" no longer applies: library AI tasks send real inference requests through API key, ChatGPT subscription, and custom provider connections)

## Context

Codex and Claude Code are agent runtimes with threads, tools, and permissions; OpenCode Go provides an inference HTTP API. Disguising them as fully equivalent `LLMProvider`s would hide differences in protocol, authentication, cancellation, and terms.

## Decision

- Split into `InferenceProvider` (models/complete/stream/health) and `AgentProvider` (start/resume/stream/cancel/status).
- OpenCode Go direct HTTP is the first Inference Provider candidate.
- Codex is integrated through a local stdio adapter over its official SDK/app-server, and Codex manages its own ChatGPT sign-in; the sign-in token must not be extracted for use as a general OpenAI API credential.
- For official releases, Claude uses an API key or cloud provider by default. A subscription adapter that calls the `claude` the user has already signed in to on the local computer is only marked personal-local experimental; Peach does not implement Claude.ai sign-in and does not read or store OAuth credentials.
- Phase one only commits the interfaces, configuration, and a side-effect-free health boundary, and sends no real model requests.
- The phase-one registry and the authenticated `/api/providers` health check are implemented; they only check whether commands are available on the local computer and return public capabilities, without going online, reading credentials, or returning executable paths.
- The first real adapter for OpenCode Go only implements public model discovery: when `/api/providers/opencode-go/models` is requested explicitly, it reads the official `/zen/go/v1/models`, caches the result for 5 minutes, and returns only normalized fields. It doesn't call inference endpoints or read the OpenCode CLI's credential files.
- AI can only generate candidates, explanations, and fill-ins; writing source-of-truth fields in the ledger must go through provenance/confidence/review.

## Credentials

`ledger.db` only stores `secret_ref` and non-sensitive configuration. API keys will later use Windows Credential Manager/DPAPI CurrentUser; Codex/Claude OAuth is stored by each one's own CLI/SDK. Logs must be redacted, and subprocesses use argv arrays, `shell=False`, and a minimal environment.

## Rejected alternatives

- Scraping browser cookies or copying OAuth tokens.
- Treating Codex/Claude CLI stdout as a stable general inference API.
- Adding a separate AI gateway or microservice in phase one.

## Protocol basis

- OpenCode Go endpoints and model list: <https://opencode.ai/docs/go/>
- Provider/API key configuration boundaries: <https://opencode.ai/docs/providers>
