<p align="center"><img src="resources/peach-logo-128.png" alt="Peach" width="88"></p>

# Peach

A local-first video metadata scraper and media manager.

[Website](https://peach.video) · [Download](#download-and-use) · [Live demo](https://demo.peach.video) · [Documentation](#documentation) · [Telegram channel](https://t.me/peach_mitao) · [简体中文](README.zh-CN.md)

[![Release](https://img.shields.io/github/v/release/peach-mitao/peach?include_prereleases&sort=semver&label=release&logo=github)](https://github.com/peach-mitao/peach/releases)
[![CI pipelines](https://img.shields.io/github/actions/workflow/status/peach-mitao/peach/test.yml?branch=master&label=CI&logo=githubactions&logoColor=white)](https://github.com/peach-mitao/peach/actions/workflows/test.yml)
[![License](https://img.shields.io/badge/license-AGPL--3.0--or--later-blue?logo=gnu&logoColor=white)](LICENSE)
[![Translation status](https://hosted.weblate.org/widget/peach/svg-badge.svg)](https://hosted.weblate.org/engage/peach/)
[![Windows x64](https://img.shields.io/badge/Windows-x64-0078D4)](docs/en/deploy/INSTALL_WINDOWS.md)
[![macOS DMG](https://img.shields.io/badge/macOS-DMG-555555?logo=apple&logoColor=white)](docs/en/deploy/INSTALL_MACOS.md)
[![Age restrictions](https://img.shields.io/badge/age-18%2B-555555)](#license)

## Screenshots

[![Video library with search, filters and posters](https://peach.video/assets/screenshots/home-wide-20261118-2-en-1280.webp)](https://peach.video/assets/screenshots/home-wide-20261118-2-en.png)

Movie demo data; see [asset credits and licenses](https://peach.video/en/credits/).

<details>
<summary>More screenshots</summary>

**People and works**

[![Charlie Chaplin's profile and films](https://peach.video/assets/screenshots/profile-wide-20261118-2-en-1280.webp)](https://peach.video/assets/screenshots/profile-wide-20261118-2-en.png)

**Creator updates**

[![Creator follows and new works](https://peach.video/assets/screenshots/follow-wide-20261118-2-en-1280.webp)](https://peach.video/assets/screenshots/follow-wide-20261118-2-en.png)

**Library statistics**

[![Library, storage and viewing statistics](https://peach.video/assets/screenshots/stats-wide-20261118-2-en-1280.webp)](https://peach.video/assets/screenshots/stats-wide-20261118-2-en.png)

**Player**

[![Big Buck Bunny player](https://peach.video/assets/screenshots/play-wide-20261118-2-en-1280.webp)](https://peach.video/assets/screenshots/play-wide-20261118-2-en.png)

</details>

## Features

- **Metadata scraping**: recognize video codes, read NFO files and fill titles, performers, studios and covers from multiple sources while keeping your edits.
- **Local and cloud libraries**: browse local drives, SMB, mounted cloud storage and PikPak libraries together, or browse by folder to search, rename and move files.
- **Playback and history**: web and external players, subtitles, playback speed, rotation, resume, picture-in-picture and timeline previews.
- **Follows and discovery**: track performer and creator updates, discover titles and manage a want list.
- **Cloud and local download**: search by video code or submit a magnet link to 115, PikPak or qBittorrent, then organize completed downloads into your library.
- **Library management**: create performers, studios, series and tags and file videos under them in bulk; manage duplicates, versions and parts; permanently delete videos by performer while keeping profiles and photos. Metadata and watch history are stored locally.
- **AI Assistant**: connect your own AI service account (Claude, OpenAI, DeepSeek, OpenCode or a compatible endpoint) to search your library in natural language, translate titles and descriptions, get tag suggestions to confirm, and ask how to use Peach in the same chat.
- **Task center**: pause, resume or cancel local background tasks and view their CPU, GPU and download activity where available.

## Download and use

| Method | Get started |
| --- | --- |
| Windows x64 | [Installer](https://github.com/peach-mitao/peach/releases/download/v0.64.0/Peach-0.64.0-windows-x64-setup.exe) · [Portable](https://github.com/peach-mitao/peach/releases/download/v0.64.0/Peach-0.64.0-windows-x64.zip) |
| macOS | [Apple Silicon / ARM64](https://github.com/peach-mitao/peach/releases/download/v0.64.0/Peach-0.64.0-macos-arm64.dmg) · [Intel / x86_64](https://github.com/peach-mitao/peach/releases/download/v0.64.0/Peach-0.64.0-macos-x86_64.dmg) |
| Docker / NAS | [Deployment guide](docs/en/deploy/DOCKER.md) |
| Source | [Setup instructions](docs/en/deploy/INSTALL_SOURCE.md); requires Git, uv and Python 3.14+ |

Choose your media folders after installation, then scan to start browsing and playing. Windows test packages lack code signing. macOS test packages use ad-hoc signatures and lack Apple notarization. Verify the download before opening it. See the [Windows guide](docs/en/deploy/INSTALL_WINDOWS.md) and [macOS guide](docs/en/deploy/INSTALL_MACOS.md).

## Documentation

- [Help guide](https://peach.video/en/help/) covers installation, network access, storage, cloud drives, and troubleshooting.
- The [documentation map](docs/en/README.md) lists every document in the repository by reader.
- [Everyday use and maintenance](docs/en/deploy/OPERATIONS.md) covers first-time setup, scanning, playback, backups, and upgrades. The [configuration reference](docs/en/deploy/CONFIGURATION.md) and [network access](docs/en/deploy/NETWORK_ACCESS.md) describe settings and ways to reach Peach.
- [Supported sources](docs/en/guide/SOURCES.md), [local downloads](docs/en/guide/LOCAL_DOWNLOAD.md), [AI Assistant](docs/en/guide/AI.md), and [external players](docs/en/guide/EXTERNAL_PLAYERS.md) cover individual features.
- [Troubleshooting](docs/en/guide/TROUBLESHOOTING.md) and [diagnostics and data sharing](docs/en/guide/DIAGNOSTICS.md) explain what to do when something goes wrong and what to collect for a report. See the [changelog](CHANGELOG.md) for version changes.

Development: [Contributing](CONTRIBUTING.md) · [Getting started with development](docs/en/dev/DEVELOPING.md) · [Testing](docs/en/dev/TESTING.md)

## Reporting problems

[Report a bug or suggest a feature](https://github.com/peach-mitao/peach/issues/new/choose) with your version, steps and error message. Use demo data in public screenshots and redact private information; do not upload videos or databases. Report vulnerabilities privately through the [security policy](SECURITY.md).

## Translation

Peach is translated on [Hosted Weblate](https://hosted.weblate.org/engage/peach/). The current English is an AI draft, so suggestions and votes are welcome. See [Contributing](CONTRIBUTING.md#translation) for the details.

## Related projects

Thanks to [amane](https://github.com/sqzw-x/amane), [Gfriends](https://github.com/gfriends/gfriends) and [CloudDrive2](https://www.clouddrive2.com/). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for every third-party component and its license.

## Star History

<a href="https://github.com/peach-mitao/peach/tree/star-history">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/peach-mitao/peach/star-history/star-history-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/peach-mitao/peach/star-history/star-history-light.svg">
    <img alt="Peach cumulative stars, linear scale" src="https://raw.githubusercontent.com/peach-mitao/peach/star-history/star-history-light.svg">
  </picture>
</a>

## License

[AGPL-3.0-or-later](LICENSE) · Copyright (C) 2026 The Peach contributors. Third-party components retain their own licenses. Use of the Peach name and logo follows the [name and logo policy](docs/en/TRADEMARKS.md).

Manage only media you own or are authorized to use, subject to laws, copyright and source-platform access, age and regional restrictions. Peach does not provide video resources or access to paid content.
