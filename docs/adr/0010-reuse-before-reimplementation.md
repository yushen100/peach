<!-- translated-from: docs/zh-CN/adr/0010-reuse-before-reimplementation.md sha256:87e4b103bd04 -->

# ADR-0010: Reuse before reimplementation

**English** · [简体中文](../zh-CN/adr/0010-reuse-before-reimplementation.md)

- Status: Accepted
- Date: 2026-08-14

## Context

The project restructuring deleted old file names, but many implementations had actually moved into `scripts/` with high similarity. Searching by old file names led to the existing `scripts/scrape_codes.py` being misjudged as missing, and to preparations for restoring the old scraper from Git. During the migration there were also cases of rewriting mDNS without comparing against the verified implementation, duplicate media abstractions, and duplicate billing/disk gates.

The FANBOX follow updates in 2026-08 exposed the same kind of defect again: Peach first patched User-Agent, cookies, and error states over and over, and then the mature `curl_cffi` transport solved the site fingerprinting problem immediately. Further auditing also found that the self-written post body parser only covered paragraphs and images in articles, while PixivUtil2 already handles public data forms such as image, file, article, video, and embed. This shows that "check the current repository" is still not enough; mature external libraries and reference implementations must be part of the mandatory path before adding or rewriting anything.

## Decision

- Before adding, restoring, or rewriting an implementation, search the current tree by capability, inputs and outputs, and data side effects, check [docs/REUSE.md](../dev/DEPENDENCY_POLICY.md) and the Git history, and then look for official SDKs, mature dependencies, maintained open-source implementations, and native system capabilities.
- Each candidate must be tried in a write-free POC with the current task's real inputs, and checked for license, maintenance status, pinned version, platform/Python compatibility, dependency size, packaging, and known failures. Adoption must not be decided just from a project's home page or a similar name.
- Peach only builds its domain-specific differences itself: entity identity, behavior, cross-source binding, cost/privacy, review/provenance, and task semantics.
- Protocols, parsing, media encoding and decoding, search infrastructure, players, icons, and scheduling use mature dependencies first; the first real consumer, the pinned version, and isolated tests must land in the same batch.
- When no mature dependency can be installed directly, the data model or algorithm boundary of a mature implementation can be reused at a pinned revision; a self-built implementation is kept only when external options don't meet verified constraints, and the reasons for rejection and the evidence are written into [docs/REUSE.md](../dev/DEPENDENCY_POLICY.md#evaluated-candidates-not-adopted).
- At runtime only one formal abstraction is kept. A migration facade that isn't wired into production doesn't count as a completed capability.
- The user doesn't carry information between agents; public knowledge goes into product documentation, REUSE, and ADRs, and private run records are kept outside the repository; see ADR-0015.

## Rejected alternatives

- Restoring a whole script from Git because its old file name disappeared.
- Forcing the Codex/Claude agent runtimes and ordinary inference APIs to be treated as equivalent for the sake of a uniform surface interface.
- Piling up dependencies in advance when there is no first consumer.
- Skipping the search because an external implementation isn't a ready-made Python wheel, and continuing to trial-and-error with site patches.
- Keeping two production abstractions and relying on callers to choose between them.

## Consequences

Each capability gets one more short audit, but this avoids migration regressions, duplicated maintenance, and unnecessary protocol implementations. [docs/REUSE.md](../dev/DEPENDENCY_POLICY.md) becomes an updatable index of implementations; it doesn't replace specific ADRs and test evidence.
