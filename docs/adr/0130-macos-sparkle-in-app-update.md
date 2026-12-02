<!-- translated-from: docs/zh-CN/adr/0130-macos-sparkle-in-app-update.md sha256:18deaa6010c2 -->

# ADR-0130: The macOS standalone package uses Sparkle 2 for in-app updates

**English** · [简体中文](../zh-CN/adr/0130-macos-sparkle-in-app-update.md)

- Status: Accepted
- Date: 2026-11-01
- Notes: The code is implemented; the signing public key was set on 2026-11-02, and macOS packages built after that have it enabled
- Revises: [ADR-0012](0012-version-and-update-boundary.md) ("check only, don't install" no longer covers standalone packages: the macOS standalone package downloads, verifies, and installs updates in the app through Sparkle 2)
- Relations: Supplements the update boundary of [ADR-0012](0012-version-and-update-boundary.md) and the old client compatibility gate of [ADR-0120](0120-standalone-update-client-compatibility.md); the appcast job runs after the GitHub Release published by promotion in [ADR-0127](0127-verified-release-artifact-promotion.md)
- Revision history: Revised on 2026-11-02 based on the implementation results

## Context

The Windows standalone package is downloaded, replaced, and restarted in the app by `standalone_update`. The macOS standalone package is a `Peach.app` built with PyInstaller, ad-hoc signed and not notarized, with separate DMGs for arm64 and x86_64. Previously, macOS only recognized `Peach-<version>-macos-<arch>.dmg` for the local architecture, and the settings page offered a download button; the user dragged it into **Applications** to replace the old app, and after each replacement also had to run the command that removes the quarantine attribute again, as described in `scripts/MACOS_DOWNLOADS.md`.

