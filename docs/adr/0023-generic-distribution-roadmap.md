<!-- translated-from: docs/zh-CN/adr/0023-generic-distribution-roadmap.md sha256:cb5b0d30815b -->

# ADR-0023: Roadmap to open-source Peach as a general self-hosted single-user media app

**English** · [简体中文](../zh-CN/adr/0023-generic-distribution-roadmap.md)

- Status: Accepted
- Date: 2026-09-02
- Notes: A roadmap; implementing each phase still needs separate authorization under `peach-ledger-write`
- Relations: Continues ADR-0017 (dual-host local runtime) and ADR-0004 (network boundaries); generalizes them from "the user's two machines" to "any user's one or two machines".

## Context

Peach is going to be published on GitHub for everyone to maintain and use. The form of use doesn't change: each deployment is still single-user and local-first, and the ledger is the single source of truth. But the code and documentation have facts embedded in them that only hold for the current user:

- `src/peach/config.py` uses literals such as `Path.home()/Desktop/peach`, `Desktop/<user directory>/peach`, the writer host's mDNS name, and the SMB account name as default values; proxies and LAN IPs are scattered across HANDOFF, STATUS, and skill files.
- Ledger paths are fixed in the shape of Windows drive letters (`R:\Media\...`, `A:\`, `B:\`), which `peach.platform` translates into local mount points when reading; what each drive letter means is only explained in documentation.
- Single-writer replication between the Windows writer and the macOS reader (SMB share, mDNS names, keychain accounts) is on by default and can't be bypassed, while most users have only one machine.
- [Operations and configuration](../deploy/OPERATIONS.md), [development conventions](../../AGENTS.md), and several skill files record personal runtime state, real IPs, backup file names, and disk layout.

Out of scope for this ADR: multiple users and account systems, cloud hosting, and third-party sign-in. They change the form of the product and get their own ADRs.

## Decision

Proceed in four phases, each independently acceptable; real writes for the next phase don't start until the previous phase is complete.

1. **Configuration layer and first run**
   - Add `peach-data/config.toml` (or an equivalent settings file) to hold the data root, media roots, listen address, proxy, and replication switch; environment variables continue to work as overrides, and `config.py` keeps only reading and validation logic, with no more personal paths or host names.
   - Add a `peach init` subcommand: create the data directory, run migrations, generate the settings file and a self-signed CA, and print the next steps.
   - `peach init` without arguments asks questions in the terminal (data root, one local media directory, listen scope, port, LAN name), writes a settings file that only declares `local`, and optionally runs a first scan; the question logic lives in `peach.onboarding` and is reused by the tray settings page (landed 2026-09-04).
   - "Not configured" is an explicit state: the service can start and prompt on the page to go set things up, instead of crashing because a directory is missing.

2. **Source mount points replace drive letters**
   - The shape of paths in the ledger doesn't change (migrating it has the highest cost and risk, and the existing translation layer works), but each drive letter prefix is declared in the settings file as a "mount point ID → local path" mapping, and `peach.platform` translates according to the mapping.
   - Newly imported assets are written with a mount point ID prefix; rewriting existing rows is a real migration that needs a backup and before/after counts, with separate authorization.

3. **Replication can be turned off**
   - Single-writer replication (ADR-0017/0020) becomes the setting `replication.enabled`, off by default; when off, the sync thread isn't started, SMB isn't probed, and mDNS isn't published.
   - The mount logic in the tray and on macOS is only wired up when it's on.

4. **Release preparation**
   - Sweep personal information out of the documentation and skills: IPs, host names, account names, disk serial numbers, backup file names, and personal directories. `tests/test_repo_hygiene.py` adds a gate that rejects known personal literals.
   - Add `LICENSE` (AGPL-3.0-or-later, finalized 2026-09-04), `CONTRIBUTING.md` (pointing to AGENTS.md and the test entry point), and `SECURITY.md` (credential storage and network exposure).
   - The README is rewritten for strangers: what it is, how to install it, how to run it, and how to contribute; personal runtime state moves out of the repository from STATUS.
   - Check third-party dependency licenses: the FFmpeg build, Video.js, and frontend dependencies (ADR-0022).

## Errata (2026-09-03, checked while implementing phases 2 and 3)

What the original text of phase 2 said, "each drive letter prefix is declared as a mount point ID" and "rewriting existing rows is a real migration", doesn't hold, because it confused two things. The facts after checking the ledger, and what was actually done:

- `asset.location` **already is** a mount point ID: it has four values, `local`, `115`, `pikpak`, and `online`, not drive letters. Drive letters only appear in `asset.path`, and that's an invariant in AGENTS.md (the ledger always uses Windows form), which was never supposed to change. **So phase 2 rewrites no ledger rows and has no corresponding migration**; ADR-0025 doesn't exist.
- What phase 2 actually does is change the "local mount point" layer from drive letters to location IDs: the settings file uses `[media.mounts] <location-id> = <local path>` instead of phase 1's `[media] <drive letter> = <local path>`, and `[media.locations]` continues to declare each ID's root as written in the ledger (`local = 'R:\media'`, `115 = 'B:/'`, `pikpak = 'A:/'`). `peach.platform` translates by "declared root prefix → local mount point", no longer by drive letter. A mount point means **where the declared root lands on this machine**, so `R:\media\x` on macOS equals `<mounts.local>/x`.
- On Windows, drive letters are themselves mount points, `translate_ledger_path` returns paths unchanged, and the whole `[media.mounts]` table can be empty.
- Phase 2 also adds a consistency gate on the write side: `peach scan <location> <root>` now rejects combinations that don't match the root declared in `[media.locations]`, so newly imported rows can't land under another source's name.
- The diagnostic `PEACH_DRIVE_MAP` was keyed by drive letter, which is incompatible with the new scheme, and has been deleted; its replacement is `PEACH_MEDIA_MOUNTS`, with the same syntax but keyed by ID (`local=/mnt/res,115=/mnt/115`).

Phase 3 differs from the original text in one place, deliberately:

- **mDNS publishing isn't turned off along with `replication.enabled`**. The original text put "don't publish mDNS" on the list of things turned off, but mDNS is this machine's own LAN entry point (ADR-0009) and has nothing to do with single-writer replication: single-machine users rely on exactly `peach.local` to reach their library from a phone, so turning it off with the replication switch would cut off the entry point for the very users generalization most wants to serve. mDNS is still decided by its own criteria: `--no-mdns`, and "don't publish when bound only to loopback". What isn't wired up when replication is off is the ledger sync observer, SMB probing and mounting, the tray's two Ledger menu items, and the copy of follow credentials written to the shared copy.

## Boundaries and invariants

- The ledger is still the single source of truth; AI and scraping results are still candidates, and generalization doesn't relax this.
- The single-process FastAPI modular monolith is unchanged; no PostgreSQL, microservices, or multiple accounts are introduced.
- Windows and macOS are both first-class platforms; Linux isn't supported and isn't tested (decided 2026-09-04).
- No phase may hard-code the current user's data shape as defaults; defaults must hold for a brand-new user.

## Consequences

- In the short term, a layer of settings file reading and validation code is added, in exchange for deleting all personal literals from `config.py`.
- Existing deployments import their configuration with `peach init --from-existing`; for the general way of running Peach, see OPERATIONS.
- Phase 2's real migration and phase 3's off-by-default would change how the current user runs Peach; before implementing them, explicit authorization must be obtained in the same round and a rollback path kept.

## Phase 4 implementation record (2026-09-04)

This section is the handoff surface: any agent taking over the open-source release only needs to read this section plus the [public roadmap](https://github.com/orgs/peach-mitao/projects/7), with no conversation history needed.

### Decisions the user has made

- The license is **AGPL-3.0-or-later**. The full text of `LICENSE`, `license` in `pyproject.toml`, the "License" section of both language versions of the README, and this ADR are consistent in all four places, and `tests/test_repo_hygiene.py::ReleaseFilesTests` pins the first two.
- **Git history isn't rewritten.** Historical commits keep LAN IPs, the local user name, host names, and the shared account name, and the user accepts this cost; the whole-tree gate `MachineCoordinateTests` ensures the current tree contains no personal coordinates, and examples always use RFC 5737 addresses and neutral host names.
- Issues and PRs are accepted, and large changes start with an issue for discussion; the templates are in `.github/`, and the rules are in `CONTRIBUTING.md`.
- `AGENTS.md`, `CLAUDE.md`, and `.claude/skills/` are public along with the repository, and "I / the user" in the terminology refers to any deployer.
- The platform and interpreter scope follows `pyproject.toml`, the test workflow, and later platform ADRs.
- The repository states plainly that it's a personal library of adult content; screenshots in the README, documentation, and website always use SFW demo data.
- Artifacts and installation acceptance follow the release workflow and `docs/deploy/INSTALL_WINDOWS.md`.
