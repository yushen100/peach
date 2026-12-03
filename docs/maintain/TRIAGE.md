<!-- translated-from: docs/zh-CN/maintain/TRIAGE.md sha256:f9d33085e655 -->

# Triage and labels

**English** · [简体中文](../zh-CN/maintain/TRIAGE.md)

This document is for maintainers and the agents who help with maintenance: how to reply to issues, set the sidebar fields and labels, close and reopen, link PRs, and keep credit when adopting community patches. For how contributors open issues and submit PRs, see [Contributing to Peach](../../CONTRIBUTING.md); for the full description of board fields and automatic sync, see [Project board and delivery links](PROJECT_BOARD.md).

## Basic conventions

- Reply in the reporter's language; submission templates and label descriptions are provided in Chinese and English.
- Without explicit authorization, don't modify the title, body, or comments of someone else's issue; when a summary is needed, write a separate maintainer summary.
- Classification, links, assignees, and open/close actions on existing issues follow the current task's authorization; don't change them in bulk just to tidy up conventions.
- Issues, PRs, comments, and commit messages are all public, and edited earlier versions remain in the edit history: don't list strings of codes, people, titles, or counts from the real library; describe the effect of rules by type and qualitative conclusion. One or two examples the problem itself requires can be written as is. `scripts/check_public_text.py` checks this kind of text against the local database.

## Replies, mentions, and formatting

- The first reply briefly acknowledges the problem, states the confirmed facts or the judgments still to be verified, and then gives the next step. When more information is needed, list all the necessary items at once, and don't ask users to run environment checks unrelated to the problem.
- A fix reply explains the cause, what was fixed, the link to a downloadable version, and the scope of verification. State separately that code tests passed and that the fix was retested in the original user's environment, and don't present a guess as a confirmed cause.
- Use `@mention` only when a specific person needs to provide information, retest, or take action, and say what the action is; ordinary replies don't repeat mentions, so unrelated people and teams don't get notified.
- Titles briefly describe the symptom, without stacking type, status, or version prefixes. Bodies use short paragraphs and lists where needed; logs go in code blocks, and long logs are collapsed with `<details>`. Check screenshots, logs, and diagnostic reports for private information first.
- Use explicit link text, for example "0.40.1 download" or "fix PR #123"; when linking other issues, state the relationship.

## Sidebar fields and labels

| Field | Convention |
| --- | --- |
| Type | `Bug`: abnormal behavior; `Feature`: feature suggestion; `Task`: a well-defined maintenance task. The bug and request templates set `Bug` and `Feature` respectively, and maintenance tasks created by maintainers use `Task`. |
| Labels | Add `platform:*` for platforms, `area:*` for modules, and `status:*` for handling conditions as needed. Several affected platforms or modules can be listed together; don't guess unconfirmed affected surfaces. For label definitions, see the [label list](../../.github/labels.json). |
| Assignees | Assign the person who actually claimed and handles it; leave it empty when unclaimed, and don't treat the reporter as the assignee. |
| Milestone | Link only a confirmed target version or phase; leave it empty when there's no release commitment. For a fix in a released version, also give the link in the reply. |
| Projects / Priority | Maintain these only when a project is actually used for scheduling; choose one place each to record status and priority, rather than expressing them twice with project fields and labels. |
| Relationships | Record only explicit parent-child tasks and blocking relationships; don't infer dependencies from similar titles. |
| Development | Link the PR that actually fixes the problem, not PRs that are only for reference or comparison. |

`status:*` labels:

| Label | Meaning |
| --- | --- |
| `status:needs-info` | Information needed to locate the problem is missing; the reply lists the specific gaps |
| `status:needs-verification` | The fix is in a downloadable version, waiting for verification in the target environment |
| `status:needs-template` | Not filled in according to the template and closed automatically; reopened automatically after the reporter completes the sections. Added and removed by the issue check workflow (`issue-intake.yml`) |

`status:needs-info` and `status:needs-verification` are mutually exclusive and are removed when the condition no longer applies. Unhandled, in progress, and closed don't get their own status labels. Platforms or modules without a clear impact can be left empty.

Other labels:

- `bug` and `enhancement` are reserved for PRs and issues without a Type; new issues with a Type don't get a synonymous label as well.
- `dependencies`, `javascript`, `github_actions`, `python:uv`, and `docker` are for the corresponding dependency updates; `documentation`, `accessibility`, and others are used according to the actual content.
- Label names stay stable, and colors and bilingual descriptions follow the list. When you change the list, sync it to GitHub and read it back to check; don't delete or rename existing labels in bulk.

