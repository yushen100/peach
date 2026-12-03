<!-- translated-from: docs/zh-CN/adr/0147-image-also-published-to-ghcr.md sha256:7580935bf403 -->

# ADR-0147: The image is also published to ghcr.io

**English** · [简体中文](../zh-CN/adr/0147-image-also-published-to-ghcr.md)

- Status: Accepted
- Date: 2026-11-05
- Relations: Extends the image registry of [ADR-0105](0105-linux-headless-container.md); the release order follows [ADR-0121](0121-release-rehearsal-and-atomic-publication.md)

## Context

The image was only pushed to `longmeidao/peach` on Docker Hub, the Packages section in the repository sidebar was empty, and the image couldn't be found from GitHub. Docker Hub rate-limits anonymous pulls, and NAS and VPS users occasionally hit the limit. The `Dockerfile` already has `org.opencontainers.image.source` pointing to this repository, so once the image is pushed to the organization's ghcr, GitHub attaches the package to the repository.

## Decision

**1. The release job pushes the same accepted image to `ghcr.io/peach-mitao/peach`.** The two tags, the version number and `edge`, match Docker Hub; Docker Hub is pushed first, then ghcr. Login uses the job's built-in `GITHUB_TOKEN` (`packages: write`), with no new credentials.

**2. Missed versions are copied by digest with the "补发 ghcr 镜像" (republish ghcr image) workflow.** Triggered manually with a version number, it copies the same image already published on Docker Hub to ghcr unchanged, checks that the digests on both sides match afterward, and doesn't rebuild. Versions before this ADR (from 0.55.1 on) are republished with it.

**3. Docker Hub remains the primary source.** The update check on the configuration page (`docker_update.py`) and Watchtower one-click updates still decide new versions by Docker Hub; ghcr is just one more pull address.

## Costs

- Packages newly created under the organization are private by default, so after the first release, a maintainer has to make the package public in its settings before anonymous pulls work.
- When the ghcr push fails, Docker Hub has already been pushed; just rerun the release job, and the tags on both sides will be completed.