The mature update solution for macOS apps is [Sparkle](https://sparkle-project.org/): an appcast lists versions, an EdDSA signature verifies the download, and a separate `Autoupdate` replaces and reopens the app after it quits. This document wires Sparkle 2 into the existing `Peach.app` instead of copying the custom Windows flow.

The conclusions are based on the source and official release package of Sparkle 2.10.1 (released 2026-10-25). The release package was unpacked offline on Windows and its Mach-O headers parsed; it wasn't run on macOS. Items not verified on a real machine are listed under "Evidence not obtained".

## Feasibility

It's feasible, provided three constraints are accepted: the EdDSA private key is the only trust anchor under ad-hoc signing, and if it's lost or replaced, installed clients can only reinstall by hand; the first version carrying the public key still has to be installed by hand once; and the actual behavior of the "App Management" protection from macOS 13 on for ad-hoc packages was not obtained, so it must pass acceptance on a real machine before it can be enabled.

| Question | Conclusion | Basis |
| --- | --- | --- |
| Can a new ad-hoc package pass validation | Yes. Both the old and new packages count as "signed" under ad-hoc signing; the new package can't satisfy the old package's designated requirement (for ad-hoc, the requirement is the cdhash, which differs in every version), but it's accepted when the EdDSA check passes and the new package's own signature is valid | `SUUpdateValidator.m` lines 334–373: `passedDSACheck \|\| passedCodeSigning`; `bundleAtURLIsCodeSigned:` in `SUCodeSigningVerifier.m` decides whether something is signed by whether a designated requirement can be obtained, and ad-hoc packages can obtain the implicit cdhash requirement |
| Quarantine attribute | Before installing, Sparkle removes `com.apple.quarantine` from the whole tree of the new package; a failure is only logged and doesn't abort | `SUPlainInstaller.m` lines 46–53 |
| Gatekeeper | The new package has no quarantine attribute, so it doesn't trigger the first-open assessment. When the new package has no Team ID, Sparkle does an atomic swap, and from macOS 14.4 on it calls `gktool scan` to warm up; a scan failure doesn't affect installation | `SUPlainInstaller.m` lines 94–120 and 347–383. Real-machine behavior not obtained |
| App Management (from macOS 13) | Not obtained. Apple only says that apps signed by the same development team can update each other, and otherwise the update is blocked and the user notified; ad-hoc signing has no Team ID, and the documentation doesn't say whether such packages are protected | WWDC22 "What's new in privacy" |
| Can the EdDSA private key be rotated | No. Sparkle's rotation fallback requires the new package to satisfy the old package's designated requirement, which ad-hoc can never satisfy | `SUUpdateValidator.m` from line 351 |
| Switching to Developer ID later | Compatible. Sparkle only refuses "signed changed to unsigned"; going from ad-hoc to Developer ID passes as long as the EdDSA private key stays the same | `SUUpdateValidator.m` line 282 |
| Starting without a public key | Fails. When `SUVerifyUpdateBeforeExtraction` is set but there's no EdDSA public key, `startUpdater:` returns an error, so Peach decides the enabling conditions itself and doesn't create the updater | `SPUUpdater.m` lines 317–365 |
| Minimum system version | Unchanged. From Sparkle 2.10.0 on, macOS 12.0 is required (the bundled binaries have `minos` 12.0); in Peach's most recent successful release rehearsal, `minimum_macos` for both architectures was already 15.0 | Sparkle `CHANGELOG` section 2.10.0; build output of `release.yml` run 41107363667 (a rehearsal on the `agent/codex/release-bottlenecks` branch, not a tag run) |

## Decision

### 1. The master switch: `PUBLIC_ED_KEY`

When `PUBLIC_ED_KEY` in `src/peach/sparkle_update.py` is None, nothing is enabled: the build writes no Sparkle keys, and the menu bar's **Check for updates** keeps the version check and DMG download. At runtime, `available()` requires the macOS standalone package, the framework being present, and `SUPublicEDKey` in the bundled `Info.plist`; if any of the three is missing, no updater is created. The framework ships in the package as usual, so the version commit's release rehearsal verifies packaging and signing on a real-machine runner while the runtime stays unchanged.

### 2. The framework goes in `Contents/Frameworks`

1. The address and SHA-256 of the official release package `Sparkle-2.10.1.tar.xz` are pinned in `scripts/sparkle-macos.json`, and `scripts/fetch_sparkle_macos.py` downloads it, verifies it, and extracts the framework and license.
2. Extraction deletes `XPCServices/` and the top-level symlink pointing to it: the two services are only for sandboxed apps, and the official documentation says non-sandboxed apps can remove them. It then re-signs ad-hoc in the order `Autoupdate`, `Updater.app`, framework; once nested code is deleted, the framework must be re-signed, or the resource manifest won't match. Hardened Runtime isn't turned on: with it on, library validation refuses to load ad-hoc signed frameworks (the official documentation's Library Validation notes).
3. After copying cloudflared, `scripts/build_macos_standalone.py` copies the framework into `Peach.app/Contents/Frameworks/` preserving symlinks, puts the license at `Contents/Resources/LICENSE-Sparkle.txt`, and then goes through the existing whole-package signing and `codesign --verify --deep --strict`. PyInstaller's `sys._MEIPASS` is this directory, as confirmed by the existing `amane-runtime` landing in `Contents/Frameworks/tools/amane-runtime`. The download-only acceptance of the release rehearsal additionally checks that the framework is present and the XPC services are removed.

### 3. Keys added to `Info.plist`

When the build script writes `LSMinimumSystemVersion`, it also writes `sparkle_update.info_plist_keys(<arch>)`; when the public key is None, this is empty:

| Key | Value | Notes |
| --- | --- | --- |
| `SUFeedURL` | `https://downloads.peach.video/sparkle/macos-<arch>.xml` | One appcast per architecture. Once the address ships with a version that carries the public key, it has to stay available for the long term |
| `SUPublicEDKey` | `PUBLIC_ED_KEY` | There's only one constant in the repository, and tests check its format; changing it requires a new ADR |
| `SUVerifyUpdateBeforeExtraction` | YES | From 2.7.3 on, the EdDSA signature is verified before unpacking |
| `SUEnableAutomaticChecks` | YES | Writing the value explicitly stops Sparkle from asking in a popup on the second launch; the actual switch is mapped from the settings page |
| `SUAllowsAutomaticUpdates` | NO | Downloading automatically and installing on quit would bypass the task protection before installation, so the first version only does manually confirmed installation |

No XPC-related switches are set. `SURequireSignedFeed` (from 2.9) isn't turned on: the appcast goes over HTTPS, and even if tampered with, it can only point to packages that still have to pass EdDSA verification, and the installer refuses downgrades (`SUPlainInstaller.m` from line 325). If a signed feed is needed later, a new version can add this key without affecting old clients. `CFBundleVersion` already equals the three-part version number, so Sparkle's standard comparator can compare it directly.

### 4. The menu bar process holds the updater

`peach serve` is a subprocess, and Sparkle runs in the run loop of the menu bar process's main thread. After `tray.run_macos_menu_bar` builds the menu, it calls `sparkle_update.start()`: `objc.loadBundle` loads the framework and creates `SPUStandardUpdaterController`, and the delegate is held by a strong reference from `Updater` (Sparkle only holds the delegate weakly). An initialization failure is only logged, and the menu bar falls back to the version check.

When enabled, the menu item **Version and updates** > **Check for updates** calls `checkForUpdates:`. The health polling thread reads the settings page's automatic update preference every five seconds and maps it, back on the main thread, to `automaticallyChecksForUpdates` and `updateCheckInterval`; turning off automatic updates turns off Sparkle's scheduled checks.

The delegate only uses methods that don't need pyobjc protocol metadata: methods that return an object or nothing use the default signature, and methods that return BOOL declare their types one by one. Each callback catches Python exceptions so they don't become ObjC exceptions that interrupt Sparkle.

| Delegate method | Responsibility |
| --- | --- |
| `bestValidUpdateInAppcast:forUpdater:` | When this computer is a ledger reader and the highest migration number in the appcast is above the migrations already applied to the local ledger, return an empty item so Sparkle finishes with "no update available", and explain in a notification that the writer must be updated first (corresponding to `standalone_update._update_writer`); when installation is possible, return nil and let Sparkle choose |
| `updater:willInstallUpdate:` | Use `update_tasks.reserve` to have tasks save progress, `wait_quiescent` to wait for in-flight steps, then `manager.stop_owned()` to release the port. The reservation is bound to the menu bar process and expires automatically when it exits, and tasks continue after the new version starts; if the reservation fails, the service is still stopped |
| `updaterWillRelaunchApplication:` | Stop the owned service once more as a fallback |
| `supportsGentleScheduledUpdateReminders` and `standardUserDriverWillHandleShowingUpdate:forUpdate:state:` | Return YES; when a scheduled check finds an update, remind once with a system notification, since an accessory app has no window to bring to the front |

`updater:shouldProceedWithUpdate:updateCheck:error:`, which has an `NSError **` out parameter, isn't used, and neither is `updater:shouldPostponeRelaunchForUpdate:untilInvokingBlock:`, which has a block parameter: both need pyobjc signature metadata that can't be checked on Windows, and a failure would mean the port isn't released and the new instance can't start.

The new version's migration number is written to the appcast item's `peach:migrationHead`. When Sparkle parses an item, child elements outside the Sparkle namespace are stored in `propertiesDictionary` keyed by qualified name with their text as the value (`SUAppcast.m` lines 60–71 and 205–211). Sparkle only unpacks inside `Autoupdate`, and the host can't get the unpack directory, so it can't read the staging directory directly as Windows does.

Sparkle reopens the app from `Autoupdate` through LaunchServices, without the LaunchAgent's `--data-root` argument and environment variables. When the standalone package starts without arguments, it reads `state/data-root.txt` from the default data directory to find the data root chosen in first-run setup (`settings_file._selected_data_root`). The reopened process isn't managed by launchd until the next login. The exit code for an update-triggered quit is 0, and the menu bar's LaunchAgent specifies `KeepAlive = {SuccessfulExit = false}`, so it won't relaunch the old package during installation.

### 5. Generating and hosting the appcast

1. **Job.** The `sparkle-appcast` job in `release.yml` only runs on version tags when the repository variable `SPARKLE_APPCAST_ENABLED` is `true`, after the GitHub Release is public, using the `release` environment.
2. **Generation.** For each architecture, it downloads this version's DMG and the current online appcast (404 counts as the first time; other errors abort), and uses the official `generate_appcast --ed-key-file - --download-url-prefix <Release download URL> --maximum-versions 5` to read the private key from standard input and append this version's item. The tool mounts the DMG to read the bundled `Info.plist` and writes `sparkle:version`, `sparkle:minimumSystemVersion`, `length`, and `sparkle:edSignature`.
3. **Gate.** `scripts/sparkle_appcast.py annotate` adds the migration number, and `verify` checks that this version's item is unique and higher than all old items, that the download address and size match the actual DMG, that there's a signature and a minimum system version, and that the migration number equals this commit's highest migration number. The signature is checked with the same private key by the official `sign_update --verify`. If any item fails, nothing is uploaded.
4. **Download addresses.** The full DMG and any applicable delta packages each point to assets of the same GitHub Release, consistent with `release_updates` preferring GitHub for the same version. Sparkle reads one address per patch. R2 keeps the same patches as a backup, and the client falls back to the full DMG when applying a patch fails.
5. **Hosting.** The appcast is uploaded to `sparkle/macos-<arch>.xml` on R2, published through `https://downloads.peach.video`, cached for one minute, and downloaded in full from the public entry and checked after upload. The feed lives on our own domain, so changing the storage backend later doesn't require changing installed clients. At the time of writing, the latest version in `downloads.peach.video/releases.json` was v0.50.0, and the GitHub release process doesn't update the DMGs and version index on R2; the appcast job only uploads the appcast, and the R2 credentials it needs have to be configured in GitHub's `release` environment.
6. **Separate architectures.** When an x86_64 package runs under Rosetta on Apple silicon, it keeps getting x86_64 updates, consistent with `release_updates.check` choosing the DMG by `platform.machine()`. `sparkle:hardwareRequirements` from 2.9 isn't used: it can only declare "requires arm64" and can't express "x86_64 only".

### 6. Keeping and injecting the EdDSA private key

1. The maintainer generates the key pair with `generate_keys` from the Sparkle release package and writes the public key into `PUBLIC_ED_KEY`.
2. `generate_keys -x <file>` exports the private key (the base64 of a 32-byte seed), which is stored as the secret `SPARKLE_ED_PRIVATE_KEY` in the GitHub repository's `release` environment, which only allows deployments from `v*` tags; another copy is backed up offline in a password manager, and then the export file is deleted.
3. Only the `sparkle-appcast` job references this secret and passes it to the official tool through standard input, without writing it to disk or logs. Neither the version commit's rehearsal nor the GitGud pipeline holds the private key.
4. Losing the private key means every installed Sparkle client has to reinstall the DMG by hand, so the backup is a hard requirement, not a suggestion.

### 7. How it connects to existing logic

| Location | Current state |
| --- | --- |
| Menu bar **Check for updates** | Handed to Sparkle when enabled; otherwise keeps the version check and system notifications |
| Settings page **Check for updates** | Unchanged: it still shows the download button for the local architecture's DMG. Making it trigger the menu bar's Sparkle needs a request channel between the service process and the menu bar process, plus a page preview, and is left to a separate delivery after enabling |
| `release_updates.check`, `distribution.in_app_update()` | Unchanged: the former still serves the settings page and pre-integration clients, and the latter still only handles Windows `standalone_update` |
| `automatic_updates` | Unchanged: the service process still checks periodically and refreshes the settings page state without sending notifications; the menu bar maps the same preference to Sparkle |
| `scripts/MACOS_DOWNLOADS.md` | Unchanged before enabling. After enabling, it says the command that removes the quarantine attribute is only needed on first install |
| `docs/deploy/OPERATIONS.md`, `docs/REUSE.md` | Register the bundled framework, the enabling steps, and the reasons for choosing it |

### 8. Old client compatibility gate

Following ADR-0120, there are two kinds of installed clients here:

1. **Pre-integration clients** only read `Peach-<version>-macos-<arch>.dmg` from `releases.json` and the GitHub API and offer a download button. The DMG file name and the `releases.json` fields stay unchanged; the user installs the first version carrying the public key by hand once.
2. **Post-integration clients** have the feed address and public key hard-coded in the package. The gate in section 5 ensures the appcast is only uploaded after the signature, version, download address, and migration number have all been checked; unit tests cover the same criteria with a synthesized appcast and DMG.
3. When a batch of Sparkle clients needs to be dropped, declare it explicitly with the appcast's `sparkle:minimumAutoupdateVersion` or `sparkle:minimumUpdateVersion`, and state the manual upgrade method in the changelog, serving the same purpose as `OLDEST_CLIENT`.

## Steps that need user authorization or decisions

Authorized and completed by the maintainer on 2026-11-02:

1. Generate the EdDSA key pair. The official `generate_keys` stores the private key in the login keychain, which can't be unlocked over SSH, so `cryptography` was used to generate it in the same format (the base64 of a 32-byte seed); the private key was written through standard input into the secret of the GitHub `release` environment, and another copy kept in a file on the maintainer's Mac for importing into the keychain and offline backup. Signatures produced with this private key by the official `sign_update` verify with the public key, so the format matches.
2. Create the GitHub `release` environment, allowing deployments only from `v*` tags; write the variable `PEACH_R2_BUCKET`.
3. Write the public key into `PUBLIC_ED_KEY`.

Still to be done:

1. The three R2 credentials. The variables with the same names on GitGud are hidden variables whose values can't be read back, so the maintainer needs to create or obtain them in Cloudflare and write them into the `release` environment.
2. Once the credentials are in place, set the repository variable `SPARKLE_APPCAST_ENABLED` to `true`. Without an appcast, clients with Sparkle enabled report that the update source is unavailable when checking for updates.
3. Complete the acceptance in the next section on a real machine with the first version carrying the public key.

## Evidence not obtained

The following items only have source reading or documentation as a basis and must be accepted on a real machine:

- **App Management protection.** When an ad-hoc signed `Autoupdate` without a Team ID replaces a `Peach.app` that's also ad-hoc, whether macOS 13, 14, 15, and 26 block it or show the "wants to manage other apps" notification: not obtained. If it's blocked, the user has to allow it once in **System Settings > Privacy & Security > App Management**, and whether the permission persists across versions needs confirming.
- **Gatekeeper and `gktool scan`.** Whether an unquarantined ad-hoc package can launch directly after replacement on macOS 15 and 26, and what `gktool scan` returns for ad-hoc packages: not obtained.
- **Actual calls to the pyobjc delegate.** Whether arguments and return values are marshaled correctly when Sparkle calls delegate methods with default signatures, and how Sparkle's interface behaves after `bestValidUpdateInAppcast:forUpdater:` returns an empty item: not obtained. macOS CI only checks the type declarations of BOOL methods.
- **`generate_appcast` keeping old items.** When the update directory only contains this version's DMG, whether old items and the `peach:migrationHead` added to them are kept as is: not obtained. Losing old items doesn't affect updates, only version history.
- **Install location permissions.** Sparkle's authorization flow when the app isn't in a location the current user can write to (for example, dragged into **Applications** by another administrator): not obtained.

## Rejected alternatives

- **Copy Windows: write our own DMG download, mount, replace, and restart.** This contradicts the premise of "each platform uses its most mature solution". Sparkle already handles replacement timing, atomic swaps, the quarantine attribute, downgrade protection, and signature verification, and writing our own would only repeat these boundaries.
- **Do Developer ID signing and notarization first, then integrate Sparkle.** This would remove the two unknowns of App Management and the quarantine attribute, but needs a paid developer account and the notarization process. It isn't mutually exclusive with Sparkle: as long as the EdDSA private key stays the same, switching from ad-hoc to Developer ID later doesn't affect installed clients, so it isn't a prerequisite.
- **Compute EdDSA signatures in Python on ubuntu and build the appcast ourselves.** This would reuse the existing Linux release job, but would require reimplementing the package reading and signing the official tools already have, and declaring a new dependency for importing `cryptography` directly. The official tools only need a macOS job that runs on tags, so the official tools were chosen, with Python only handling Peach's own constraints.
- **Merge both architectures into one appcast and distinguish them with `sparkle:hardwareRequirements`.** That element can only require arm64 and can't express "x86_64 only"; two separate appcasts are more direct and also match the DMGs named by architecture.
- **Ship a separate ZIP as the update package.** Sparkle supports DMGs, and reusing the existing DMGs doesn't add artifacts or release bucket usage. Delta packages need to be generated with `BinaryDelta` on macOS, and the size benefit is left for later evaluation.
- **Turn on automatic download and install on quit.** A downloaded version would be installed silently when the user quits Peach, with no confirmation step; task protection and stopping the service would all be squeezed into the quit path, and real-machine behavior was also not obtained. The first version only does manually confirmed installation.

## Consequences

- Once enabled, macOS users can complete updates from the menu bar and only run the command that removes the quarantine attribute once, at first install; the settings page still offers the DMG download button until the page integration is delivered separately.
- The release process gains a macOS job that only runs on tags and a feed address that stays valid for the long term; R2 credentials have to be configured in GitHub.
- The EdDSA private key becomes an irreplaceable asset. Changing it requires a new ADR and accepting that all installed clients reinstall by hand.
- Real-machine results for the App Management protection may change how it's rolled out: if macOS blocks self-updates of ad-hoc packages, either document the steps to allow it, or complete Developer ID signing before enabling Sparkle.
