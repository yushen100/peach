<!-- translated-from: docs/zh-CN/adr/0128-test-selection-contracts-and-verified-mainline.md sha256:d0a9eac59bef -->

# ADR-0128: Select regression tests by direct consumers and the verified mainline

**English** · [简体中文](../zh-CN/adr/0128-test-selection-contracts-and-verified-mainline.md)

- Status: Accepted
- Date: 2026-10-27
- Revised by: [ADR-0172](0172-machine-wide-test-slots.md) (point 4, "the official entry point doesn't take a machine-level resource lock": the official test entry point queues by machine-wide slots)
- Relations: Applies the verified baseline of ADR-0119 to GitHub Test; doesn't change the release artifact acceptance and promotion of ADR-0127

## Context

A README change always selected the whole tooling domain, and renaming a bilingual file also required changing the scheduler and triggered the full suite. After a runtime module got its functional domain by name, its direct test consumers were no longer added, so a change to HTTP logic didn't select the existing download traffic statistics regression tests. An uncommitted deletion state also dropped out of the snapshot after committing, so a verified result with identical content couldn't be delivered directly.

## Decision

1. The Python minimum version and the bilingual entries in the README are checked by the install contract in checks. Documentation changes don't select the whole tooling domain; tool implementations and workflows are still tested by their real impact.
2. The functional domain of a known runtime module is unioned with the domains of the tests that import it directly; unknown scope, dependencies, migrations, shared verification infrastructure, and execution mode changes keep the full suite. All indirect source imports aren't traversed without bound.
3. Static path dependencies of test files are based on the repository root and known aliases, and writes with the same name in a temporary repository aren't treated as real inputs. Missing files don't enter the current content snapshot, and deletions are still identified by the difference between the before and after file sets.
4. The official entry point doesn't take a machine-level resource lock. It keeps mutual exclusion between repository full-suite proof and Git integration, single-round sharding, and the container stage, protecting code consistency and other tasks. Starting 2026-11-16, it queues by machine-wide slots instead; see [ADR-0172](0172-machine-wide-test-slots.md).
5. GitHub pushes take the baseline from the most recent successful mainline Test that is an ancestor of the current commit, and pass the same baseline to all test selection jobs. Ranges not yet verified after a failure stay in the diff; failed evidence gathering, no usable baseline, unknown impact, and manual verification all run the full suite. PRs keep selecting tests relative to their baseline; release rehearsal and artifact acceptance aren't reduced.

## Consequences

Ordinary documentation commits still check the documentation contract, repository conventions, and links, without running unrelated media and browser regression tests. Shared modules may select more business domains, which is the necessary cost of covering real consumers. Direct import analysis doesn't replace explicit registration of dynamic calls; when dynamic consumers are added later, their test selection must be checked in the corresponding regression tests.

The test framework changes that implement this ADR must still be verified with the full suite; README content maintenance follows the current maintenance documentation. Published commits keep their history, and the remote isn't rewritten to add formatting or source links.
