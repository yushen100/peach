<!-- translated-from: docs/zh-CN/maintain/TELEMETRY_BACKEND.md sha256:6d6297820a39 -->

# Telemetry and feedback backend

**English** · [简体中文](../zh-CN/maintain/TELEMETRY_BACKEND.md)

This document is for maintainers of Peach's receiving end, and for deployers who want to connect feedback receiving to a self-hosted deployment: how to configure and query the Sentry and PostHog projects, how to archive group research attachments, and which environment variables feedback receiving needs. For what the client sends and how it's filtered, see [Diagnostics implementation](../dev/DIAGNOSTICS_INTERNALS.md); for the switches users see, see [Diagnostics and data sharing](../guide/DIAGNOSTICS.md). For project terms, see the [Glossary](../dev/GLOSSARY.md).

| Channel | Receiving end | Configuration |
| --- | --- | --- |
| Version statistics and error diagnostics | Sentry error project | `PEACH_SENTRY_DSN` |
| Library and preference research, public data contributions, research participation status | Sentry research project, which must differ from the error project | `PEACH_LIBRARY_SENTRY_DSN` |
| Feature usage statistics | PostHog project | `POSTHOG_PROJECT_TOKEN`, `POSTHOG_HOST` |
| In-app feedback | Sentry user feedback; written to a private Cloudflare R2 bucket when explicitly refused; optionally posted as a GitHub issue | `PEACH_FEEDBACK_*` |
| Browser source map upload | Sentry error project | `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` |

## Configuring the receiving end

The client reads its receiving configuration from the locations below, with process environment variables taking precedence:

| How Peach runs | Source |
| --- | --- |
| From source | The environment variables `PEACH_SENTRY_DSN`, `PEACH_LIBRARY_SENTRY_DSN`, `POSTHOG_PROJECT_TOKEN`, and `POSTHOG_HOST`, or `sentry.json` at the root of the checkout |
| Windows and macOS installers | At build time, `scripts/write_reporting_config.py` writes `sentry.json` at the package root from the environment variables of the same names |
| Docker image | The same script writes the wheel's `peach/_resources/sentry.json` from build arguments of the same names; environment variables of the same names set when the container runs take precedence |

- DSNs accept only Sentry's public HTTPS DSNs (including the US and DE regions); no API token is needed. Without a DSN, the client doesn't create the SDK, and the settings page shows that the upload service isn't configured.
- The project the research DSN points to must differ from the error diagnostics project; the same project counts as not configured.
- `POSTHOG_HOST` must be `https://us.i.posthog.com` or `https://eu.i.posthog.com`, matching the region of the project; `POSTHOG_PROJECT_TOKEN` is the project's write token. When either is missing, the settings page shows it as not configured.

### Release builds

The GitHub release workflow `.github/workflows/release.yml` reads the repository variables `vars.PEACH_SENTRY_DSN`, `vars.PEACH_LIBRARY_SENTRY_DSN`, `vars.POSTHOG_PROJECT_TOKEN`, and `vars.POSTHOG_HOST` in the top-level `env`, and the Windows, macOS, and Docker builds all use them as build arguments.

`write_reporting_config.py --require` fails the build when a variable is missing, malformed, or the two DSNs point to the same project. The Windows, macOS, and Docker jobs in `release.yml` all turn on this check (`-RequireReporting` for `build_windows.ps1`, `--require-reporting` for `build_macos_standalone.py`, `PEACH_REQUIRE_REPORTING` for Docker), so release builds fail when either DSN has a problem. Local builds without it write empty values; the installer is still produced, and once installed it doesn't report.

## Uploading browser source maps

