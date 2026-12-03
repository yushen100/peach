<!-- translated-from: docs/zh-CN/adr/0093-pikpak-browser-login.md sha256:d19327fa0119 -->

# ADR-0093: PikPak signs in through the browser, and after the web session is taken, only Peach renews it

**English** · [简体中文](../zh-CN/adr/0093-pikpak-browser-login.md)

- Status: Accepted
- Date: 2026-10-02
- Related: ADR-0089, ADR-0052

## Context

PikPak sign-in under ADR-0089 exchanged an account and password for an Android client token, which often required passing human verification and meant handing the password to Peach.
The user asked whether PikPak could just use a session already signed in in the browser, the way userscripts do. Userscripts such as PikPak Assistant read
`credentials_*` from localStorage on the mypikpak.com page, call the API with the access token in it, and leave renewal to the web page itself.

Peach doesn't run inside the web page, so it can't borrow the page's renewal; nor can it read the profile of the user's everyday browser. In addition, every PikPak refresh invalidates the old
refresh token, so one session can have only one refresher. For the evidence, see `docs/reference-snapshots/pikpak-web-session-measured.md`.

## Decision

The main button on the PikPak card in Settings is "Browser sign-in". Peach uses the CDP channel of `browser_transport` to launch an attended browser window,
opens `https://mypikpak.com/drive/`, and brings it to the front. After the user signs in in the window, Peach reads localStorage once per second; when it finds a `credentials_<client_id>` with a refresh
token and an access token, it takes the refresh_token, access_token, expiry time, user id, and device id,
stores them in the `download-pikpak` credential, deletes `credentials_*` from the web page, and closes the window. The implementation is in `src/peach/downloads_pikpak_browser.py`.

**1. Renewal belongs only to Peach.** Once the session is taken, only Peach refreshes it; the window closes as soon as the session is taken, leaving no web page that renews on its own. The web page's
`credentials_*` is deleted twice: immediately after it's read, and again the next time the window is launched, in the first document before the page's scripts run, so the page always starts signed out,
never refreshes with an old token, and Peach never reads an old token back as a new sign-in. The device id `deviceid` is kept, so the next sign-in with the same profile is still
the same device. When Peach's refresh is rejected, it doesn't pop up a window automatically: the reconciliation thread runs in the background with no one watching; the error states "PikPak refused to refresh the web sign-in token"
and prompts you to go back to Settings and click "Browser sign-in", so the user launches it.

**2. A token is bound to the client that issued it.** client_id is read from the suffix of the key name `credentials_<client_id>` (with `@<sub>` removed for multiple accounts),
not hard-coded, and stored in the credential's `client_id` field. `downloads_pikpak.ClientProfile` keeps two sets of constants side by side: Android (with a secret, signed with the current time)
and web (`YUMx5nI8ZU8Ap8pm`; the web configuration has no secret, and signing uses a fixed timestamp from the web bundle). Refresh follows the client in the credential;
refresh requests for the web client don't carry a secret, and the request headers add `X-Client-Id`, `X-Sdk-Version`, and `X-Protocol-Version`. An unrecognized client
can still refresh but signing is refused, with an error prompting you to copy the magnet link and add it manually first. It doesn't guess the secret, and doesn't refresh a web client token with the Android constants.

**3. A persistent profile just for Peach.** The profile lives at `browser-pikpak/` under the credentials root, separate from the profile used for fetching, and doesn't use
InPrivate: the device id needs to stay here so the next sign-in is the same device. The browser comes from `find_browser`, with Chrome first. `_Browser` gains an
`attended` tier: the window opens on screen, without `--inprivate`, and images and fonts aren't blocked.

**4. Account and password sign-in is kept as the second choice.** When a browser is available, it's tucked into a "Sign in with account and password" collapsible section on the card; when this computer has no Chrome or
Edge, it's the only option and is shown expanded. Android token refresh and automatic re-sign-in with a saved password work as before.

**5. Waiting doesn't block the API.** The start endpoint returns immediately, sign-in waits in a background thread, and the page reads the status every two seconds. After 10 minutes, it's recorded as timed out and the window closes;
if the user closes the window (the debugging connection drops or the browser process exits), it's recorded as canceled; "Cancel" on the page returns immediately, and the background thread closes the window afterward. Clicking start again while already waiting
doesn't open a second window. The three endpoints only allow the local computer, and write endpoints additionally check same-origin.

Tokens don't go into URLs, logs, the ledger, or response bodies; logs and errors only write key names.

## Rejected alternatives

- **Read the profile or cookies of the user's everyday browser.** This would touch the user's sessions on other sites, and the browser's runtime files are locked as well.
- **Install a userscript or extension that pushes the token to Peach.** The web page and Peach would take turns refreshing, invalidating each other's refresh tokens;
  it would also require the user to install an extra extension.
- **Let the web page keep renewing, and have Peach borrow the token from the page each time.** This would require keeping a browser window open all the time.
- **Use an InPrivate window.** Every time would be a new device, PikPak would ask for human verification more often, and the device count would grow.
- **After getting the web token, refresh it with the Android client instead.** A token is bound to the client that issued it, and the server would refuse.

## Consequences

- When PikPak republishes its web page, the signing salt table and fixed timestamp may change. Error messages report "sign-in expired" separately from "the web constants may have been updated";
  the latter requires gathering evidence again and updating `ClientProfile`.
- Whether the server accepts refreshes from the web client without a secret hasn't been verified with a real account, and is listed as a launch acceptance item.
- A persistent Edge profile may show an account sync prompt the first time it opens; the user can just close it.
- The sign-in window uses Peach's own profile, so the user needs to sign in there once; sign-ins in the everyday browser don't carry over automatically.
