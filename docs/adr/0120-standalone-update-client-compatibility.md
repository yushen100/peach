<!-- translated-from: docs/zh-CN/adr/0120-standalone-update-client-compatibility.md sha256:15dab0ac759a -->

# ADR-0120: Compatibility gate for old clients in standalone package updates

**English** · [简体中文](../zh-CN/adr/0120-standalone-update-client-compatibility.md)

- Status: Accepted
- Date: 2026-10-24
- Relations: Supplements the update boundary of [ADR-0012](0012-version-and-update-boundary.md) and the release gate of [ADR-0119](0119-mainline-changed-scope-release-full-suite.md)

## Context

Online updates of the standalone Windows package are carried out by the installed version's own code: `release_updates.check` reads `releases.json` to choose a package, and when an app update package is chosen, `update_packages.read_manifest` reads the `update-manifest.json` inside it, then reuses or downloads each tool package according to the manifest. This code is installed on the user's machine and can't be changed at release time.

From 0.42.0 to 0.47.3, `read_manifest` required the tool set in the manifest to be exactly equal to the one it knew. 0.48.0 added face models to the manifest, and after downloading the 108 MB update package, all these clients reported "The update package tool manifest is invalid" and could only install the full package by hand. From 0.48.0 on, reading allows extra tools but still requires every tool it knows to be present: if a tool is ever removed, 0.48.x would get stuck the same way. No step in the release process had old client code read the new package, so the problem only surfaced once users clicked update.

## Decision

**1. The manifest is read as an intersection.** The client only prepares tools it knows that are also in the manifest: extra tools in the manifest aren't downloaded, and tools missing from the manifest are treated as no longer needed by the new version. New tools that old clients don't know have to be filled in by the runtime itself after installation; such tools are registered in `update_packages.SELF_PROVISIONED` (currently the face models, downloaded by `face_models` when missing).

**2. When the app update package can't be used, download the full package instead.** `release_updates.check` also provides the address, size, and digest of the full package for the same version. When the app update package's manifest can't be read, its format isn't recognized, or a tool package fails verification, `standalone_update.prepare` downloads the full package instead and extracts it into the same staging directory. The full package carries all tools and doesn't go through the manifest, so however the manifest format changes later, clients from this version on always have a path that works.

**3. Release gate: old versions' update code reads the new version as is.** For each version tag no earlier than `OLDEST_CLIENT` and earlier than this version, `scripts/update_compat.py` uses `git archive` to extract that version's `src/peach`, imports only that version's `release_updates` and `update_packages` in a separate process, replaces the network with this release's entries, and checks three things:

1. The check result is that an update is available, and this version is chosen;
2. When the app update package is chosen, this version's tool manifest can be read;
3. Every tool in the manifest that the old version doesn't know is registered in `SELF_PROVISIONED`.

If any version fails, the release is refused. The gate runs in two places: `tests/test_standalone_update.py` runs it on artifacts synthesized from the packaging code, so changes are stopped at commit time; `build-windows` in the tag pipeline runs it again on the real artifacts after unpacking, before any file is uploaded. The checkout must include release tags; when old version tags can't be obtained, the gate fails instead of skipping.

**4. Dropping old clients requires explicitly changing the lower bound.** `OLDEST_CLIENT` is set to 0.48.0: 0.47.3 and earlier require the tool set to be exactly equal, which can't be satisfied together with manifests from 0.48 on, so they can only install the full package by hand once. When a batch of clients really needs to be dropped later, change this constant and state the affected versions and the manual upgrade method in the changelog.

## Rejected alternatives

- **Freeze the manifest's `tools` at the original three entries and add new tools under another key**: 0.48.x requires the face models to be in `tools`, while 0.47.x requires `tools` to have exactly three entries, so one manifest can't satisfy both; freezing would only shift who gets stuck from one batch to another.
- **Only agree in documentation that "the manifest only grows"**: the problem this time was exactly that the convention wasn't in any gate; `update_compat.py` turns the convention into a refusal.
- **Install the previous version's standalone package in the tag pipeline and actually run an upgrade**: this would also cover the replacement and migration stages, but old clients hard-code the check address as the public download entry, with no switch to point to unreleased artifacts. Gathering that evidence is costly, so it's left until a compatibility problem appears in the replacement stage. The helper in the replacement stage is a copy of the installed version running itself; the new version only provides the contents of the staging directory and has nothing to do with the manifest.
