<!-- translated-from: docs/zh-CN/adr/0178-one-verification-per-content.md sha256:fe23d6a849ad -->

# ADR-0178: Verify the same content only once

**English** · [简体中文](../zh-CN/adr/0178-one-verification-per-content.md)

- Status: Accepted
- Date: 2026-11-26
- Relations: Extends the trusted CI proof of [ADR-0151](0151-trusted-ci-test-proof.md); the machine-wide slots of [ADR-0172](0172-machine-wide-test-slots.md) and the committed build output of [ADR-0022](0022-frontend-vite-preact-strangler.md) don't change

## Context

600 Test runs from 2026-11-14 to 11-25, 1,440 local test runs, and the agent session records from the same period show that rework came mainly from three places:

- **The same content was verified two or three times.** Integration rebases first and then merges with `--no-ff`, so the merge commit's content tree is the PR head's tree. In 80 of 124 mainline Test runs, the same content tree had already passed on the PR at merge time, duplicating about 10,650 runner minutes; before that, the session had often also run a round of local `auto`.
- **Cheap checks blocked too late.** Second-scale checks such as the complexity ratchet, frontend lint, and output mismatches turned about 50 CI jobs red; checks such as the copy baseline and module layering ran after the ordinary tests and reported errors only after 20 minutes. Only 58% of branches went green on the PR's first round.
- **The process itself created reruns.** After `ready` refused a branch for being behind the mainline, the session rebased outside the lock and verified again, and was often pushed out by tasks that arrived later but merged first; changelog entries had to carry the PR number, which meant pushing once more after opening the PR and interrupting the CI already running; and two branches that changed the frontend were bound to conflict on `web/dist`.

## Decision

1. **The official proof for ordinary changes is the PR Test by default.** Locally, only targeted cases and the pre-push self-check run (`-Gate`: the fast gates in the current scope plus the frontend build and unit tests), and delivery after pushing uses `ready --ci-run`. Logic changes to the proof or execution protocol, acceptance that needs the local desktop or real data, and working without a network still use local `auto` or `full`.
2. **Mainline merge commits reuse the PR proof for the same content.** The planning job checks by the same criteria as `ready --ci-run`: a successful run in the same repository, the content tree in the proof, an unchanged protocol, a complete plan and jobs, and scope coverage. When it passes, this round keeps only the planning and summary jobs, and the run's conclusion serves as the verified baseline afterward as usual. Direct commits, release commits, and merge commits whose content differs from the PR head run as usual.
3. **Being behind the mainline is handled by the integration entry point.** `preflight` and `ready` only report how many commits behind the branch is; `integrate` takes the lock, rebases, re-verifies, and pushes. Frontend output changed on both sides is rebuilt from the merged source after the rebase and added as an extra commit; a changelog merged by union doesn't count as an overlap that needs review. Source overlaps are still refused.
4. **A PR that's already red isn't merged.** `integrate` refuses when the most recent Test on the PR head has failed; it doesn't block when the run is still in progress, was canceled, doesn't exist, or can't be fetched.
5. **Changelog entries can omit the number at first.** Entries in the unreleased section write the issue when there is one; when there isn't, nothing is written, and at release time the PR number is filled in from the mainline merge commit that introduced the entry. `CHANGELOG.md` is merged by union, and duplicate group headings are combined into one group at release time.
6. **Local state isn't part of the delivery gates.** Unregistered leftover worktree folders are reported by `create` and reclaimed by `prune`; `GIT_CONFIG_*` injected by the outer session is removed before the runner starts; and when a new worktree lacks frontend dependencies, the entry point installs them from the lock file.

## Rationale

- The same content tree gives the same verification conclusion. Reusing the proof doesn't reduce coverage: the checks are the same as `ready --ci-run`, and the proof isn't reused when protocol files have changed.
- Local records only cover one platform. On 11-15, after a macOS-only failure was merged into the mainline, the PRs of 8 or more branches failed along with it; the PR Test covers both Windows and macOS.
- A rebase inside the lock that passes re-verification is guaranteed to merge; a rebase outside the lock has no such guarantee. On the Claude side, this kind of refusal happened 71 times, adding up to about 22 hours from refusal to success.
- Build output is a function of the source, so merging two build results line by line is meaningless; only rebuilding once gives the merged result, and the output freshness check in re-verification keeps guarding it.
- A PR number only exists once the PR is opened. Of 92 "cancel and push again" cases, 27 changed only the changelog, with a median interval of 6 minutes.
- Leftover folders and injected Git configuration describe this machine, not the change being verified; on the Codex side, 16 of 37 official failures were caused only by them.

## Consequences

- Branches behind the mainline are re-verified while `integrate` holds the lock, so integrations queued behind them wait longer; the 30-minute wait cap doesn't change, and after a timeout, start again.
- A mainline run that reuses a proof has no test jobs of its own and can't serve as the `--ci-run` proof for other commits; release commits are direct commits and run the full suite as usual.
- Entries in the unreleased section may have no number before release; when the number can't be filled in, the release refuses and hands it to a person to write.
- Like targeted debugging, `-Gate` doesn't issue a test record and can't serve as proof for `ready`.
