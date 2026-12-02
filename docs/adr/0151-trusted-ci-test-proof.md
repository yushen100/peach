<!-- translated-from: docs/zh-CN/adr/0151-trusted-ci-test-proof.md sha256:5e70feda759c -->

# ADR-0151: Trusted CI test proof for delivering identical content

**English** · [简体中文](../zh-CN/adr/0151-trusted-ci-test-proof.md)

- Status: Accepted
- Date: 2026-11-07
- Relations: Supplements the local official verification and worktree integration contracts, without changing release artifact promotion

## Context

Local test records are bound to the source snapshot and the actual environment, so JSON records from other platforms can't be accepted directly. When identical content has already passed the full GitHub Test, requiring the same verification to be repeated locally still adds delivery wait time. The temporary history of a CI runner also can't be obtained by dropping the Fresh parameter.

## Decision

Two sources are kept: local records and cross-platform CI proof. The Test plan job exports the content tree actually checked out, the commit, the baseline, the scope, the matrix, and the run identity. The worktree's `ready --ci-run` checks, through the official GitHub API, the run's origin, the same HEAD, success status, validity period, the digest of the proof artifact, and all selected jobs. A PR's temporary merge commit may differ, but its content tree must match the final worktree.

The baseline for diff-based verification must be an ancestor of the current content, and the plan recomputed from the worktree to be delivered must match the proof and cover the current delivery scope; full-suite proof doesn't depend on a diff baseline. Cross-root calls pass the root directory explicitly, file, weight, and import indexes don't read the set from the caller's main checkout, and index caches are separated by root. A missing platform, shard, summary, artifact, or digest is rejected. When only failed jobs are rerun, the latest result of each job in that run is checked, and the original plan stays bound to the same run and content.

Proof generation, test selection, and the execution protocol must match the target mainline. The first delivery that changes the protocol still uses full local verification; it can't use a proof protocol it modified itself to grant itself trust. The protocol set is maintained in `scripts/ci_test_evidence.py`. Revised 2026-11-16: the test selection registry was split into the plain data file `scripts/scope_registry.toml`, which isn't part of the protocol set; when only registrations are added, tests are selected by diff and delivery can use CI proof; for the comparison rules, see [Testing and dependencies](../dev/TESTING.md).

The receipt only records location and verification digests; at integration, the remote state is queried again and isn't converted into proof of the local environment. Explicitly required local desktop, special hardware, real data, and production acceptance are still obtained separately. When the API can't be reached, a cached green light can't pass; valid local records still apply.

## Verification

Covers identical content, different commits and content trees, forks, protocol changes, expiry, missing and skipped platforms, failed and cancelled jobs, job reruns, artifact digests, and rechecking receipts. Plans from the main checkout to the worktree, file thresholds, and consumer domain selection are verified with genuinely different temporary roots, not just by calling the verification function in the current directory. The first protocol delivery runs a full local regression and real PR CI, then checks that the real proof can be read.

## References

- [GitHub Actions artifacts API](https://docs.github.com/en/rest/actions/artifacts)
- [GitHub Actions jobs API](https://docs.github.com/en/rest/actions/workflow-jobs)
