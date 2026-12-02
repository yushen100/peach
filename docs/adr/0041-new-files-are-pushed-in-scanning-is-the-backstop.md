<!-- translated-from: docs/zh-CN/adr/0041-new-files-are-pushed-in-scanning-is-the-backstop.md sha256:856e1aaccec8 -->

# ADR-0041: New files are pushed in by events; full scans only fill gaps

**English** · [简体中文](../zh-CN/adr/0041-new-files-are-pushed-in-scanning-is-the-backstop.md)

- Status: Accepted
- Date: 2026-09-22
- Revised by: [ADR-0155](0155-push-discovery-backstop-is-manual-sync.md) (point 7 is superseded: the app never had a scheduled full scan, and missed files are filled in by "Sync new files")

## Context

The only way Peach learns about a new file is a full scan: walk the three source roots, `stat` each item, and compare against the ledger. After the user saves
a video, they have to wait for the next scan to reach it before it shows up in the interface.

The costs of the three sources are far apart. `R:` is a genuinely local external drive, so walking it is cheap. `B:` (115) and `A:` (PikPak) are
CloudDrive mounts; although they look like local drives in File Explorer, every directory listing is a network request: this computer once
misjudged one, and a single walk read 167 GB. So these two drives pin full scans at "not often", while what the user
actually cares about is precisely the video they just saved to the cloud drive.

The reference implementation `sqzw-x/amane`'s Watcher splits this into two channels: local directories subscribe to file system events, and cloud drive
directories wait for CloudDrive2 to push webhooks. For the evidence, see [docs/reference-snapshots/amane-watcher.md](../reference-snapshots/amane-watcher.md).

## Decision

**1. An event is only a trigger; there's only one copy of the import logic.** What an event brings is a path, and what happens next goes through
`scan.ingest_path`, which shares `check_scan_target`, `walk_root_for`, media type detection,
the same upsert statement, and the same subtitle pairing with `scan_location`. No second "fast import" path is built: two registration paths would sooner or later produce
two kinds of ledger rows for the same file, and nobody would look at where they diverge.

**2. The local channel only watches roots of `local` sources.** `watchdog` subscribes to genuinely local drives such as `R:`. `A:` and `B:`
are never watched: hanging a recursive watcher on a network mount amounts to continuously polling the cloud drive. Their new files go through the second channel.

**3. The cloud drive channel is an HTTP request pushed by CloudDrive2.** The endpoint is `POST /api/inbox/clouddrive`,
and the request body is in CloudDrive2's `[file_system_watcher]` format; only `create` and `rename` are taken, `rename`
takes the target path, and directory events are dropped. Deletion events aren't handled: going offline and disappearing are judged by the existing reconciliation path, and a single push isn't enough
to conclude that a file is really gone.

**4. Cloud paths don't go into `pathlib`; only the prefix table is consulted.** CloudDrive2 reports its own cloud paths
(`/115/…`), not local paths. On Windows, handing such a string to `pathlib` gives a result that looks reasonable
but actually points somewhere else. So everything is handled as strings: normalize separators, collapse repeated slashes, reject `.`, `..`,
drive-letter colons, and control characters segment by segment, then take the longest match from the user-configured "prefix → declared media root" table and build the ledger-form
Windows path. Roots in the prefix table must be declared source roots, and paths that don't fall into the table are dropped entirely, with no guessing.

**5. Files are registered only after they're fully written.** Arriving events are first debounced for 5 seconds, then the size is read once, read again after 4 seconds, and only when the two match is the file considered
written; if they differ, it keeps waiting, and if it's still unstable after 1800 seconds in total, it gives up and leaves the file to a full scan. Temporary suffixes (`.part`,
`.!qb`, `.aria2`, and so on) and system files are ignored outright. Upstream has no such check, but Peach reads the
duration and samples frames at registration time, and doing those things against a file still being written gives wrong results.

**6. Event storms are flattened by a queue.** Repeated events for the same path only push back its due time, without queuing a second copy; the queue
holds at most 4096 entries, and when full, new ones are dropped and counted; registration is serial, with only one file going through import at a time. Copying a hundred
files at once doesn't turn into a hundred concurrent `stat` calls and frame samplings.

**7. Missed events are covered by scheduled full scans, so full scans aren't removed.** watchdog drops events when they're dense,
CloudDrive2 pushes into the void while Peach isn't running, and a misconfigured prefix table drops a whole category. None of these is treated as a fault;
scans run as usual and remain the guarantee that "the ledger matches the drive". Pushing only shrinks the delay from one scan cycle to a few seconds.

**8. The webhook has three gates: origin, secret, and switch.** Only requests from loopback and private network addresses are accepted; the shared secret is generated
separately, stored in `<data root>/secrets/push-discovery.json` (`0o600`), sent in the `X-Peach-Secret` request header rather than
the query string, and compared with `hmac.compare_digest`; when the channel is off, the endpoint is treated as nonexistent. If any of the three gates fails, the response is always
404, not 401/403, because admitting to a scanner that "there's an endpoint here, your secret is just wrong" has no benefit. This secret and
the access password are two separate things, and rotating one doesn't affect the other.

**9. Off by default, with the switch on the settings page.** By default only scanning is used; the user turns it on in the "Media" group, configures the prefix table, and copies the secret.
Turning it off returns to the behavior before this ADR, with no leftover state. The read-only side (reader) starts no channels: its ledger is
a copy. `/healthz` gets no new fields; the runtime status goes on the settings page.

## Rejected alternatives

- **Hang watchdog on `A:` and `B:` too.** A recursive watcher on a network mount is just polling, which is exactly the traffic to avoid.
- **Stop full scans once pushes succeed.** Losing events is normal, not exceptional; removing the gap-filling scan would trade the guarantee that "the ledger matches the drive"
  for "hopefully nothing was missed".
- **Authenticate the webhook with the existing access password.** That password is for people; the user changes it, and it appears in the browser;
  something written into CloudDrive2's configuration file should be rotatable on its own.
- **Put the secret in the query string.** URLs end up in logs and proxy records, and the rule about credentials in AGENTS.md applies here too.
- **Do the import synchronously in the webhook.** That would make CloudDrive2's request wait until frame sampling finishes, and timeouts and retries would amplify it again.
  The endpoint only does "accept, validate, enqueue", and returns 204 immediately.
- **Listen for deletion events and remove ledger rows along the way.** Cloud drive deletion events can't be told apart from temporary-file deletions, and wrongly deleting a ledger row costs far more than
  discovering an empty slot late.

## Consequences

- New dependency `watchdog==6.0.0`, added to the dependency manifest and Dependabot.
- One more POST endpoint, one more setting (`push-discovery.json`), and one more secret file.
- On the CloudDrive2 side, the user has to configure `webhook.toml` once; the steps are in [docs/guide/CLOUDDRIVE.md](../guide/CLOUDDRIVE.md). This requires
  CloudDrive2's membership feature. If it can't be configured, the local channel and full scans are unaffected.
- The README's section on how Peach runs gains one sentence: new files wait for a scan by default, and with push discovery on, they appear within seconds.