## Setting labels when creating issues and PRs, and reading them back

- **Creating an issue**: Choose the Type and the applicable labels in the target repository. `area:web` is only for the web interface; for other problems, choose by the confirmed module and platform. Add platform labels only when the impact is confirmed.
- **Creating a PR** (including drafts): Choose existing labels in the target repository according to the actual diff. Use `bug` for bug fixes, `enhancement` for feature changes, `documentation` for documentation-only changes, and `dependencies` plus the matching ecosystem label for dependency updates; then add the confirmed `area:*` and `platform:*`. When using `gh pr create`, pass `--label` directly.
- **Reading back**: After creating it, read the sidebar fields on GitHub and confirm that the Type and labels match what you expected. When the creation entry point can set only some fields, fill in the rest right after it's created (for PRs, `gh pr edit --add-label`), then read back once more.

## Closing, reopening, and linking

- After the fix is released and there's corresponding verification evidence, reply with the version that resolves it and the verification result, then close as Completed. While the original user's environment is still waiting for confirmation, keep it open and add `status:needs-verification`; merging the PR alone isn't evidence that it's resolved.
- When the same problem still reproduces in the fixed version, reopen it and add the version and reproduction evidence; a different problem gets a new issue, with the two referencing each other.
- For duplicates, first link to the issue that continues to be tracked and state why it's a duplicate, then close as Not planned. When something is clearly out of the project's scope or not planned, explain why and close it as Not planned too; don't mark these cases as fixed.
- While waiting for information, keep the issue open; don't close it just because there's been no reply for a while. There's no automatic expiry or bulk closing process.
- Link fix PRs and commits with a standalone line `Refs #123`, or `Refs owner/repo#123` across repositories. The board uses these lines to recognize implementation links, and the integration entry point writes such lines, along with the PR number, into the merge commit.
- Don't use `Fixes #123`, `Closes #123`, or `Resolves #123`: they close the issue automatically when merged into the default branch, while this project closes issues manually based on release and verification results. Check the PR body, commit messages, and the message used when merging. When an issue is closed automatically before verification is complete, reopen it and restore the applicable labels.

For GitHub's field and template mechanisms, see [Issue types](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/managing-issue-types-in-an-organization), [Configuring issue templates](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository), and [Linking a pull request to an issue](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue).

## Board sync

For the board's fields, views, and sync scope, see [Project board and delivery links](PROJECT_BOARD.md). Timing related to the issue template check:

- The template check runs only when an issue is created or its body is edited, and reads the current body and open/closed state when it runs.
- Board changes for issues are synced together once an hour, and new entries pass the template check before being added to the board.
- When an entry already on the board is closed for a missing template, it keeps its position for 2 hours after closing; if it hasn't been completed and reopened by then, a later sync moves it to `Canceled`. Syncs triggered by PRs, main-line commits, and release events follow the same buffer.

## Adopting community patches

GitHub counts contributors only by commit authors on the default branch; `Co-Authored-By` doesn't count. When adopting, keep credit as follows:

- **Adopting a whole PR**: Merge the contributor's commits into the delivery branch as they are, and put touch-ups in separate commits. Before adopting, confirm that the identity check on their fork PR has passed.
- **Using only some commits**: Take the commits actually used with `git cherry-pick -x`, keeping the author as is, and write `Source-PR` and `Original-Commit` in the commit message. Don't use `git merge -s ours`: it makes commits that never entered the code appear merged, and Git will skip those commits if you merge them later.
- **Borrowing only the idea**: Don't record it in commits; thank the contributor in the reply.
- **A patch posted in an issue is adopted**: The commit author is the maintainer; add `Co-Authored-By: 用户名 <ID+username@users.noreply.github.com>` to the related commits and name the source issue in the body. If the person wants to be in the contributor list, ask them to open a PR.
- **Only reporting or analyzing the problem, without code**: No credit line; link with `Refs #编号` and thank them in the reply.
- Don't add AI credit on behalf of contributors. An agent credit in a commit only means an agent on the maintainer's side rewrote or added code, and appears only when it actually changed code; the credit check covers only the local committer's own commits, not adopted commits from others.
- When closing an adopted PR, note which commits were used.

For partially adopted or rewritten patches, the source, pinned commit, and license are recorded in [Adopted community patches](ADOPTED_PATCHES.md).
