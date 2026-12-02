<!-- translated-from: docs/zh-CN/adr/0111-private-context-and-seed-exports-stay-outside-git.md sha256:b65be70cb781 -->

# ADR-0111: Private context and ledger exports are kept outside the repository

**English** · [简体中文](../zh-CN/adr/0111-private-context-and-seed-exports-stay-outside-git.md)

- Status: Accepted
- Date: 2026-10-18
- Revises: [ADR-0015](0015-agent-context-layering.md) (record layering: public project conventions and private runtime context are stored separately)
- Revises: [ADR-0073](0073-entity-facts-ship-as-a-seed-pack.md) (seed distribution location)
- Revises: [ADR-0075](0075-seed-pack-refreshes-its-own-rows-and-lands-after-scans.md) (seed distribution location)
- Revises: [ADR-0106](0106-seed-correction-history-and-explicit-withdrawals.md) (seed distribution location)
- Revised by: [ADR-0117](0117-public-entity-seed-distribution.md) (distribution location of the entity fact seed; the boundaries for private context, the ledger, and media still apply)

## Decision

The public repository keeps general product descriptions, how to run it, contracts, source evidence, reuse knowledge, and architecture trade-offs. Personal handoffs, to-dos, runtime state, one-off audits, development environment coordinates, collection statistics, and real media fingerprints are kept in the private context in the data root. Public documents don't reference the specific file names of private records.

A combination of entities exported from the ledger may reflect a personal collection even when it only contains public fields. The entity seed is stored by default at `<Peach data directory>/state/seed/entities.json` and isn't distributed with the code or release packages. Export, validation, explicit import, and the existing follow-up logic keep using the same format; when the private seed pack is missing, no import task is dispatched.

Git ignore rules and the repository hygiene check refuse private records, databases, runtime outputs, and personal entity seeds. Tests use temporary ledgers and synthetic samples. Existing records are first backed up outside the repository and then removed from the current code tree; the real ledger isn't rewritten and media isn't deleted.

## Boundaries

Deleting files from the current tree doesn't erase historical commits. History cleanup involves rewriting commit identifiers and remote references and should be scoped separately; regular commits and pushes don't take on history cleanup.
