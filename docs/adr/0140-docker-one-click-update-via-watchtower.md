<!-- translated-from: docs/zh-CN/adr/0140-docker-one-click-update-via-watchtower.md sha256:3dbbd979aac3 -->

# ADR-0140: Docker deployments update in one click from the page through optional Watchtower

**English** · [简体中文](../zh-CN/adr/0140-docker-one-click-update-via-watchtower.md)

- Status: Accepted
- Date: 2026-11-04
- Relations: Keeps "`edge` only points to fully published versions" from [ADR-0121](0121-release-rehearsal-and-atomic-publication.md) and backup plus migration at startup from [ADR-0126](0126-upgrade-effective-repairs.md); in-app updates of the Windows standalone package are unchanged

## Context

In a container, "Check for updates" on the configuration page only lists two steps to run on the host: `docker compose pull` and `docker compose up -d`. The user asked whether Peach could update in one click directly.

A container can't replace itself: pulling the image, stopping the old container, and creating a new one with the original configuration all need the Docker Engine API. Peach in the container either gets that API itself, or asks a sidecar container that holds it to do the job.

One thing had to be checked before starting: `docs/deploy/DOCKER.md` said "the Docker startup entry point doesn't automatically migrate an existing database." That sentence is out of date. Since ADR-0126, `peach.server.initialize()` runs `peach migrate upgrade --yes` on a configured primary computer before starting the service: when migrations are pending, it first backs up the ledger to `ledger.pre-migrate-<time>.db` in the same directory, then migrates one at a time, each migration committing in its own transaction; on failure, the process exits non-zero and the service doesn't start. The manual two-step update and the one-click update go through the same startup entry point, so the one-click update doesn't need a separate migration entry point.

## Candidates

