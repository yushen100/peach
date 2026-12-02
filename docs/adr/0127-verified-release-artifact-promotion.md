<!-- translated-from: docs/zh-CN/adr/0127-verified-release-artifact-promotion.md sha256:1b4cf3ab20b1 -->

# ADR-0127: Promote release artifacts from a successful rehearsal

**English** · [简体中文](../zh-CN/adr/0127-verified-release-artifact-promotion.md)

- Status: Accepted
- Date: 2026-10-26
- Revises: [ADR-0121](0121-release-rehearsal-and-atomic-publication.md) (rebuilding on tags and how rehearsal outputs are cleaned up: release artifacts are promoted from a successful rehearsal)
- Revised by: [ADR-0183](0183-github-only-release-pipeline.md) (GitLab's artifact staging and promotion have been deleted; only GitHub's promotion method remains)

## Context

When the rehearsal and the tag build separately, the tag can still hit source download and upload failures. Files that already built successfully may also need rebuilding because the final manifest upload failed. Repeating media compilation, packaging, and install acceptance adds release time, and staging separately in two pipelines also raises the release bucket's peak usage.

## Decision

The version commit still runs the official regression suite on three platforms, media compilation, desktop artifact install and upgrade acceptance, and the Docker smoke test. The tag can only be created when the whole rehearsal succeeds. The tag checks the same commit and then promotes the accepted artifacts, without rebuilding and without dropping any verification from the rehearsal.

GitLab artifacts are isolated by project, pipeline, full commit, version, and producing job. After each group of files is fully uploaded, an immutable completion manifest is registered under the same staging prefix; file size, SHA-256, path, and source identity are all checked. Job retries can recover files that pipeline already uploaded completely, and network failures and a missing completion manifest are handled separately. `seal-release` registers the candidate manifest after all required jobs succeed. The tag must check the job identifiers, candidate sources, and file digests of the latest successful rehearsal, and stops when anything is missing, expired, or has a mismatched identity.

Before uploading to R2, the built bytes and manifest are saved in a directory under `CI_BUILDS_DIR/.peach-upload-resume/` for the same project, pipeline, commit, and artifact group. After a transfer failure, this backup is checked first and the upload resumes to the original producing job's prefix, without rebuilding; once the remote completion manifest is registered, this group's backup is deleted. A missing backup, a replaced machine, or a failed file check is each reported separately, and a network failure isn't treated as having no build result.

GitHub reads artifacts from a successful Release rehearsal triggered by a mainline push of the same commit. The required build and artifact acceptance jobs must have succeeded, and artifacts must not be expired and must have a server-side SHA-256; the digest is checked after download before extracting. The image is saved as a rehearsal artifact, and the loaded image ID, version, and commit are checked before publishing. REST requests use the short-lived token provided by CI, and cross-host download redirects strip the authentication header.

GitLab's Docker candidate image stays on the Windows runner that completed the rehearsal, and the manifest records the image ID. Publishing must get the same image with the corresponding commit and version; if the image is lost or replaced, it stops and the rehearsal must run again. The version image and `edge` are pushed only after the desktop files and the GitGud Release are ready, and the publishing order follows ADR-0121.

## Capacity, caching, and cleanup

Before building, the release bucket's real usage is read and the staging scope listed; after the build manifests are complete and before the Windows install smoke test, the exact peak including staging and public version copies is computed. Candidate registration and the official upload still recheck the budget, and the size of versions not yet built isn't treated as known. Cleaning up historical staging and adjusting the budget still require separate review, and existing public versions aren't deleted automatically.

Rehearsal candidates are kept until both desktop and image publishing succeed. The final cleanup job checks the public version index and the same successful rehearsal, and only deletes that rehearsal's staging prefix. When publishing fails, the candidates are kept so the transfer stage can be retried.

The media tool cache contains binaries, licenses, and the corresponding source packages. The cache identity covers the pinned source manifest, build scripts, platform, architecture, deployment target, and toolchain; on a hit, SHA-256 is checked file by file, and it rebuilds when files are missing, content is damaged, or inputs change. The cache isn't proof of a successful release, and independent acceptance of the app and image runs as usual.

## Boundaries

This decision doesn't change end users' databases, data directories, update manifests, or install protocol. Existing installs get release files through the existing upgrade path. Network egress and account hosting aren't changed by this decision.

When rehearsal artifacts have expired, protected credentials are unavailable, or the candidate image is lost, files from other pipelines aren't patched together on the spot, and digest checks aren't relaxed. Complete the rehearsal of the same version commit again, then publish its complete artifacts.
