<!-- translated-from: docs/zh-CN/adr/0015-agent-context-layering.md sha256:216bb8dfa588 -->

# ADR-0015: Agent context layering and retirement

**English** · [简体中文](../zh-CN/adr/0015-agent-context-layering.md)

- Status: Accepted
- Date: 2026-08-17
- Revised by: [ADR-0111](0111-private-context-and-seed-exports-stay-outside-git.md) (record layering: public project conventions and private runtime context are stored separately)
- Revision history: 2026-10-18, public project conventions and private runtime context are stored separately.

## Context

The project entry point consumes context continuously, and duplicated rules and one-off task records dilute the boundaries that really matter. Line counts also don't reflect actual size: long paragraphs can exceed the byte budget while the line count is within limits.

Project usage, stable contracts, and the basis for reuse need to be distributed with the code; personal handoffs, library inventories, deployment coordinates, and session records are the user's data. The two need different storage locations and different checks.

## Decision

### Four layers of ownership

| Layer | Location | Content |
| --- | --- | --- |
| L0 global configuration | The agent's user-level entry point and skills | Language, execution, and operating conventions that hold across projects |
| L1 project entry point | `AGENTS.md`, imported by `CLAUDE.md` | Safety boundaries, terminology, and the skill index that must hold for every task |
| L2 project documentation | `README.md`, `docs/**` | General usage, contracts, architecture decisions, and redacted reference evidence |
| L3 project skills | `.claude/skills/<name>/SKILL.md` | Executable procedures for specific kinds of tasks |

Local handoffs, runtime state, personal to-dos, session retrospectives, and library inventories are stored in `<Peach data directory>/state/project-context/`, `review/`, or `archive/`, and don't go into the code repository. Public requirements are maintained through the project roadmap.

### Deciding the layer

1. If not following it would directly damage real data, break production, or produce false conclusions, and any kind of task might trigger it: it goes into the project entry point, which states the boundary and points to the enforcing gate.
2. Steps that only one kind of task needs: go into the corresponding skill.
3. General product facts, interface contracts, the basis for reuse, and architectural reasons: go into the corresponding document or ADR.
4. Conventions unrelated to the repository: go into the user-level entry point or skills.
5. Things that only hold for this conversation, a particular deployment, or a personal library: stay outside the repository.

Each fact is maintained in only one place. Skills point to general documents and don't copy implementation constants, measured numbers, or run lists. The README explains how to use the project; the project entry point explains the boundaries that must hold before making changes.

### Budget

Budgets, ceilings, and the reasons for changes are maintained in one place, `scripts/check_context_budget.py`; other documents don't restate the values. Entry points are checked for line count, byte count, and line length; skills are checked for line count, UTF-8 byte count, line length, description, frontmatter, and review date. Specifications and algorithm references are read per task; moving them into documents doesn't mean they must be read in full every time.

Budgets can be tightened. Raising one must leave a date and a reason explaining why the content can't be moved down according to responsibility, and must not exceed the ceiling. When something doesn't fit, first retire duplicated content, move procedures down, or move out private records.

### Skills and gates

- `name` matches the directory name; the description only states the triggering scenarios and boundaries and isn't stuffed with procedure.
- The body includes `最后复核：YYYY-MM-DD` and the source of evidence. Versions, sizes, and counts point to the implementation or the evidence text whenever possible.
- The skill index in `AGENTS.md` corresponds one-to-one with the actual directories; Codex reads skills proactively according to the index.
- Constraints that must hold every time are enforced by scripts, tests, or hooks; skills explain how to do things and can't replace gates on their own.
- A rule must be traceable to a failure or decision in the project. Upstream content only serves as evidence and can't be copied over as a hard constraint for this project.

### Retirement

When the related implementation is deleted or rewritten, a budget check fails, a rule is already covered by a gate, or a failure retrospective brings new evidence, check rule by rule whether each still has users.

Once a rule is confirmed unused, delete the whole passage; Git keeps the history. Content that an ADR now carries keeps only a pointer. Private records are first saved outside the repository, and then the public copies and references are removed; ignore rules don't replace deleting files that are already tracked.

`tests/test_context_budget.py` checks structure and budgets; `tests/test_repo_hygiene.py` checks private artifacts, machine coordinates, and document references. Static checks only prove that these constraints hold; they don't prove that agent efficiency has improved or that a real deployment has passed acceptance.

## Abandoned options

- Putting all rules and runtime facts into the project entry point: every task pays the cost of irrelevant reading, and the user's information is exposed.
- Only splitting into skills without enforcing gates: triggering and compliance can't be guaranteed by the files merely existing.
- Only adding ignore rules: private files that are already tracked would still be distributed with commits.
- Raising budgets to pass checks: doesn't solve mixed responsibilities and duplicated growth.

## Consequences

The public repository only stores reusable project knowledge, and private context is carried by the deployment's data directory. Moving and retiring files must fix references, ignore rules, and verification entry points at the same time; whether already published historical commits are handled separately is decided as an independent operation.