1. Run `npm --prefix frontend run build` at the project root to generate this build's JavaScript, source maps, and Debug IDs (in `build/sentry/browser/`).
2. Set `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, and `SENTRY_PROJECT`, then run `npm --prefix frontend run sentry:upload`. The upload happens only when all three are explicitly configured.

- Before uploading, the script checks that the private JS and the distributed JS match byte for byte and that maps correspond to Debug IDs. The maps contain the build source of the app and its dependencies, not runtime logs, the library, or local absolute paths.
- The Windows and macOS jobs in `release.yml` run the same upload entry point after their respective builds: `SENTRY_AUTH_TOKEN` comes from a repository secret, and `SENTRY_ORG` and `SENTRY_PROJECT` from repository variables; when any of them is missing, the upload is skipped.
- A successful build doesn't mean symbolication works online. Whether the maps work is determined by whether new events received by the backend resolve to source code.

## Querying in Sentry

| What to look at | Query |
| --- | --- |
| Failures | `level:error purpose:technical-diagnostics`; add `environment:production` to see only production |
| Version statistics | Query `purpose:version-statistics` in logs; the share of each version is also shown on the Releases page |
| Failure counts | Query the message `Peach diagnostic count` in logs, group by `diagnostic_key`, `occurrence_day`, or `sentry.release`, and sum `occurrence_count`; in queries and dashboards, write it as `sum(tags[occurrence_count,number])` |

- Locating events is for viewing exception chains and code locations; frequency statistics sum the count logs for the same version rather than counting events.
- Clients older than [ADR-0132](../adr/0132-diagnostics-counts-via-logs-and-sessions.md) report version statistics with the info event `Peach started`, so failure views and alert conditions must exclude these events. Events without a `purpose` tag are reviewed separately, and their source isn't inferred from missing fields.
- Version statistics use contacted instances and instance-days as denominators. The service host environment and the browser client category are interpreted separately.
- HTTP 2xx only means the receiving end responded; it doesn't prove the event was retained.

Receiving-end settings:

- Both the error project and the research project are configured with the data scrubbing rule `[Remove] [Anything] from [$user.geo]`, which removes geographic information from events.
- The client doesn't clear existing events and doesn't control email; email digests and instant notifications are set separately on the receiving end.
- Research snapshots, error events, and attachments share the organization's event and attachment quotas, and version statistics and count logs are metered by log bytes. The account plan and totals are governed by the [Sentry subscription page](https://sentry.io/settings/). For size limits on research attachments, see [Sentry's attachment documentation](https://docs.sentry.io/platforms/python/enriching-events/attachments/).

## PostHog

In **Product Analytics → Trends**, select the event `peach_feature_usage`, filter with `environment=production`, group by `feature`, and sum the numeric properties `attempts`, `successes`, and `failures`.

- Average frequency = total attempts ÷ distinct installs using the feature; success rate = total successes ÷ total attempts.
- Results cover only installs that voluntarily turned this on and whose data actually arrived. Request results for web playback and external playback don't prove that decoding succeeded.

## Group research: archiving and analysis

Research snapshots are received as the attachment `peach-library-taste.json.gz` in the Sentry research project, and each one also produces an event. Within the receiving service's retention period, the maintainer downloads the attachments and imports them into a private archive; the downloaded source copies are managed separately, and both summaries and the archive are kept as private research material.

`scripts/research_archive.py --archive <private directory>` operates on `archive.sqlite3` in the archive directory:

| Subcommand | Effect |
| --- | --- |
| `import <attachment> --received-at <receive time> --research-instance <event tag>` | Validates and imports the original gzip. The receive time must include a time zone, and the research instance comes from the corresponding event's tag; attachments without an instance count as independent samples by content digest. For each instance, only the most recently received copy per week is kept, and repeated imports are idempotent |
| `summary` | Writes each instance's latest week of work ownership, rating distribution, preference groups, and coverage denominators to `summary.json` in the archive directory; samples without an instance are summarized separately; the program version comes from `payload.peach`. After imports, updates, or deletions, the old summary is stale and needs to be exported again |
| `delete-instance <research instance>` | Dry-runs deleting all weekly snapshots of the instance; add `--apply` to execute |
| `prune --retention-days <days>` | Dry-runs cleaning up expired snapshots by receive time (30 days by default); add `--apply` to execute |

Analysis rules:

- Summarize work ownership rates, rating distributions, person and series preferences, and manual tags separately by `period`. Each snapshot contributes ownership of each work only once.
- An entity's `favorite` means an active favorite, while `collected` means owning related works; the two must not be mixed.
- Ratings use the number of valid raters or ratings as the denominator; unrated items must not be treated as 0, and file counts must not be treated as user counts.
- Weekly snapshots are cumulative states and can't be added up across weeks as new favorites or plays.
- Snapshots and contact logs from the same authorization period can be linked by the random research identifier, but instance counts aren't people counts, and they don't cover installs that didn't consent or haven't made contact for a long time.
- Only an explicitly received off state counts as turned off; being offline, uninstalled, a network failure, or a receipt that wasn't obtained can't be taken to mean it's turned off. Show the most recent contact time and unknown states, and don't pass off the number of received events as the number of users who currently have it on.
- Empty snapshots don't enter the sample; results represent only the voluntarily participating sample, and publications must state this filtering rule, install coverage, and selection bias.

For receiving and reviewing the public data contribution attachment `peach-seed-contributions.json.gz`, see [Releasing data packs](SEED_RELEASE.md).

## Receiving feedback

In-app feedback goes to Sentry user feedback first, using the error project's DSN. Deployers can additionally configure the two groups of environment variables below for the process that runs Peach.

### Cloudflare R2 backup

| Variable | Purpose |
| --- | --- |
| `PEACH_FEEDBACK_R2_ENDPOINT` | The HTTPS address of Cloudflare R2's S3 API |
| `PEACH_FEEDBACK_R2_BUCKET` | The name of the private feedback bucket |
| `PEACH_FEEDBACK_R2_ACCESS_KEY_ID` | A dedicated R2 API Access Key ID |
| `PEACH_FEEDBACK_R2_SECRET_ACCESS_KEY` | The corresponding Secret Access Key |

- Use [R2 object read/write credentials](https://developers.cloudflare.com/r2/api/tokens/) that can only read and write the feedback bucket, injected on the server side by the deployer.
- When all four are set, feedback that Sentry isn't configured for or explicitly refuses is saved in the bucket as `feedback/<feedback number>.zip`, including `feedback.json` and images, and can be downloaded from the Cloudflare dashboard.
- When the receiving result is unknown, Peach returns an unconfirmed status and doesn't automatically deliver to both destinations again.

### Posting GitHub issues on behalf of users

1. Install the GitHub App on `peach-mitao/peach` and grant it Issues write permission; to sync images, also grant Contents write permission.
2. Configure on the server side:

| Variable | Purpose |
| --- | --- |
| `PEACH_FEEDBACK_GITHUB_APP_ID` | The GitHub App's numeric ID |
| `PEACH_FEEDBACK_GITHUB_INSTALLATION_ID` | The App installation ID for this repository |
| `PEACH_FEEDBACK_GITHUB_PRIVATE_KEY_FILE` | Path to a PEM private key file readable by the server |

- Peach exchanges the private key for a short-lived installation token limited to the target repository and creates the issue under the App's own identity, so users don't need to sign in to GitHub. You can also use `PEACH_FEEDBACK_GITHUB_TOKEN` instead, which needs the same repository permissions.
- Images the user separately chooses to make public are written to a dedicated `peach-feedback-screenshots` branch (created on the first upload) and then shown as images in an issue comment. Source code, build, and deployment workflows should accept only the designated code branches. Public images enter Git history.
- When posting isn't configured or publishing fails, the receipt shows that it wasn't synced. When the issue was created but the image sync isn't confirmed, the receipt keeps the issue link and the image download entry.
