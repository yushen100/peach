<!-- translated-from: docs/zh-CN/guide/EXTERNAL_PLAYERS.md sha256:14dba9c089e9 -->

# External players and VR

**English** · [简体中文](../zh-CN/guide/EXTERNAL_PLAYERS.md)

This document is for people who want to watch their Peach collection in a local player, a phone player, or a VR player. It covers how to open an external player from a video's details, which players report watch progress back, and how to use the stream URL and M3U. The last section covers playback speed, rotation, and picture-in-picture in the web player. For transcoding and playback settings, see [Operations](../deploy/OPERATIONS.md#playback-and-transcoding).

## Local players

On the Windows or macOS computer running Peach, open a video's details. At the top of the details, choose **System default player** or a detected player, then click **Open** on the same row. The player opens the original media file directly, and web playback pauses once the player opens successfully.

| System | Players detected |
| --- | --- |
| Windows | PotPlayer, VLC, and mpv in PATH and common installation directories |
| macOS | IINA, VLC, and mpv in the system and user Applications folders |

- The menu lists only programs that the current deployment supports and that are detected as installed, plus the system default player. Your choice is saved in the current browser.
- Opening locally works only when you access the web page directly on the computer running Peach. It is rejected through a reverse proxy or from another device. Docker and headless deployments don't launch apps on the host or in the container.
- Peach opens only this video's files in the library. The web page can't specify an arbitrary program or file path.
- STRM items and videos on SMB shares connected directly to Peach use network playback, even on the computer running Peach. You can use a client player link, an M3U playlist, or the stream URL. If a saved local player has a corresponding link scheme, Peach selects it automatically.

