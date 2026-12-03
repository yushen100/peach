<!-- translated-from: docs/zh-CN/adr/0043-amane-sites-via-thin-bridge-subprocess.md sha256:193a871e2633 -->

# ADR-0043: amane scraping sites connect through a thin bridge subprocess

**English** · [简体中文](../zh-CN/adr/0043-amane-sites-via-thin-bridge-subprocess.md)

- Status: Accepted
- Date: 2026-09-22
- Revised by: [ADR-0125](0125-packaged-scraping-runtime.md) (where decision 3's runtime environment lives in desktop and Docker distributions; source deployments still use the separate venv in the data directory)
- Revised by: [ADR-0060](0060-fc2-archives-behind-cloudflare-take-the-browser-cookie.md) (the "Remove fc2ppvdb" section: the old domain fc2ppvdb.com is still considered shut down, and the new domain fc2ppv-db.com is brought back by a parser Peach writes itself)

## Context

`sqzw-x/amane` (GPL-3.0) has parsers for more than twenty JAV video sites, of which fc2club, freejavbt, airav, and
avsox are ones Peach doesn't have and whose sites are reachable. The 2026-09-22 POC ([docs/reference-snapshots/amane-crawlers-poc.md](../reference-snapshots/amane-crawlers-poc.md))
confirmed that its crawler layer can be constructed by hand apart from FastAPI and AppRuntime and run successfully against real codes, but it also measured three walls: it requires
Python 3.14 and declares all dependencies with `>=` lower bounds, so merging it into Peach's main venv would hit the "exactly pinned versions" gate and raise Peach's
lower bound from 3.12; its aggregation layer pulls in SQLAlchemy and the configuration layer; and its `observability.invoke_source`
swallows failure reasons into the Recorder, leaving only the site name in the return value.

## Decision

The supported Python range follows the main manifest, with 3.14 as both the minimum and the default. The separate bridge keeps reproducing its transitive dependencies from its own lock,
isolating the upstream database and aggregation layer; matching Python versions don't change the process boundary or Peach's ownership of source settlement.

**1. The bridge is a subprocess, shaped like Javinizer-Go.** `tools/amane-bridge/bridge.py` runs to completion in one go:
`--number <code> --sites a,b --language jp --output json`; stdout has only one line of JSON, and the exit code has four levels:
"at least one site got a result", "every site asked said none", "nothing obtained and some site errored", and "bad arguments". No port, no state, nothing resident.
On Peach's side, `peach.metadata_amane.AmaneBridge` starts it, reads that line, and splits it per site into payloads and failures; it's the same kind of thing as
`JavinizerGoProvider`.

**2. Only the crawler and network layers are used, and the bridge catches `SourceError` itself.** The bridge only imports `amane.crawlers.sites.<site>`,
`amane.crawlers.http`, and `amane.net.*`; it doesn't touch `amane.aggregate` and doesn't go through `invoke_source`.
Upstream's 16 levels of `FailureReason` are written into the JSON as is; Peach's side maps them to the three existing levels of `MetadataProviderError`,
`auth` / `unavailable` / `not_found`, and keeps the finer level in a new `detail` field for cooldown: `rate_limited`
takes the 429 level, and `cloudflare_*` and `ip_banned` take the 403 level with doubling, writing the same cooldown record
as `scraping_access`. No new cooldown level is added.

**3. The runtime environment is a separate venv in the data directory, rebuilt from the lock.** The only
direct dependency in `tools/amane-bridge/pyproject.toml` is a 40-character sha of amane, and `uv.lock` pins the entire transitive dependency tree; the venv is built in
`<data root>/tools/amane-bridge/.venv`, and the card under **Sources** on the settings page rebuilds it with one click via `uv sync --locked`
(about 98 MB the first time). It isn't merged into the main `pyproject.toml`; the dependency policy test registers a substitute gate for it: exactly this one
dependency, which must be a full sha, the lock must match the manifest, and the bridge script may only import the standard library, amane, and structlog.

**4. Upgrading is something a person does.** The settings page only shows the pinned sha and the tag of upstream's latest release (read-only GitHub API;
when it can't be fetched, it shows "not obtained"), and doesn't follow upstream automatically: before changing the sha, read the upstream diff to confirm the field semantics of the site parsers haven't changed, then
update the lock, [docs/REUSE.md](../../THIRD_PARTY_NOTICES.md#upstream-used-across-a-process-boundary), and the mapping table in the same batch. Dependabot can't bump a git sha pin, so the bridge isn't in Dependabot.

**5. Aggregation stays in Peach.** Each site's payload is handed over with the key names of Javinizer-Go snapshots (`maker`, `label`,
`actresses[].japanese_name`, `genres`), identity is checked by `identifies_code`, and disagreements are settled by `metadata_policy` /
ADR-0038. amane's field merging logic isn't copied.

**6. The default chains only connect it where Peach has no corresponding parser.** In the FC2 chain, fc2club is inserted after JavArchive and before javdb;
avsox is appended to the end of the uncensored chain; the censored and amateur chains are unchanged, and freejavbt and airav can only be named when the user overrides
an entire chain. Sites Peach already has, such as javdb / javbus / dmm, aren't switched to the bridge: with two paths answering for the same site, nobody would look at their disagreements.
The sites going through the bridge are combined into one `amane` tier, asked concurrently in a single subprocess, and don't take up the mutual-corroboration slots of the aggregate index tier.

## Rejected alternatives

- **Import amane in-process.** All three walls remain (Python version, dependency pinning style, and SQLAlchemy); every upstream upgrade would mean
  re-resolving Peach's dependency tree.
- **Run amane's own FastAPI.** One more port, one more configuration, one more resident process, and its own database; all Peach wants
  is "give a code, get fields back".
- **Get merged results through `aggregate`.** Failure reasons don't make it into the return value, so a blocked site would only show up as "none"; the aggregation
  rules also conflict with ADR-0038.
- **Automatically follow upstream's latest tag.** Fixes for site redesigns and changes in field semantics would be mixed into the same upgrade; swapping it in without anyone reading the diff
  means wrong values added to the candidates would only be found during review.
- **Rewrite these four sites' parsers in Peach.** Reuse comes first (`peach-reuse-first`): upstream is maintained by people, and Peach
  only needs a process boundary.

## Consequences

- New directory `tools/amane-bridge/` (manifest, lock, script); new module `peach.metadata_amane`; `MetadataProviderError`
  gains a `detail`; `scraping_access` gains three cooldown read and write entry points; the source chain gains an `amane` tier.
- The settings page gains a card, three endpoints (`/api/scraping/amane-bridge` and its `check` and `rebuild`), and a background task.
- amane is GPL-3.0 and Peach is AGPL-3.0-or-later, and the two meet at a process boundary; what's distributed with Peach is only the manifest, lock,
  and bridge script, not amane's source code, and amane is downloaded from the lock by uv on the user's machine. This is registered in [docs/REUSE.md](../../THIRD_PARTY_NOTICES.md#upstream-used-across-a-process-boundary).
- Each subprocess has about 0.6–1 seconds of import overhead (the package `__init__` of `amane.crawlers` pulls in SQLAlchemy),
  accepted in exchange for not changing a single line of upstream.
- amane's `WebClient` sends requests with `verify=False`; what this path fetches is text and image URLs from public pages, without
  credentials, and Peach's own httpx path is unaffected.

## Amendment: remove fc2ppvdb (2026-09-22)

fc2ppvdb is removed from the open site table, the FC2 chain, and the bridge's site table: a test that day returned HTTP 526 for all three product numbers (a fault in the site's Cloudflare origin certificate), and the user judged the site no longer reachable. <!-- copy-lint-disable-line -->
Only four sites remain on the bridge: fc2club, freejavbt, airav, and avsox; to bring the site back after it recovers, follow the upgrade process in point 4 of this ADR and change the site table, the chains, and [docs/REUSE.md](../../THIRD_PARTY_NOTICES.md#upstream-used-across-a-process-boundary) in the same batch.
