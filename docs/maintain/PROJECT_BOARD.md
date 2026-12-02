<!-- translated-from: docs/zh-CN/maintain/PROJECT_BOARD.md sha256:ad8657e168b5 -->

# Project board and delivery links

**English** · [简体中文](../zh-CN/maintain/PROJECT_BOARD.md)

This document is for maintainers. It covers what the fields on the public board mean, what triggers automatic sync and which rules it follows, and the credentials sync uses. For replies, labels, and closing conventions when handling issues and PRs, see [Maintainer triage](TRIAGE.md).

[Peach Requests & Roadmap](https://github.com/orgs/peach-mitao/projects/7) is the only continuously synced public board; it shows project issues, planned scope, and delivery status.

- The board's title, description, views, fields, and options are always in English; issues keep their original titles.
- Tasks raised by maintainers and feedback submitted by users are both issues in the app repository. They're written into the `Source` field by author role and told apart by views.
- Personal library corrections, account sign-ins, and device maintenance stay in a private list and don't go on the board.

Views: "Board" shows all project requests; "Maintainer tasks" and "Community feedback" filter by `Source`; "Needs reply" lists feedback waiting for a maintainer reply; "Roadmap" shows open items by priority; "Awaiting verification" lists items that have been released and are waiting for acceptance. The top of the README and the repository's Projects tab provide entry points. Views don't change what's public, and each item is maintained only once.

All issues are in the [app repository](https://github.com/peach-mitao/peach/issues). Issue links in the archived planning repository `peach-mitao/peach-roadmap` redirect to the app repository automatically.

Issues in a public repository are always visible according to repository permissions; adding them to a private board doesn't hide the original issue. Formal items use GitHub issue numbers; drafts keep the confirmed scope and priority, and related items describe the relationship with accessible links.

## Status and versions

| Field | Meaning |
| --- | --- |
| Status | `Needs triage` waiting for evaluation, `Backlog` waiting to be scheduled, `In progress` in progress, `Needs verification` waiting for verification, `Done` completed, `Canceled` canceled; PRs also have `Closed unmerged` closed without merging, describing what actually happened |
| Source | `Maintainer` when the issue author is an organization member, owner, or collaborator; `Community` for everyone else |
| Reply | `Needs reply` when an external user spoke last in an open issue and no maintainer has followed up; `Replied` after a maintainer replies. Bot comments don't count, and issues where only maintainers are talking are left empty |
| Priority | P0 urgent, P1 high, P2 normal, P3 low |
| Implementation | Linked PRs or verified implementation commits |
| Delivery | `No linked work` no implementation linked, `Not merged` not merged yet, `Merged` merged and waiting for release, `Released` released |
| Release, Release notes | The first downloadable version that actually includes the implementation, and its link |
| Milestone | Planned delivery scope; recorded separately from the version actually released |

A merged PR means the code is integrated. Open requests move to `Needs verification`; an issue reaches `Done` only when it's closed after acceptance. When the close reason is "not planned", it moves to `Canceled`. A released version doesn't replace acceptance in the target environment or by the reporter.

## Automatic sync

`.github/workflows/project-board.yml` in the app repository runs at these times:

| Trigger | Scope |
| --- | --- |
| `pull_request_target` | A PR is opened, reopened, closed (including merged), edited, marked ready for review, or converted to draft |
| `release` | A release is published, edited, or deleted |
| `push` | A push to `master` |
| `schedule` | Minute 17 of every hour; issue creation, edits, comments, labels, and opening and closing all rely on this scheduled sync rather than per-event triggers, so the board doesn't move back and forth while templates are being filled in |
| `workflow_dispatch` | Manual run |

The workflow runs code checked out from `master` and doesn't check out or run code from external PRs. All syncs run serially, each reading the current facts, so repeated runs don't create duplicate cards or advance statuses twice.

Sync rules:

- The public roadmap automatically includes open issues in the app repository. PRs are used to compute implementation links; internal drafts aren't copied to the public project.
- `Source` is synced by issue author role and `Reply` by the last commenter; the category views use the same issues.
- Reopened items return to `Backlog` or `Needs verification` according to the actual implementation; items linked to an open PR are `In progress`.
- GitHub links and standalone link lines in app repository PRs establish implementation links, written as `Refs #编号` or a full issue URL. Only the configured repository and old repositories in the migration mapping are accepted; merely mentioning a number in the body doesn't count as delivery.
- The repository name and number together identify an issue. `issue_aliases` stores the migration mapping, so `Refs peach-mitao/peach-roadmap#编号` written in old commits and PRs still points to the transferred issue.
- Open requests whose PR is merged move to `Needs verification`; `status:needs-info` and `status:needs-verification` mean waiting for information and waiting for acceptance, respectively.
- From published releases that have downloadable artifacts, sync checks the ancestry of the tag commit and fills in the first version that includes the implementation. A tag alone, a failed build, and a release draft don't count as released.
- Creating a release with the Actions repository token doesn't trigger another Release workflow; the release workflow explicitly calls the same sync entry point after publishing.
- Sync doesn't close issues or merge PRs, and doesn't change priority, schedule, or archive status; archived items aren't restored automatically.

For implementations integrated directly without a PR, register the full commit SHA in `implementation_commits` in `.github/project-board.json`, keyed by `组织/仓库#编号`; sync likewise checks that it belongs to the app main line and a release tag, rather than trusting a written claim of completion.

## Credentials and verification

Organization projects don't accept the repository's default `GITHUB_TOKEN`. Following the [official method](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/automating-projects-using-actions), sync uses the organization's GitHub App "Peach Board":

- The workflow exchanges the repository variable `PROJECT_BOARD_APP_CLIENT_ID` and the secret `PROJECT_BOARD_APP_KEY` (the App's private key) for an installation token. The token covers only the app repository and is revoked when the job ends; board operations are recorded under `peach-board[bot]`.
- The App has only read permissions for Contents, Issues, Pull requests, and Metadata, plus write permission for organization Projects, and is installed on the app repository.
- The private key must never be written into code, logs, or event bodies.

Running `scripts/project_board.py` locally only previews the differences by default; it writes only when `--apply` is passed explicitly. For online acceptance, trigger it manually and read back the actual board.