The same selector also offers the stream URL and an M3U playlist for Docker and remote access; see [Network playback](#network-playback). On Windows, after you download the M3U, you can open it with the system default player or choose a player with the system's "Open with". The player must support the media format, network URLs, and the Peach certificate.

## Watch progress reporting

When you open a video from its details in mpv or VLC (Windows), or in IINA or mpv (macOS), Peach tracks that playback and writes it to the same watch history as the web player: play count, last played time, total watch time, number of seeks, and the position reached. Playing to the end marks the video as watched. Peach writes every 30 seconds and once when the player exits. The system default player and PotPlayer don't report progress.

- Tracking ends when the player exits, disconnects, switches to another file, mpv goes idle, or VLC stops. If playback stops less than 3 seconds from the end, or mpv reports the file finished, it is recorded as watched.
- Up to 4 players can be tracked at the same time, each for up to 12 hours. If Peach can't connect to the player's progress interface within 15 seconds of launch, it gives up.
- If the connection fails, a read fails, or the player exits abnormally, nothing is recorded and no message appears; the part already watched is still written. Before Peach shuts down, it writes the playback it is tracking.
- If VLC has "Allow only one instance" turned on and is already running, the new file goes to the existing window, and that playback isn't recorded.

Details, Following, the mini player, the video wall, and immersive playback share the resume position stored in the current browser. The position from the watch history is used only when there is no local record. For videos you have watched in this browser, positions written by an external player don't change the web resume point.

## Network playback

For videos stored locally or on a mounted drive, the details share one row with a player selector and an **Open** button. Choose a network playback option, then click **Open** to generate a time-limited link:

| Option | How to use it |
| --- | --- |
| M3U playlist | Download the `.m3u` and open it in an external player that supports network URLs |
| Stream URL / VR | Generates and shows the URL for VR and other players to copy |
| Players listed by platform | Hands the same time-limited URL to a player on this device through a link scheme |

On phones, tablets, and remotely accessed computers, the menu uses the platform reported by the browser and lists a few more players that a link can launch. On the computer running Peach, a detected player with the same name is listed only once, as the local entry.

| Platform | Players and link format |
| --- | --- |
| Android | System player chooser, VLC, MX Player: `intent://<host/path?query>#Intent;scheme=https;type=video/*;package=…;end` |
| iOS / iPadOS | VLC (`vlc-x-callback://x-callback-url/stream?url=…`), Infuse (`infuse://x-callback-url/play?url=…`), nPlayer (`nplayer-<URL>`) |
| macOS | IINA (`iina://weblink?url=…`), VLC (`vlc://<URL>`), Infuse |
| Windows | PotPlayer (`potplayer://<URL>`), VLC (`vlc://<URL>`) |
| Linux | VLC (`vlc://<URL>`) |

Browsers don't report whether a link was handled: if the player isn't installed, clicking does nothing. The stream URL is still shown, and you can copy it to another player. `vlc://` requires VLC to have registered that scheme, which the default Windows installation doesn't always do. Players launched through a link don't report watch progress.

Requirements and limits:

- The other device must be able to reach the current Peach address. A URL generated while you opened Peach at `localhost` on a computer can't be reached from a phone.
- The URL is built from the address you used to open Peach. When you access Peach through a Cloudflare tunnel, the M3U contains the tunnel address.
- If HTTPS uses Peach's self-signed certificate, the external device must also trust that certificate. See [Network access](../deploy/NETWORK_ACCESS.md).
- Playback links are valid for 6 hours and stop working when Peach restarts. A link can read only the selected video and contains no local drive paths or long-term sign-in credentials.
- The original file is streamed, with HTTP Range support for seeking. Decoding capabilities and VR projection are up to the external player.
- Generating a link and opening a player don't count as watch history, and they don't prove the player has started playing.
- Player programs don't ship with Peach. Install them yourself.

## Playback speed, rotation, and picture-in-picture in the web player

### Temporary speed-up from the keyboard

While a video is playing, hold the Right Arrow key for about 350 milliseconds to switch to a temporary 2x speed. Release it to return to the speed you had before. If the original speed was above 2x, it stays at the original speed. A short press of Right Arrow skips forward once on release, using your seek-step setting. Holding the key doesn't keep skipping, and it doesn't change your saved speed preference.

The temporary speed ends when you pause, switch videos, close the player, hide the page, or the window loses focus. Text inputs, menus, and the volume slider keep their own keyboard behavior. This works the same in details, the mini player, and immersive playback. The separate system picture-in-picture window isn't guaranteed to pass keys to the web page.

### Rotation

On phones and tablets, when you tap full screen, the player requests landscape orientation if the browser allows it. When you exit full screen or close the player, it releases the orientation lock and restores the system orientation setting. Normal in-page playback and theater mode don't lock orientation. If the browser doesn't support or refuses the orientation lock, you can still play in full screen and rotate the device yourself. The landscape request doesn't crop the video and isn't saved as this video's rotation setting.

The player's **Settings → Rotation** offers 0°, 90°, 180°, and 270°; 0° restores the original orientation. The picture keeps its aspect ratio and fits the player, and the control bar stays upright. It keeps fitting when you switch quality, theater mode, or full screen. Rotation affects only the picture on the web page. It doesn't modify the media file or external player settings.

Rotation, playback speed, subtitle selection, and subtitle appearance are saved on the server per video and shared by details, the mini player, and immersive playback. They are restored after you refresh, reopen, or switch browsers. Setting 0°, normal speed, or subtitles off is also saved, and each video is independent. These settings and subtitle content are stored in `state/player-subtitles/<video ID>/` in the data directory, the same on Windows, macOS, and Docker; with Docker, the data directory needs a persistent mount. Saving these settings doesn't modify the library database. A subtitle appearance already saved in the browser is used as the initial value for videos that don't have an appearance record yet.

### Picture-in-picture

The picture-in-picture button is always shown in browsers that support it, and it is unavailable while media is loading. If the browser explicitly refuses picture-in-picture, the button stays and shows why it is unavailable. Even when a browser declares support, the system window isn't guaranteed to be created; for the limits, see [Picture-in-Picture API](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestPictureInPicture).
