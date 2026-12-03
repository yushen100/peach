<!-- translated-from: docs/zh-CN/adr/0152-release-notice-after-upgrade.md sha256:90c064f7ffff -->

# ADR-0152: Show platform-filtered release notes after an upgrade

**English** · [简体中文](../zh-CN/adr/0152-release-notice-after-upgrade.md)

- Status: Accepted
- Date: 2026-11-07
- Relations: Supplements the release process (ADR-0012) and upgrade repairs; doesn't change how the changelog is written

## Context

After 0.56.0, more than twenty PRs were merged into the main line, including new entry points and repairs that run automatically after an upgrade (remeasuring display sizes, isolating NAS system files). After upgrading, users could only browse the Release page themselves, and the changelog covers every platform and lists item after item, so it isn't suitable to pop up directly. Peach also didn't record "which version ran last time", so it couldn't tell a fresh install, an upgrade from the previous version, and an upgrade that skipped versions apart.

## Decision

Each release writes one notice in `src/peach/release_notices.py`: new entry points, things that happen automatically after the update, and things the user needs to do, each a short sentence. Fixes and the full list are left to the Release page. Entries can be filtered by system and installation method (`platforms`), and by local data (`when`, for example system files were actually moved out, or CloudDrive is configured without a cache limit). Entries that don't apply aren't shown.

The version already read is recorded in the personal settings in the ledger, together with tutorial progress, so it pops up only once per deployment and doesn't repeat on another device. Fresh installs don't show it and record it as read right away. An upgrade from the previous version shows only the current version. An upgrade that skipped versions also lists, collapsed, the highlights of up to three missed versions. A patch version marked `quiet` doesn't pop up.

Before 0.57.0 there was no read record. When an old ledger is upgraded for the first time to a version with notices, a lower bound for the original version is inferred from the migration records: if all migrations were applied within one hour, it's treated as a fresh install; otherwise, the first release version matching the highest number in the earlier batch of migrations is taken. The inference only gives a lower bound, so the interface says "Recent versions", not "missed".

When a minor or higher version has no notice, the release preparation in `scripts/release_tag.py` refuses outright; patch versions may skip it.

## Consequences

- Releases have one more required piece of content, but it's much shorter than the changelog, and it avoids ending up unwritten like the "Unreleased" section.
- Notice content ships with the program package and doesn't depend on `CHANGELOG.md` in the installation directory; "Full changelog" links to the GitHub Release page.
- Reading notices only looks at local receipts and settings, with no external requests.

## Verification

`tests/test_release_updates.py` covers fresh install, upgrade from the previous version, skipped versions, inference from migrations, filtering by platform and local data, the read marker only moving forward, and notice field values; `tests/test_version_bump.py` covers the release gate. The interface was previewed with a real small sample and checked at desktop and phone widths.
