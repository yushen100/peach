<!-- translated-from: docs/zh-CN/maintain/README_MAINTENANCE.md sha256:ceecda905b71 -->

# README maintenance

**English** · [简体中文](../zh-CN/maintain/README_MAINTENANCE.md)

This document is for maintainers of the project home page: when to change the README, what to check facts against when you do, what public visuals may contain, and what the structural choices were based on. The default entry `README.md` is in English, and the Simplified Chinese version is `README.zh-CN.md`. Changes to specific features, parameters, and interactions go into the changelog or topic documents, not the README.

## Maintenance scope

The README is for people visiting the project for the first time. In order, it covers what Peach is, an interface tour and screenshots, what it can do, how to install it, frequently asked questions, issue reporting, and documentation entry points. Change the README only when the summary of core capabilities, installation entry points, platform support, or necessary limitations need correcting.

1. First decide whether this change affects the README's core introduction; if it needs changing, check the facts against the [verification sources](#verification-sources) below.
2. Change the Chinese and English versions in the same batch, keeping platform support, installation methods, and capability limitations consistent; keep the usage entry points and security notes.
3. Generate a visual preview of the current draft with documd, and push only after confirming it.
4. Check it according to [Documentation and interface copy](../dev/WRITING.md#checks-and-review), then run the [official test entry point](../dev/TESTING.md#official-entry-point).

Writing rules:

- Write in the user's terms: say what it can do and whether it touches files, without internal concepts such as database internals, [candidates](../dev/GLOSSARY.md), or [entities](../dev/GLOSSARY.md); leave only links for internal mechanisms and development processes.
- Main-line capabilities, the running state of an installation, and release artifacts are governed by the implementation, the local health check, and Releases, respectively. The README doesn't include local IPs, port ownership, real library numbers, or version numbers that will change.
- Version numbers in direct download links are rewritten by `scripts/release_tag.py --ship` after the Release artifacts finish uploading, and committed separately; if that's interrupted, finish it with `--point-readme --apply`.
- README changes are delivered through PRs, just like code.

## Verification sources

| Content | Verification source |
| --- | --- |
| Python and desktop commands | `pyproject.toml`, `src/peach/cli.py`, `src/peach/tray.py` |
| Frontend tools and output | `frontend/package.json`, [Frontend](../dev/FRONTEND.md) |
| Desktop packages and platform scope | [Installing on Windows](../deploy/INSTALL_WINDOWS.md), [Installing on macOS](../deploy/INSTALL_MACOS.md), [Docker](../deploy/DOCKER.md), `.github/workflows/release.yml` |
| Current behavior and deployed scope | Implementation and tests, [Running and configuration](../deploy/OPERATIONS.md), [public roadmap](https://github.com/orgs/peach-mitao/projects/7) |
| Sources, configuration, and data boundaries | [Supported sources](../guide/SOURCES.md), [Configuration reference](../deploy/CONFIGURATION.md), [CloudDrive](../guide/CLOUDDRIVE.md) |

Automatic checks:

| Check | What it guards |
| --- | --- |
| `tests/test_readme_contracts.py` | The Python minimum, language entry points, and installation statements in the two READMEs are consistent; direct download links point to the current version or the one before it |
| `tests/test_repo_hygiene.py` | `docs/assets/` holds only a few demo videos, each file within the size limit |
| seiso and copy checks | Links and text; see [Checks and review](../dev/WRITING.md#checks-and-review) |

## Boundaries for public material

Screenshots in the README, tutorials, and the website come from the demo library, not the real library. Using a classification model to pick "harmless-looking" frames from the real library is no substitute: what it picks is mostly black frames and title cards, and the codes, names, and labels on cards still reveal the source. For the overall rules on project positioning and public attachments, see [Public and private records](../dev/WRITING.md#public-and-private-records).

- The README reuses the film demo library screenshots already published on the website, showing the library, people, follows, stats, and the player; the interface tour links to the website's `#live` and embeds only videos whose content, source, and license have been checked.
- Screenshots and copy distinguish demo data, actual features, and access to films, keep the age, region, and access restrictions of the sources, and don't present access to external sources as a capability Peach provides.
- The sources, credits, and licenses of showcased material link to the website's [Material sources and licenses](https://peach.video/credits/); the software license doesn't replace third-party material licenses.
- Public visuals must not show access credentials, LAN addresses, tunnel addresses, full file system paths, or a personal library.
- Screenshots are served from the website's static assets as WebP display images and lossless PNG originals. Image links in the README point to the PNG, not to Release attachment download addresses. WebP display images are under 4 MB, and you check that the GitHub image proxy returns the image and that browsers decode it completely; originals stay at 3840×2160. When updating links, check what the website has actually published; a local file existing doesn't mean it's available online.
- Screenshots don't go into the repository: `resources/` is packaged into the installer as a whole. The few demo videos (mp4, webm) that really need to stay in the repository go in `docs/assets/`, each compressed to 8 MB or less.

The demo library used for local tests, performance benchmarks, and temporary screenshots is produced by a generator; for usage and the portrait list rules, see [Demo dataset](../dev/DEMO_DATASET.md). The generator's portrait mode isn't a source of material for the public README.

## References

When adjusting structure or branding, reread the registered reference snapshots; upstream changes serve only as reference, and capability descriptions follow the actual implementation. The addresses, retrieval dates, and SHA-256 of the reference originals are registered in the `readme-*` entries of `docs/reference-sources.json`; snapshots exist only as evidence and keep the original text and the upstream license entry.

- **Structure**: Based on the READMEs of Immich, Bruno, and Hoppscotch, using a short positioning statement, a small concrete logo, centralized download navigation, and compact capability groups. Only Peach's own icons are used; external trademarks, screenshots, feature promises, and promotional content aren't copied.
- **Order of information**: Based on similar projects such as 映库 (Yingku), OpenAver, amane, Stash, MetaTube, and MDCx: a header link row, video and screenshots near the top, one feature per line, download in three steps, frequently asked questions, and what to attach to feedback. Copy, screenshots, and additional terms of use aren't borrowed; Peach's boundaries are governed by the AGPL and the [Security notes](../../SECURITY.md).
- **Length**: Based on amane's one feature per line and installation entry points, and SakuraMedia's hero image and collapsed screenshots. The README keeps one-line highlights, the installation table, documentation navigation, and necessary limitations; details of parameters, caches, task recovery, diagnostics, and upgrades are carried by topic documents.
- **Screenshots**: Five film demo library screenshots; the home page hero image is shown directly and the other four are collapsed; each WebP links to its PNG original.
- **Star history**: Generated by `scripts/render_star_history.py` from daily records, with the x-axis starting at the first star, a peach neon stroke, linear absolute-value axes, and separate dark and light themes. A separate GitHub Actions workflow (`.github/workflows/star-history.yml`) generates the SVG daily and writes only to the `star-history` branch; the README doesn't promise immediate refreshes.
