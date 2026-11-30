<!-- translated-from: docs/dev/TEST_RUNNER.md sha256:3e6d7f40a2fd -->

# Test runner

This document is for people who change the test infrastructure: how the runner behind the official entry point orders stages, shards, and resumes; how test records are issued and reused; how several sessions share one machine; and how delivery and CI proof are checked. For how to run tests and what tests to write, see [Testing](TESTING.md). For the background of decisions, see the ADRs linked in the text; this document covers only mechanisms and constraints.

The main body of the runner is `scripts/test_runner.py`. Records and locks are in `scripts/test_evidence.py`, machine-wide slots in `scripts/test_slots.py`, and the CI plan and proof in `scripts/ci_plan.py` and `scripts/ci_test_evidence.py`. All of these files are in the full-run prefixes of `auto`, so changing them triggers a full run.

## Terms

For general project terms, see the [Glossary](GLOSSARY.md). The following terms are used only in the test infrastructure:

| Term | Meaning |
| --- | --- |
| Test record | JSON written by the official entry point, proving that some code passed in some environment and scope; stored in `build/agent-verification/` one level above the Git common directory, shared by all worktrees |
| Issue a test record | The parent run writes the test record after all shards pass and final verification ends. Focused debugging, `-Gate`, CI shards, and runs that handle only part of the work don't issue records |
| Fast gate | A group of second-scale checks that runs on its own before sharding |
| Container | One Python test that wraps a whole batch of external tests: browser tests and Vitest are each started by one container test |
| Complete batch | All file and container results from the same full run; a full record can only be assembled from a single batch |
| Re-verify | After inputs change or the mainline moves forward, rerun only the affected tests and keep the unaffected results |
| Slot | A machine-wide test concurrency permit, implemented with OS file locks; see [Machine-wide test slots and lock order](#machine-wide-test-slots-and-lock-order) |

## Fast gate

An official run first runs a separate shard of second-scale checks. The list is `GATE_TESTS` in `scripts/test_runner.py`: repository policy, encoding, final-state copy, context budget, the source assertion ratchet, complexity, Python lint, outbound proxy, repository hygiene, dependency manifests, reference registration, frontend preflight, user messages, module layering, developer copy, and changelog format.

Constraints:

- If any fast-gate item fails, the remaining shards don't start. The frontend build and Vitest selected for this run still run, so you get both sets of results at once; browser tests and the other tests stay incomplete.
- Before starting, the runner removes `GIT_CONFIG_COUNT`, `GIT_CONFIG_KEY_n`, and `GIT_CONFIG_VALUE_n` injected by the outer session, and prints which ones it removed.
- `-Gate` runs only the fast gate and the frontend build and unit tests in the current scope, takes the same path as focused debugging, and doesn't issue a record.

## Shards and duration weights

A local run has three stages: fast gate → selected frontend build and browser containers (so layout and interaction regressions report before ordinary shards) → ordinary Python shards. `-Jobs 1` keeps the same stage order; only the ordinary shards run serially.

- Ordinary tests are cut into four times as many shards as the concurrency, and packed longest first by measured duration into whichever shard is currently lightest; a child process that finishes first takes the next shard. The parent process hands the partition to the child processes, so parent and children use the same one.
- Each run merges the wall-clock time of each test file (including class-level setup) into `test-timings.json` in the record directory; unmeasured files use the median of measured files.
- Each run creates a `peach-test-run-<timestamp>-*` temporary directory. `TEMP`, `TMP`, `TMPDIR`, and `tempfile.tempdir` all point to it, shard child processes reuse the same directory, and it's deleted at the end. Run directories left by interruptions for more than a day are swept at the next start.
- On cancellation, only the child process trees of PIDs created in this run are cleaned up.

CI shards:

- Standalone Python shards on Windows are allocated by the successful-log durations in `scripts/ci-python-timings.json`, not counting durations already handed to the browser job; macOS rotates by file name. When the estimated total duration is equal, allocation goes by file count, and files with a measured duration of zero are also spread across non-empty shards.
- `ci_plan.py` allocates browser shards by the measured seconds in `scripts/ci-browser-timings.json`. New files get a default weight, and each file runs exactly once; the first-run file always goes to the first-run setup server.
- The CI Python job hands frontend tooling tests to `web-bundle` and browser containers to `web-e2e`; the list is in the `[ci]` section of `scripts/scope_registry.toml`. Job identity is recognized by fixed workflow and job names; unknown jobs and local runs keep the full set of tests.

Shard results:

- Each shard shows its real exit code, whether it got a complete report, and its re-verification coverage status. Failure details list the assigned files, report parsing errors, and whether the shard was reclaimed for not exiting after it finished.
- Reports must be complete and well-formed, and the exit code must match the report. A successful report doesn't replace a normal exit; if the body passes but coverage is incomplete, no success record is issued.
- If a shard still hasn't exited 15 seconds after writing its completion report, its process tree is reclaimed. Tests that are still running get no extra time limit.

## Test selection details

[Testing](TESTING.md#test-scopes-and-auto-test-selection) covers the basic rules of `auto`. This section covers the details you need when you change the test selection logic or the registry.

**Changes to the registry itself.** `scripts/scope_registry.toml` is pure data and isn't part of the execution protocol, so tests are selected by the registry diff, and it can be delivered with CI proof. `scripts/change_impact.py` compares the before and after registries as sets:

| Registry change | Test selection |
| --- | --- |
| Adding an exact `test_*.py` file name anywhere, adding tests, or adding or widening a path mapping | The old and new scopes related to these entries, plus `checks` |
| Comments only | `checks` |
| Deleting or narrowing a mapping, reordering, wildcards, new scopes, new prefixes that invalidate existing ones, any change to the `[ci]` section | Full run |

**Import graph.** A known module in `src/peach/` adds the scopes of tests that import it directly; neither the name nor an explicit mapping excludes direct consumers. A group of mutually importing modules counts as one. The runner doesn't follow the import chain all the way: deferred imports inside functions connect almost every module into one cluster, so the transitive closure would equal a full run. When the importers don't map to a scope, nothing imports the module, or an unknown module is used by `tests/support`, it falls back to a full run. Import chains inside `scripts/` add tests per file and don't cross the `peach` package.

**Delivery infrastructure.** The heavy tests for worktrees, integration, test proof, and slots are registered in the `delivery` scope, not in `tooling`. They run only when the scripts they use change, when they themselves change, or in a full run.

**Other inputs.**

- `resources/` shipped with the application selects scopes by the module that loads it and the packaging surface. `.gitlab-ci.yml` and `MANIFEST.in` select `packaging` and `tooling`. When a test file registered only in `core` or `packaging` changes, the scope it's registered in runs.
- The README's Python minimum version and bilingual entry points are checked by the install contract in `checks`; ordinary docs don't select all of `tooling`.
- Added and deleted files select the scope of the feature they belong to; execute-permission changes and symlinks on existing files trigger a full run.
- Static file inputs are recognized by the repository root and its aliases; a temporary fixture writing a file with the same name doesn't count as a repository read. Missing files don't enter the snapshot, and deletions are recognized from the before and after file sets, so staging or committing the same deletion doesn't change the content proof.

**Locale readers.** When `resources/locales/*/server.json` or `cli.json` changes, the entry point finds the test files that read the changed entries, by entry key in the test source or by fragments of the old source text at least 6 characters long, adds them, and records their results separately. When the Git diff lacks a before/after comparison, or a whole file is added or deleted, it finds readers for all entries on the readable side.

**First-run setup page.** When the first-run setup directory `frontend/src/react/pages/setup/`, the assets `resources/setup/`, or the standalone page artifacts `web/dist/peach-pages.js` and `web/dist/peach-pages.css` change, the main application's browser results are kept, while the first-run setup browser flow, related Python contracts, components, and packaging are still checked. First-run setup browser tests are concentrated in `frontend/e2e/setup.test.ts`; when you add a browser container for a new standalone page, extend this mapping at the same time. When main application artifacts, shared styles, or common components change at the same time, the main application's browser results are invalidated as usual.

## Resuming and test records

### Reuse

A record can be reused only when all three of "code, environment, scope" match. `auto` scans valid records for the same environment, and merges successful results per test file that are within 24 hours and unaffected by input differences:

- Each item keeps its original pass time; a newer failed or incomplete state prevents an older success from being restored.
- Missing, corrupted, expired, or future-dated records don't count toward coverage; a single corrupted record doesn't affect other records.
- `-Fresh` always actually runs the requested scope; an explicit `full` also actually runs by default. `-Resume` lets a full verification resume from a complete batch, and is mutually exclusive with `-Fresh`.

Resume a full run from the root of the isolated worktree:

```powershell
& .\scripts\test.ps1 -Scope full -Resume
```

```sh
./scripts/test.sh full --resume
```

### Checkpoints

- The official parent run atomically saves the pending-verification state at the start, and saves a checkpoint immediately after each shard finishes.
- A failed batch still keeps successful files and successful added tests, along with their times; a whole-file state doesn't overwrite individual results already obtained. Shared input changes and `-Fresh` apply to both a file and its added tests.
- After a process interruption, the next `auto` fills in missing files within the required scope; serial and parallel runs use the same result model. An abnormal exit can't produce a success proof for that shard.
- Browser and Vitest containers save completion results per external test file; per-test output alone can't prove that a whole file finished. A Python container test also needs its own success proof before it can be omitted together with its external files; a failed post-check in the container still requires re-testing.
- The resume plan is bound to the current input snapshot, the complete file set, and the success time of each omitted item. Resume planning reuses the scope set, test import graph, and path impact within the same input snapshot; when a checkpoint detects input changes, it re-plans.
- External file selection is generated only by the official parent run and takes effect only while the corresponding container test runs; ordinary Python tests don't inherit it, and the environment is restored on failure or exit.

### Full records

- A full proof requires all file and container checks to belong to the same complete batch. Separate partial runs can fill in the scopes needed, but can't be assembled into `full`. An interrupted or failed run that comes from a complete batch can restore the full proof after filling in the missing items.
- Each write retires records, lock-holder notes, and leftover temporary files written more than 24 hours ago; lock files and non-record files are left alone.
- The verification job of the GitGud pipeline uses the official resume entry point and saves record JSON through the GitLab cache. The cache is isolated by job, branch, and protection status, and lock files don't go into the cache. After the cache is restored, code, dependencies, environment, pass time, and complete batch are still checked item by item; the mere existence of a cache can't produce a pass.

### Input changes during a run

If files change during a run, whether or not the batch fully passed, unaffected successful results and their original times are kept according to the diff, the run exits with `4`, and a following `auto` fills in the missing items:

- A logic change in a standalone Python test file invalidates that file, the tests that import it directly or indirectly, and the fast gate.
- A change to a browser test file invalidates that file and the corresponding container check.
- Changes to shared infrastructure, unknown scope, execution mode, or environment are re-verified across the full affected scope.
- When locale resources changed and the record lacks verifiable source text, that record's test results are discarded; when neither file content nor mode changed, old records are reused as usual.

Source updates for the Windows tray call the official entry point for a full run. On `4`, it runs at most three rounds, and continues packaging only after getting a valid record; it stops immediately on test failures.

### Flaky reruns

After a failure, the entry point takes the failed Python tests, browser files, and Vitest files from the per-test results, and when there are no more than 6 files, reruns each one once on its own through the focused entry point:

- If an isolated rerun passes, the record is still issued as passing, and the name is written to the record's `flaky` field and printed, as well as written to the [test result history](#test-result-history). On GitHub Actions, it's also marked as a warning and written to the job summary.
- If an isolated rerun still fails, the failures exceed the limit, or a browser container never starts at all, it's treated as a real failure.
- Isolated reruns of failed files run within the slots this run holds; by then, all of this run's shards have finished.
- Standalone CI Python shards are handled the same way; browser shards go through the focused entry point, enabled by `-RerunFailures`.

### Stage durations

The record's `phases` stores the durations of the input snapshot, history record reading, resume planning, test execution, and final verification; test execution additionally lists the fast gate, ordinary tests, and each frontend container. Parent and child stages contain each other, so don't add them up. `elapsed` starts before the input snapshot is taken, and excludes the entry point's dependency installation, tool preflight, and waiting for the full-run lock.

## Environment identity of records

The environment item is computed into a digest by `environment()` in `scripts/test_evidence.py`; its components are in `scripts/test_environment_identity.py`:

| Part of the identity | Not part of the identity |
| --- | --- |
| Python version, implementation, and runtime file content | Worktree path, CI run number, and working directory |
| Normalized installed package names and versions | Differences in the frontend install lock that are only ordering or indentation |
| Platform | The uv version (probed only, not part of the fingerprint) |
| `PEACH_*`, `CI*`, `GITHUB_*`, and `PYTHON*` environment variables that affect behavior | Variables the entry point forces, such as `PEACH_REPORTING_TEST_MODE` and this run's temporary directory |
| Normalized JSON of the frontend install lock | Slot variables `PEACH_TEST_SLOTS` and `PEACH_TEST_SLOTS_HELD` |
| Actual Chrome file content | CI run metadata: retry count, start time, network name, distributed tracing context, and so on (list in `RUN_METADATA`) |
| Self-reported versions of node, npm, git, ffmpeg, ffprobe, and openssl | Credential values: job tokens and container registry and dependency proxy passwords record only whether they exist; `CI_REPOSITORY_URL` keeps only the scheme, host, path, user name, and whether it carries authentication |
| CI workflow and job role, browser install state and content | — |

Two design constraints:

- **Tools are identified by self-reported version, not by path or file bytes.** The same Git resolves to different executables in PowerShell and Git Bash, with the same version and behavior. Identifying by path would bind records to the shell, and after switching shells `integrate` couldn't find the record.
- **uv isn't part of the fingerprint.** It only builds the environment, and the interpreter and packages it installs are already recorded one by one in the digest. If its version counted, every record would be invalidated on the day uv auto-updates.

For the meaning of GitLab variables, see [GitLab predefined variables](https://docs.gitlab.com/ci/variables/predefined_variables/).

### Integration when changing the record format

When you change the environment identity, content signature, or record structure, the old algorithm in the main checkout can't compute the new keys or read the new records, so it can't verify a branch that carries the new format. For this one integration, use the branch's own scripts and criteria, pointing the repository at the main checkout:

1. Pass `ready` in the worktree first.
2. From the main checkout, run `integrate` with the accepted `scripts/agent_worktree.py` in that worktree. `--repo` is a top-level argument and must come before the subcommand; putting it after is rejected:

```powershell
& .\.venv\Scripts\python.exe -X utf8 <worktree>\scripts\agent_worktree.py `
  --repo <main checkout> integrate --branch <branch>
```

This approach still checks the test record, target branch, and integration lock, and doesn't rerun tests that already have a valid record. Don't rewrite records by hand or skip checks. After integration, the main checkout uses the same version of the entry point.

## Machine-wide test slots and lock order

### Full-run lock and integration lock

- Local full verification and code integration share `full-suite.lock` in the record directory, held from taking the code and environment snapshot until the record is written. The integration transaction itself is serialized by `integration.lock`.
- Integration that changes only the two READMEs or Markdown under `docs/` takes only `integration.lock`. It still checks the worktree, verification record, and conflicts, but doesn't wait for unrelated full test runs; Markdown explicitly mapped to runtime acceptance is excluded. Code integration waits for the full-run lock first, then takes the integration lock, so a waiting code task doesn't block docs delivery.
- When a lock is busy, waiters queue in arrival order: a waiter places a ticket starting with a nanosecond timestamp in `<lock name>.queue/` next to the lock, tries to take the lock only when no live ticket is ahead of it, and withdraws the ticket once it has the lock. The prompt prints the holder and the number of waiters ahead. After a ticket owner's process exits, later arrivals clear its ticket.
- The test entry point queues indefinitely by default, with no limit; `integrate` waits at most 30 minutes, then withdraws its ticket and exits without merging.
- The holder information next to the lock uses a separate file lock to protect reads, writes, and cleanup. The holder deletes the record only after the lock-waiting thread closes the record file, to avoid Windows file sharing conflicts.

### Machine-wide slots

When several sessions on one machine run full and browser tests at the same time, the whole machine gets saturated and time-limited tests report false failures. So the test entry point queues by machine-wide slots ([ADR-0172](../../adr/0172-machine-wide-test-slots.md)), with no separate CPU, memory, or process-count limits.

There are 2 slots by default. You can change this with the environment variable `PEACH_TEST_SLOTS`, and all sessions should use the same value. Slots are `slot-<n>.lock` files under `%LOCALAPPDATA%\peach-test-locks\slots\` on Windows and `~/.local/state/peach-test-locks/slots/` on macOS/Linux, shared by all checkouts and worktrees on the machine.

| Run | Slots taken |
| --- | --- |
| Estimated serial duration of the pending files reaches 60% of a full run, including a fresh `full` | All, taken one by one in order starting from slot 1 |
| Other `auto`, explicit scopes, and resumes | 1 |
| `-Focus` that includes `frontend/e2e/` files, or more than 10 test files | 1 |
| Other `-Focus`: at most 10 Python or Vitest test files | None |
| Reusing a valid record, CI jobs, and shards and isolated reruns dispatched by a run that holds slots | No extra slots |

Rules:

- The estimated duration adds up each file's locally measured seconds in `test-timings.json`; unmeasured files use the median, and browser smoke tests are no lower than their prior value. Looking only at the `full` label isn't enough: when `auto` selects several scopes, the files it runs come close to a full run.
- Waiters place queue tickets in `slots.lock.queue/` and take slots in arrival order. A full run at the front of the queue that has taken only some slots keeps its ticket, so later runs can't jump ahead of it. While waiting, it prints each slot's scope, PID, worktree path, start time, and elapsed time once a minute.
- The queue has no time limit; only an explicit limit such as `scripts/machine_lock.py --wait` times out, exiting with `2` without running the command.
- Slots are OS file locks, released when the holding process exits or is killed; holder records whose PID has exited or been reused by another process aren't reported.
- A run that holds slots writes its PID to `PEACH_TEST_SLOTS_HELD`, so child runs it dispatches run directly without queuing. Slot variables aren't part of the environment identity, so sessions with different slot settings still accept each other's records.
- Queuing is normal; don't change `PEACH_TEST_SLOTS` to jump the queue. Wrap heavy commands that don't go through the test entry point in `scripts/machine_lock.py -- command`, which takes all slots, the same as a full run.

### Lock order

The lock order is fixed: full-run lock → same-state verification lock → machine-wide slots.

- A full run takes `full-suite.lock` first, then queues for slots.
- When `integrate` re-verifies, it reuses the full-run lock held by the integration process, and the re-verification run takes 1 more slot.
- A run that holds slots doesn't wait for other locks, so the two can't deadlock.
- A run queues for slots only when it actually needs to run tests; reusing a record doesn't wait. Focused debugging without a slot queues for 1 before rerunning failures.

## Delivery preflight and PR binding

Delivery order: after content, tests, and build are done and any applicable preview is confirmed, commit; run `preflight` and the pre-push self-check `-Gate`, then push and wait for Test on the PR. While inputs are frozen, don't add unrelated polish; the original entry point re-verifies new failures according to their actual impact, and two full regressions don't run at the same time.

### preflight

After the final delivery commit, run the metadata preflight from the root of the isolated worktree before starting time-consuming verification or pushing.

Windows (PowerShell 7):

```powershell
& .\.venv\Scripts\python.exe -X utf8 .\scripts\agent_worktree.py preflight
```

macOS/Linux (zsh):

```zsh
./.venv/bin/python -X utf8 scripts/agent_worktree.py preflight
```

`preflight` checks that the worktree is clean and checks commit subjects and sign-offs; being behind the target branch is only reported in the receipt's `behind`. It doesn't install dependencies, compute the environment identity, read or issue test proof, or contact the remote PR. Exit code `0` only means the metadata passed; `tests` and `pull_request` in the receipt are still `not_checked`. `ready` and `integrate` use the same metadata criteria, and also check the official test record for the current content.

`ready` also uses `scripts/check_public_text.py`, with the same criteria as `integrate`, to check the commit messages and the body of an open PR. The receipt's `pull_request` states whether the body was found; if the PR isn't open yet, only the commit messages are checked.

### PR binding in integrate

Before merging, `integrate` gets the PR through the worktree's GitHub CLI repository context:

- The PR must be open, its `headRefOid` must equal the worker's current commit, and its `baseRefName` must equal the integration target branch. The success receipt keeps the PR link and these two identities. If the PR isn't obtained, a field is invalid, or an identity doesn't match, integration stops without changing the mainline.
- If the most recent Test on the PR head has failed, integration stops; if it's still running, cancelled, missing, or unavailable from GitHub, it doesn't block. For flaky failures, rerun only the failed jobs.
- This check doesn't replace PR review, CI for the corresponding commit, or preview confirmation.

### Re-verification when the mainline moves forward

If the target branch moves forward while a code integration is queued, after `integrate` gets both locks it:

1. Rebases the branch onto the target in the worktree. When both sides changed the same source file, it doesn't rebase automatically; it rejects and asks for review. On a rebase conflict, it backs out.
2. Rebuilds `web/dist` changed on both sides from the merged source and adds a commit (sign-off taken from the branch head, log in `build/integrate-rebuild.log`); `CHANGELOG.md`, merged as a union, keeps lines from both sides.
3. Re-verifies with `auto` following the steps of the unified entry point. The integration process dispatches the worktree interpreter directly for re-verification, with `--full-lock-held` to reuse the full-run lock held by the integration process; the runner checks that the lock holder is in its own ancestor chain. If re-verification fails, it doesn't push or merge; the log is in the worktree's `build/integrate-verify.log`.
4. Pushes the worker branch with `--force-with-lease`, waits for the PR head to catch up with the new commit, and then merges; the receipt's `refreshed` records the commits before and after the rebase.

Locks are held throughout re-verification. Integrations queued behind wait with the 30-minute limit, and the test entry point keeps queuing. Docs integration doesn't hold the full-run lock, but still requires re-verification after rebasing in the worktree when the target moves forward.

## Trusted CI test proof

When the same content has already passed a complete GitHub Test, delivery can use that run as proof instead of rerunning locally ([ADR-0151](../../adr/0151-trusted-ci-test-proof.md), [ADR-0178](../../adr/0178-one-verification-per-content.md)).

**How the proof is produced.** The `plan` job of Test exports the content tree, the actually checked-out commit, the baseline, the scope, the complete matrix, and the run attempt, and uploads them as the `test-proof-<attempt number>` artifact.

**What `ready --ci-run <run number>` checks.**

- Through the official GitHub API, it checks: same repository, same HEAD, a successful Test, matching content tree, complete plan, and success on all required platforms and shards; the downloaded proof ZIP must match the SHA-256 recorded by the server.
- Missing, failed, cancelled, expired, fork-originated, or mismatched content is rejected.
- If only failed jobs were rerun, it uses the latest result of each job in that run and checks the same content against the original plan; old failures aren't hidden by combining several attempts.
- When the main checkout verifies a worktree, file selection, the import index, browser tests, and weights all explicitly read the root directory being delivered, and the index cache is keyed by root. The full-run plan doesn't depend on an existing diff baseline.

**The receipt isn't a local record.** The receipt stores only run location information and a verification summary; `ready` and `integrate` query the remote state again every time, and never write CI proof as a pass record for the local environment. When a valid local record exists, the local path still works. CI proof doesn't replace explicitly required local desktop, special hardware, real data, or production verification.

**The protocol must match.** The proof protocol and execution entry point must have the same logic as the current target mainline. A logic change first passes complete local verification before it becomes the mainline's trusted protocol. Python comment-only changes are judged by content fingerprint. The set of protocol files is maintained by `scripts/ci_test_evidence.py`. CI keeps `-Fresh`, so each runner still runs its own required jobs; local reuse doesn't depend on copying the runner's temporary directory.

**Mainline merge commits reuse the PR proof.** Integration rebases first and then merges with `--no-ff`, so the merge commit's content tree is the PR head's tree. The `plan` of the mainline Test checks that PR run with the same criteria as `ready --ci-run`, and additionally requires that its plan is no narrower than the mainline's current one. When it passes, all test jobs are skipped, the summary states which run was reused, and the run's conclusion serves as the verified baseline for later runs as usual.

- Direct commits, release commits, merge commits whose content differs from the PR head, and PRs that change the proof or execution protocol run as usual.
- A mainline run that reused proof has no test jobs of its own and can't be used as `--ci-run` proof again.

## Test result history

Every run of the official entry point and of focused debugging appends per-test results to the test result history. It's used to measure how often each test catches regressions, and to tell apart flakiness, outdated expectations, and environment failures. The implementation is `scripts/test_history.py`.

The files are `build/test-history/YYYY-MM.jsonl` one level above the Git common directory: locally under the main checkout's `build/`, next to the test records and shared by all worktrees; on CI in the job directory's `build/test-history/`, uploaded by the pipeline as an artifact. JSON Lines files are split by month and append-only; when several processes write at the same time, the `.lock` next to them serializes writes.

Each run first writes a run header line:

| Field | Meaning |
| --- | --- |
| `type` | Always `run` |
| `run` | ID of this run, used to link per-test results |
| `time` | Write time |
| `scope` | Requested and actual scope, such as `auto:catalog web`, `full:full`, `focus:<selector>`; standalone CI shards carry `shard i/n` |
| `platform`, `python` | Platform and interpreter version |
| `head`, `branch`, `worktree` | Commit, branch (from the CI branch variable when the head is detached), and worktree path |
| `ci` | True when any of `CI`, `GITLAB_CI`, or `GITHUB_ACTIONS` is non-empty |
| `files`, `count` | Module names of the test files this run ran, and the total number of tests |

Then it writes one line per test with `type` set to `test`:

| Field | Meaning |
| --- | --- |
| `run` | The run it belongs to |
| `id` | `module.Class.method` for Python, `vitest:file > group > title` for Vitest, `e2e:file > group > title` for browser tests |
| `outcome` | `pass`, `fail`, `error`, `skip` |
| `seconds` | Duration |
| `message` | Failures and errors only: the last exception line, with values such as `token=` and `password=` masked, truncated to 200 characters |

Flaky results get an additional line with `type` set to `flaky`: `time`, `head`, `branch`, `worktree`, `ci`, and the `selectors` that passed an isolated rerun.

Constraints:

- To limit size, only non-passing tests and passing tests that took at least 5 seconds are written per test. To work out how many times a test ran, use the run header's `files`: every test in a file that was present and wasn't recorded as `skip` ran. Per-file durations are in `test-timings.json`.
- A failure to write history prints only a one-line warning and doesn't change the test verdict.
- History isn't passed through environment variables and isn't in the snapshotted worktree, so the environment identity and validity of test records aren't affected.
- Tests that call the runner in a test case don't write real history, and don't take the Vitest and browser results being collected by the outer run.
