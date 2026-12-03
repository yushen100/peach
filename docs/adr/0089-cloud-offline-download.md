<!-- translated-from: docs/zh-CN/adr/0089-cloud-offline-download.md sha256:a16b3bd68ac6 -->

# ADR-0089: Cloud download hands magnet links to 115 and PikPak, and import still goes through push discovery

**English** · [简体中文](../zh-CN/adr/0089-cloud-offline-download.md)

- Status: Accepted
- Date: 2026-10-01
- Related: ADR-0052, ADR-0080, ADR-0087

## Context

Peach aims to be a one-stop collection, and downloading is a necessary capability. Downloading takes two paths: handing off to a cloud drive's offline download (using no local bandwidth or disk), and handing off to
the user's local BT client. The cost of the cloud drive path isn't on the local computer, but in 115's offline quota and failure rate: each task uses one, annual
members get 1500 per month and monthly members 200, "Redownload" uses another, and prohibited content is blocked during offline download (`50038`). On
2026-10-01 the user accepted these two costs and agreed to store the CloudDrive2 token and the PikPak token on this computer.

CloudDrive2's gRPC interface provides offline download, but only supports 115; PikPak offline download was removed in CloudDrive2 v0.7.13;
PikPak only has an unofficial API.

## Decision

**1. 115 goes through CloudDrive2 gRPC, and PikPak connects directly to the unofficial API.** 115 reuses CloudDrive2's existing 115open authorization,
using `GetApiTokenInfo`, `FindFileByPath`, `GetOfflineQuotaInfo`, `AddOfflineFiles`,
`ListOfflineFilesByPath`, and `RemoveOfflineFiles`; the dependencies `grpcio` and `protobuf` are pinned to exact versions, and only the subset of the proto that's used
is taken. The PikPak client is hand-written: PyPI `PikPakAPI` is GPL-3.0-only, so it's only used as a reference for the protocol. Human verification is left to the user to complete in the browser;
Peach doesn't pass verification automatically; when the API stops working, it reports an error and falls back to "Copy magnet link". PikPak's main sign-in method is signing in through the browser, taking the web session and handing it to
Peach to renew, see ADR-0093; account and password sign-in is kept as the second choice.

**2. Credentials are stored in the local `CredentialStore`.** The CloudDrive2 token and the PikPak refresh token aren't listed as syncable fields, and don't go into
URLs, logs, or the ledger; whether to also save the PikPak password is the user's choice. When the CloudDrive2 address is left empty, "Check" probes the local
`127.0.0.1:19798` and `127.0.0.1:29798` in turn, fills the found address back into the form, and only writes to disk on "Save settings".

**3. The task table is runtime state, and the infohash is the idempotency key** (migration 0043). `download_task` has one row per infohash; if a task already exists for the same
infohash, it's taken over, not submitted again, and doesn't use quota again; `download_submission` appends a row for each submission and is never changed or deleted,
so you can see where quota went. States: candidate → selected → submitted → remote running → remote done → landed → imported, with the side branches failed,
canceled, and stalled. There are nine failure categories, and only transient network failures retry automatically; a `50038` prohibited-content block isn't retried and the infohash is blacklisted. The wait limit defaults to
168 hours and is configurable. Local BT (item 42 on the to-do list) reuses the same table, the same states, and the same failure categories.

**4. Import goes through push discovery, with polling only as a fallback.** Files land in a mounted cloud drive folder, and CloudDrive2's file change notification →
`scan.ingest_path` registers them; the reconciliation thread checks the remote end at backoff intervals (starting at 10 seconds, up to 15 minutes), and when the task list can't find a task, it looks for files in the target
folder. After import, reconciliation against the "Wanted" list (ADR-0090) takes effect as usual.

**5. Entry points don't go into the address bar.** The "Cloud downloads" section on the activity page accepts a pasted magnet link; the "Cloud download" button on video details, follow entries, and the "Wanted" list
hands the code, title, and origin (`asset:<id>`, `follow:<id>`, `wishlist:<id>`) to this one mount, without writing them into browsing history.

## Rationale

- Going through CloudDrive2 for 115 avoids applying for a separate 115 app: an app can be authorized at most twice, and a third authorization kicks out the first.
- Submission records are append-only, so quota and failure rates can be checked; the task table can be cleaned up without losing the account.

## Rejected alternatives

- **Reuse the repository's `p115client` to connect to 115 directly.** This would need a separate 115 authorization, competing with the CloudDrive2 mount for authorization slots.
- **Leave PikPak out for now.** The user asked for it.
- **Give the task list its own page.** That would mean changing the sidebar, routes, and the legacy shell; a section at the end of the activity page is enough for offline tasks.

## Consequences

- `create_app` imports `grpc` when assembling the cloud download service, so the main checkout's `.venv` needs `uv sync` first to install `grpcio` and `protobuf`
  before the service can start.
- 115's remaining quota, the token's offline permission, and PikPak sign-in after human verification can only be verified once the user enters a real token and account.
- The README FAQ states that the PikPak account's token is stored on this computer.

## Revision: submission moves to a dialog on the original page (2026-10-08)

The "Cloud downloads" section on the activity page only lists tasks and no longer has a submission form. The JAV import page and the HD version goal card open the same cloud download dialog on the original page
(`frontend/src/react/activity/cloud-download-dialog.tsx`), and the code, title, and origin are handed directly to the dialog, without going through the shell
or changing pages; point 5, "entry points don't go into the address bar", still holds. Follow details and video details don't have this button: follow entries are creator posts with no
code to search, and since launch not a single task has been submitted from there.

## Revision: transient network failures at submission also retry automatically (2026-11-04)

The automatic retry in point 3 originally covered only reconciliation, and a network failure at the moment of submission was recorded directly as failed. All 103 submission failures in the ledger were the same line:
when checking 115's offline list before submitting, CloudDrive2 didn't respond for more than 30 seconds, so the magnet link was never handed over. Now this kind of failure goes into "Waiting to resubmit"
(`submit_pending`): the reconciliation thread resubmits on the same backoff table, and once accepted, reconciles as a new submission from that moment; only if it hasn't been
handed over within 1 hour of the first submission is it recorded as failed. Before and after resubmitting, it checks that the task is still waiting, and tasks canceled in the meantime aren't resubmitted. Submission records gain a result `deferred`, and a successful resubmission
records an additional `submitted` row.
