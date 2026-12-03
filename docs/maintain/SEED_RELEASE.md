<!-- translated-from: docs/zh-CN/maintain/SEED_RELEASE.md sha256:47ff244cbfbf -->

# Releasing data packs

**English** · [简体中文](../zh-CN/maintain/SEED_RELEASE.md)

This document is for maintainers: how to export the entity fact seed from your own data, collect public data contributed by users, review it item by item to produce the public reviewed pack, and release it with a version. For the pack format and loading rules, see [Entity fact seed](../dev/SEED.md); for the user-side contribution entry point, see [Diagnostics and data sharing](../guide/DIAGNOSTICS.md#public-metadata-contributions). For project terms, see the [Glossary](../dev/GLOSSARY.md).

| Data pack | Input | Commands |
| --- | --- | --- |
| `resources/seed/entities.json` | The maintainer's corrected [ledger](../dev/GLOSSARY.md) (read-only) | `scripts/seed_pack.py export`, `validate` |
| `resources/seed/metadata.json` | Contribution attachments received by the research project | `scripts/seed_contributions.py import`, `summary`, `review`, `validate` |

Both packs are released with normal versions; there's no separate release channel. For the release flow, see [Releasing](RELEASING.md).

## Updating the entity fact seed

1. Finish data collection and corrections in a [worktree](../dev/GLOSSARY.md). The real ledger serves only as a read-only export source, and database files don't go into the repository.
2. Export:

   ```text
   python scripts/seed_pack.py export --db <maintained ledger> --version <new version>
   ```

   - Give `--db` and an increasing `--version` explicitly (for example `2026-10-23.1`; when omitted, it defaults to today's date).
   - The default output is `resources/seed/entities.json`. The format 2 revision number increments automatically, or you can set it with `--revision`; cumulative withdrawals are inherited from the existing output file.
   - Use `--previous` when you need to specify a baseline; reviewed exact withdrawals are provided through `--withdrawals`.
3. Validate: `python scripts/seed_pack.py validate`. It validates only the pack and doesn't open the ledger.
4. Review the facts, sources, relationships, profiles, and cumulative withdrawals in the Git diff, and confirm there are no credentials, local paths, or scraping fragments.
5. Test and commit the data pack together with the related corrections, merge it through a PR, and it ships with the next version.

Write private backups outside the repository with `--out`. The public seed and private backups have the same format, and the maintainer explicitly chooses where each is distributed; private backups that need to stay confidential can additionally be encrypted with a private key, but encryption doesn't replace release authorization. The maintainer accepts that the included entity combinations may reflect their own library, but that doesn't authorize publishing user ledgers, media, credentials, or private runtime records.

## Collecting public data contributions

After a user turns on optional telemetry, contributions are sent with the weekly snapshot as the attachment `peach-seed-contributions.json.gz` to the Sentry research project (for the configuration, see [Telemetry and feedback backend](TELEMETRY_BACKEND.md)).

1. Download the attachment from the research project.
2. Import it into the private archive:

   ```text
   python scripts/seed_contributions.py import --archive <private directory> --attachment <attachment> --instance <research instance of the source event> --received-at <receive time with time zone>
   ```

3. Summarize: `python scripts/seed_contributions.py summary --archive <private directory> --out <report>`, which outputs the latest week's data waiting for review and its conflicts.

The report keeps the install count, source domains, and manual support count separately; none of these counts amounts to proof of correctness.

## Reviewing and producing the public reviewed pack

1. Write a decision file (a JSON array):
   - Accept: `key`, `action: "approve"`, `evidence_url`, `reason`; add `preferred: true` when it's chosen as the display spelling or the preferred value for a field.
   - Withdraw an existing fact: `key`, `action: "withdraw"`, `reason`.
2. Produce the new pack:

   ```text
   python scripts/seed_contributions.py review --report <summary report> --decisions <decision file> --previous resources/seed/metadata.json --revision <incrementing revision number> --out resources/seed/metadata.json
   ```

3. Validate: `python scripts/seed_contributions.py validate --pack resources/seed/metadata.json`.
4. Commit, merge, and release it with a version, just like the entity fact seed.

New evidence, user support, and manual review can't substitute for one another: every accepted item needs an `evidence_url` checked by the maintainer.

## Withdrawals

- After an item is withdrawn (`withdraw`) in the public reviewed pack, later versions stop distributing it; fields already written on users' machines are handled by review and batch rollback on those machines.
- Wrong facts in the entity fact seed are recorded as cumulative withdrawals with `--withdrawals`; see [ADR-0106](../adr/0106-seed-correction-history-and-explicit-withdrawals.md).
- A user turning off sharing doesn't withdraw data already received.