| Route | Approach | Conclusion |
| --- | --- | --- |
| Optional Watchtower sidecar | The `watchtower` profile in `compose.yaml` starts [`nickfedor/watchtower:1.24.0`](https://github.com/nicholas-fedor/watchtower) (Apache-2.0; the original `containrrr/watchtower` was archived in 2025-12); Peach calls its HTTP API | Adopted |
| Mount `/var/run/docker.sock` in the Peach container | Peach calls the Docker API itself to pull the image and recreate itself | Rejected |
| A self-written update sidecar | Write a small container that only pulls and recreates | Rejected; duplicates Watchtower and means maintaining every detail of container recreation ourselves |

Why mounting the Docker socket was rejected: access to the socket means being able to start any container as host root and mount any directory, which amounts to handing the host to the Peach process. Peach runs scraping, browser page parsing, and third-party site content, so it's the process with the largest exposure in the whole deployment; a single remote code execution would escalate into a compromised host. Watchtower also holds the socket, but it doesn't touch outside content, only opens an update endpoint that requires a token, and doesn't publish ports to the host.

## Decision

**1. Watchtower manages only Peach and updates only on request.** The Watchtower in the profile sets:

- `WATCHTOWER_HTTP_API_ENDPOINTS=update`: only `POST /v1/update` is opened. Once the HTTP API is on, scheduled polling is off by default, so updates only happen when the user clicks. The old `--http-api-update` was deprecated in 1.23.
- `WATCHTOWER_LABEL_ENABLE=true`, with the Peach service carrying the label `com.centurylinklabs.watchtower.enable=true`: other containers on the same host aren't affected.
- `WATCHTOWER_HTTP_API_TOKEN=/peach-update/watchtower-token`: the token file comes from the `peach-update` volume (see decision 5); when Watchtower starts and finds this is an existing file, it reads the content (`getSecretFromFile` in `internal/flags/flags.go`).
- No ports are published. Peach reaches it at `http://watchtower:8080` on the same compose network.
- `depends_on` waits until Peach is healthy before starting, so the file is already written when the token is read.
- `WATCHTOWER_CLEANUP=true`: the replaced old image becomes untagged once `edge` moves, so keeping it only takes NAS disk space, and switching back to an old tag doesn't use it either. Rollback pulls again from Docker Hub by version tag.

When stopping the Peach container, Watchtower uses the container's own stop timeout (`pkg/container/container_source.go` reads `Config.StopTimeout`), which is compose's `stop_grace_period: 75s`, the same as a manual `docker compose up -d`.

**2. When the one-click update is available.** The **Update now** primary button appears only when all of the following hold; otherwise the two-step commands stay:

1. Running in the official image (`PEACH_DISTRIBUTION=docker`);
2. The image tag is `edge`. Compose passes `PEACH_IMAGE_TAG: ${PEACH_VERSION:-edge}` into the container. Watchtower only replaces a container with a new image of the same tag; when `.env` pins `PEACH_VERSION` to a version number, a one-click update would pull that same version again, so the two-step commands are given instead, with a prompt to change `.env` first. If the container lacks this variable, it's most likely an old compose file, and the prompt is to replace the compose file;
3. The token file has been generated;
4. `http://watchtower:8080` can be probed on the same network (any HTTP response counts, and the probe carries no token); if it can't be resolved, the profile isn't enabled, so the two-step commands are given as usual, with instructions on how to enable it;
5. The image registry already has the new image (see decision 3).

The user fills in no settings, and the configuration page has no form for this.

Pending migrations aren't a reason to turn it off: when the container starts, the startup entry point backs up and then migrates, the same as a manual update.

**3. In a container, "new version available" is decided by the image registry.** The version number still comes from GitHub Releases and the download mirror; after taking the highest version, Peach reads Docker Hub `longmeidao/peach` anonymously: it gets an anonymous token for `repository:longmeidao/peach:pull` from `auth.docker.io`, sends `HEAD` for the manifests of the version tag and `edge`, and counts a new version only when the two `Docker-Content-Digest` values match. In the window after the Release is created but before the image is pushed, it reports "The Peach {{version}} image isn't published yet. Check again later." and offers no update entry. The approach follows [JavBoss `internal/update/container.go`](https://github.com/Solr159/JavBoss/blob/main/internal/update/container.go) (GPL-3.0; only the protocol usage was referenced, no code was copied): redirects aren't followed, and the token isn't sent to other hosts; `Accept` lists both the OCI and Docker index and manifest types, and both tags use the same negotiation; only manifest digests are read, and no image layers are downloaded. Peach already has the target version from the Release, so it doesn't need to page through `tags/list` as JavBoss does. Tested on 2026-11-04: the `HEAD` response carries `ratelimit-remaining` but doesn't consume the anonymous pull quota.

**4. Triggering is asynchronous.** Peach calls `POST /v1/update?async=true` with `Authorization: Bearer <token>` and returns on receiving 202. With a synchronous call, Watchtower would stop the Peach container in the middle of the request, and the response would never come back. The configuration page then polls `/api/client-updates`, and once the running version changes, it prompts to refresh the page; if nothing changes within 15 minutes, it reports the update as incomplete and gives the command to view the Watchtower logs. When Watchtower is already running another update, it returns 429, and the page passes the message through, suggesting a retry later.

**5. Peach generates the token, keeps it in a separate volume, and never returns it through the API.** The official image has an `/update` directory (`PEACH_UPDATE_DIR`) owned by UID 1000, where compose mounts the `peach-update` named volume; when an empty volume is first mounted, Docker copies the directory owner. Before starting the service, `peach.server` generates `watchtower-token` in it (32 random bytes, permission 600), leaves it alone if it already exists, and never rotates it afterward. Watchtower mounts the same volume read-only and can't see `/data`; changing `/data` to a host directory doesn't affect it.

Compose secrets files aren't used to share it between the two containers: tested on 2026-11-04, when a secrets file referenced by a service doesn't exist, `docker compose up` doesn't report an error but creates that path as a directory. If Peach also mounted this secret, deployments without Watchtower would get an extra directory, and generating the token file later would fail.

Watchtower only reads the token at startup. After a host reboot, both containers start together and the file is already in the volume; if they ever get out of sync (for example someone deletes the file in the volume), Peach gets 401 from the update endpoint, and the page prompts to run `docker compose restart watchtower`.

## Consequences

- Enabling one-click updates means running one more container that holds the Docker socket. The default compose doesn't start it, and `docs/deploy/DOCKER.md` spells out the steps to enable it and this risk. Deployments that don't enable it only get one extra small volume holding the token file.
- Migration failures keep the known boundary of the startup entry point: the migration process has a 180-second limit, and on timeout or failure the container exits, `restart: unless-stopped` restarts it repeatedly, and each restart backs up the ledger again. Before rolling back to an old image, the ledger must first be replaced with the pre-migration backup, because old versions refuse to write schemas they don't recognize. These two points go into the documentation; this ADR doesn't change the startup entry point.
- Watchtower doesn't roll back on failed health checks. When the new container won't start, the user looks at `docker compose logs` on the host and rolls back following the documentation.
- Only digests of the single-architecture `linux/amd64` image are checked; when multi-architecture indexes are published later, both tags will still point to the same index, and the criterion stays the same.
- The scope and results of testing from 2026-11-04 on are recorded in "Updates and scope" in `docs/deploy/DOCKER.md`.
