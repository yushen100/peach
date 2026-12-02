<!-- translated-from: docs/zh-CN/guide/SOURCES.md sha256:016288eff170 -->

# Supported sources

**English** · [简体中文](../zh-CN/guide/SOURCES.md)

This document is for people who use Peach. It covers which sites Peach fetches metadata, covers, and sample images from, which sites it asks for each kind of video and in what order, which sites you need to configure first, and what to check and do when a video can't be scraped or has the wrong cover. To connect your own private metadata API, see [Custom metadata sources](CUSTOM_SOURCES.md). For magnet and torrent search, see [Resource search](RESOURCE_SEARCH.md). To write a new source parser, see [Write a source parser](../dev/PARSER_CONTRACT.md). For how the source chain works internally, see [How the source chain works](../dev/SCRAPING_INTERNALS.md).

## Supported sources overview

The "Requirements" column lists what you need to get complete results. Sites marked "None" work out of the box. Every site goes through the "Peach proxy" or the connection mode you choose for that site; see "[Fetching connections and cloud drive reads](#fetching-connections-and-cloud-drive-reads)" below.

### Japanese videos

| Site | Content type | Provides | Requirements |
| --- | --- | --- | --- |
| Studio official sites (the ones amane covers) | Censored | Title, cast, label, release date, cover | None; the amane runtime is set up automatically the first time you use it |
| Prestige, FALENO, DAHLIA | Censored (only their own codes) | Title, cast, label, release date, cover | None |
| r18.dev | Censored | Title, cast, label, series, release date, genres, cover, sample images | None |
| DMM / FANZA | Censored | Title, cast, label, release date, cover, sample images, actress new-release lists | Doesn't need a Japanese exit; the image host can't be reached directly on some carriers (China Mobile), so choose a proxy for it |
| MGStage | Amateur | Title, amateur alias, label, release date, cover, sample images | None |
| 素人系総合 Wiki, av_neme | Amateur | The actress stage name behind an amateur release | None |
| AVBase | Censored, amateur, uncensored | Title, cast, label, release date | None; pauses automatically when a Cloudflare challenge blocks it |
| JavBus | Censored, amateur, uncensored | Title, cast, label, release date, tags, cover | Has an age check; we recommend passing it in your browser and pasting the cookie |
| JavDB | Censored, amateur, uncensored, FC2 | Title, cast, release date, tags, cover URL, actress new-release lists | None; an optional sign-in session is used when a login wall appears. Doesn't accept Japanese exits |
| 一本道 (1pondo) | Uncensored (when the path, file name, or label says 一本道) | Title, description, actress, series, release date, duration, tags, stills | None |
| AVSOX | Uncensored | Title, cast, release date, cover | None |
| FC2 product page | FC2 | Title, description, seller, tags, duration, release date, cover | None |
| FC2CMADB | FC2 | Metadata and original images for removed videos, actress | The actress field needs a cookie or a browser sign-in |
| FC2PPV-DB | FC2 | Actress, seller, release date, tags, leak flag (no cover) | Chrome or Edge on this computer; paste a cookie when there's no browser |
| JAVten | FC2 | Japanese title, tags, seller, duration, release date, cover | Chrome or Edge on this computer; paste a cookie when there's no browser |
| JavArchive | FC2 | Title, rehosted cover; some entries also have tags, release date, and duration | None |

amane also includes FC2Club, FreeJavBT, and AIRAV. You can see them in "Manage → Sources", but the default source chain doesn't ask them.

### Western videos

| Site | Provides | Requirements |
| --- | --- | --- |
| Vixen Media Group (Vixen, Tushy, Tushy Raw, Blacked, Blacked Raw, Deeper, Slayed, Milfy, Wifey) | Title, label, performers, release date, genres, official poster | None; only recognizes file names for these labels |
| StashDB | Scene metadata and covers across labels | API key |
| ThePornDB | Scene and movie metadata, covers | API key |

### People

| Site | Provides | Requirements |
| --- | --- | --- |
| minnano-av | Actress profiles, aliases, agency | None; switches to the local browser to fetch the page when blocked |
| AVWikiDB | Cross-checks actress IDs and profiles | None |
| Instagram | Reads Instagram profiles | Cookie |

For how person names, aliases, and avatars are chosen, see [Names, identity, and codes](../dev/IDENTITY.md) and [Avatars and logos](../dev/AVATARS_AND_LOGOS.md).

## Which sites each kind of video asks

Peach first decides what kind of video it is from the shape of the code (release ID) and local clues (path, file name, registered label), then asks the sites in the table below from left to right. This decision doesn't wait for metadata, so a video that has no metadata yet still gets asked the right site.

| Type | How it's recognized | Asks, in order |
| --- | --- | --- |
| Censored | A regular label code | Studio official sites → r18.dev → DMM / FANZA → AVBase → JavBus → JavDB |
| Amateur | A code with a three-digit prefix (`300MIUM-1239`), or `SIRO`, `STP`, `STN`; also when the local file uses the three-digit-prefix form of the same code (the file for `LUXU-688` is `259LUXU-688.mp4`) | MGStage → 素人系総合 Wiki → av_neme → AVBase → JavBus → JavDB → r18.dev |
| Uncensored | Date-style codes, `HEYZO-1380`, Tokyo-Hot's `n0780` | 一本道 (only when local clues point to 一本道) → AVBase → JavBus → JavDB → AVSOX |
| FC2 | Product numbers that start with `FC2`, and short forms such as `FC-43768` | JavDB → FC2 product page → FC2CMADB → FC2PPV-DB → JAVten → JavArchive |
| Korean MIB | Korean MIB code prefixes | Asks no sites |
| Chinese, Western | The code looks censored, but the path has a Chinese-production marker, or the file name follows a Western site's naming | Doesn't ask code sources; for Western videos, see "How Western videos are looked up" below |
| Code may be misread | The code looks censored, but the file name has only the letter part and no full form of the code (`UWFr85dczsVeysGg.mp4` read as `UWFR-085`) | AVBase → JavBus → JavDB, asked only once |

A few points that are easy to misread:

- **Studio official sites: only the recognized studio is asked.** When the code prefix or local clues point to Prestige, FALENO, or DAHLIA, Peach asks only that site. Codes none of the three recognize go to amane's studio table; if the prefix isn't in the table, Peach sends no request.
- **`ABF`, `ABW`, and `ABP` are censored.** They're Prestige codes and are also sold on MGStage, but they aren't treated as amateur.
- **一本道 needs local clues.** 一本道 and カリビアンコム (Caribbeancom) both use `MMDDYY_nnn` numbering, so the code alone can't tell which studio a video belongs to, and asking the wrong one returns a different video released on the same day. Peach asks the 一本道 official site only when `1pon` or "一本道" appears in the path, file name, or label; otherwise it goes straight to the aggregate indexes.
- **Korean MIB asks no sites at all.** Its codes have the same shape as Japanese codes, and Japanese catalog sites return a different video.
- **FC2 codes with a part suffix aren't asked.** Forms such as `FC2-PPV-3312576-1` don't yield a product number, and applying a compilation cover to every part would give parts with different content the same image.

When Peach stops asking:

- Official sites and publisher-specific sites are asked one at a time. Once the title, cast, label, and release date this video was missing are all filled in, Peach stops.
- The three aggregate indexes, AVBase, JavBus, and JavDB, are asked together. Metadata is applied automatically only when two of them agree, and a cover also needs two image sources that corroborate each other ([ADR-0030](../adr/0030-community-sources-need-cross-checks.md), [ADR-0032](../adr/0032-single-origin-community-covers-and-javbus.md)).
- When only tags or the cover are missing, Peach stops at the first site that provides them.
- When an amateur video is missing its cast, Peach still asks the two identity wikis even if MGStage returned everything: MGStage lists only the amateur alias, and the wikis give the stage name behind it ([ADR-0145](../adr/0145-amateur-chain-asks-the-name-wikis-for-the-cast.md)).
- FC2 asks JavDB first. When fields are incomplete or the cast identity has no local evidence, Peach asks the specialist sites after it ([ADR-0150](../adr/0150-fc2-javdb-first-with-confirmed-cast.md)). FC2 sellers aren't treated as labels.

### How Western videos are looked up

During a scan, Peach reads the supported label, release date, and scene text from the file name. For Vixen Media Group labels, Peach searches the official catalog by title or by a performer's full stage name, filters by label, release date, and local text, and checks the official detail page once there's a single match. File names that contain the full name or full title are more likely to match uniquely. Existing covers and local companion posters come first; Peach downloads a verified official poster only when an image is missing.

After you enter a StashDB or ThePornDB API key in "Manage → Sources → Western titles", Peach can also fetch metadata and covers for other labels, querying the publisher's official site, StashDB, and ThePornDB in that order. ThePornDB also recognizes movie file names in the form "Label - Title (Year)". Queries send only the names and year needed for matching. The label, date, and name must each match uniquely, and the detail must return the same video.

Metadata for Western videos always goes to "Manage → Review" for you to confirm. For videos you already have, you can run "Fill in metadata only", which keeps existing fields and covers. Fetching is also governed by the library's metadata and cover options, the offline check, and the per-run limits. References: [Stash scraping docs](https://docs.stashapp.cc/in-app-manual/scraping/), [StashDB connection docs](https://docs.stashapp.cc/metadata-sources/stash-box-instances/), [ThePornDB API](https://api.theporndb.net/docs).

## What you need to configure

| What to configure | Where | Used for |
| --- | --- | --- |
| Internet connection mode | Settings → Network → Peach proxy | All internet requests, including metadata fetching, covers, avatars, and update checks |
| Connection mode for a single source | Manage → Sources → the source → Connection mode | Choose a direct connection or a proxy for one site, such as the DMM image host |
| JavDB sign-in | Manage → Sources → JavDB → "Sign in on JavDB", or paste or import a cookie; "Check saved sign-in session" checks whether it's still valid | One retry when a background task hits a login wall, and out-of-library detail pages you open |
| JavBus and Instagram cookies | Manage → Sources → the source | The JavBus age check; reading Instagram profiles |
| FC2CMADB sign-in | Manage → Sources → FC2CMADB → "Sign in and connect in browser", or paste a cookie | The actress field for FC2 videos |
| StashDB and ThePornDB API keys | Manage → Sources → Western titles | Cross-label lookups for Western videos |
| Collection browser background mode | Settings → Feeds → Collection browser | Bot checks on FC2PPV-DB, JAVten, and minnano-av |
| Sign-ins for followed sources (SimpCity, F95Zone, FANBOX, Iwara, and others) | Settings → Feeds → Credentials | Follows and subscriptions |
| Whether to use JavDB's watermarked image when there's no other cover | Settings → Feeds → Covers | Off by default |
| Per-run limits on requests, time, and downloads | Settings → Library → Background tasks | The total that one scan-and-fetch run asks of external sources. The run stops at whichever limit comes first, and the next run picks up the rest |
| amane runtime | Manage → Sources → Checks and tools → amane | Built-in sites such as studio official sites and AVSOX; view the built-in sites or reinstall |

You can either paste a cookie or import a cookie file in Netscape format (`.txt`). Peach keeps only entries that belong to that source's domain and haven't expired. It doesn't check whether the sign-in is valid when you save. Cookies and sign-in sessions are stored only in the credentials file on this computer; they don't go into the database and aren't synced.

### Sites that need a local browser

FC2PPV-DB and JAVten sit behind Cloudflare's bot check, so plain HTTP requests can't get in. Peach launches Chrome on the computer that runs it (Edge, opened in InPrivate, only when Chrome isn't installed) and opens the page with a separate browser profile. The check usually passes on its own in a few seconds to twenty-odd seconds. It doesn't need a cookie and doesn't read cookies from your everyday browser.

"Settings → Feeds → Collection browser" has two modes:

- **Keep a window** (default): the window opens off screen and doesn't take focus. When the automatic check fails, you can open the collection browser from the taskbar on the computer that runs Peach and complete the check by hand. If nobody clicks within two minutes, this site is paused for a while and the source chain moves on as usual.
- **No window**: no desktop window is created. When the automatic check fails, this site is paused right away. Some sites reject windowless browsers.

Browser sign-ins you start yourself (JavDB, FC2CMADB, and others) always open on screen. The collection browser quits by itself after ten minutes of inactivity.

When this computer has neither Chrome nor Edge (including Linux without a display, and Docker), these two sites fall back to plain HTTP. In "Manage → Sources", paste the cookie from a browser where you've passed the check, and set this site's connection mode to the same exit that browser uses. An expired cookie is rejected; Peach retries right after you save a new one.

minnano-av only blocks intermittently. Peach starts with plain requests and, when blocked, fetches the same page with the local browser. Once the browser gets a normal page, minnano-av requests on this computer always go through the browser.

## Fetching connections and cloud drive reads

**By default, all internet requests go through the "Peach proxy"** ("Settings → Network → Peach proxy"). This includes Discover pages and video metadata, followed media, covers and avatars, subtitle search, PikPak, update checks and downloads, model downloads, and remote diagnostics. "Sync library" and command-line fetching use the same source and connection settings. amane's built-in sites, online covers, and the local collection browser also connect according to these settings and each site's "Direct" setting. When a source is set to "Direct" in "Manage → Sources", or a custom source has its own connection mode, the source's own setting wins. When the proxy URL includes a username, the collection browser doesn't use it and plain HTTP requests are used instead.

When the connection mode is "Follow system":

- Background requests first read the Peach process's proxy environment variables; if there are none, they read the system proxy address on Windows or macOS. Only browsers run PAC scripts.
- The collection browser uses the system proxy.
- "Direct" can't bypass a TUN proxy at the operating system level.
- The setting applies to new connections. Tasks that are already running and long-lived connections keep the setting they started with.

In-app help search can have its own connection mode under "Peach proxy → Peach website search". It follows the system proxy by default, and you can also choose a direct connection or reuse the Peach proxy. External images that the browser loads directly, external links you open, and website links depend on the browser's own network settings.

Local health checks, LAN services, Torznab indexers you configure yourself, and CloudDrive mounts each use their own network settings; the CloudDrive API and data proxy are managed in the library settings. Network access for external tools such as Git, rclone, and cloudflared is configured in each tool.

**Videos on cloud drives**: probing, previews, the timeline, and playback need to read video data, and the network connection for mount paths is handled by mount tools such as CloudDrive2 and OpenList. The "Read policy" on a Peach directory only limits how much is read in the background and when confirmation is needed; it doesn't change the mount tool's proxy. Fetching video text and covers over the internet uses the source settings above, configured separately from the cloud drive the video is on.

**When there's no internet connection**, a banner appears at the top of every page with a "Check Peach proxy" button. The check runs on the server: it requests two system connectivity-check addresses (`www.msftconnecttest.com` and `captive.apple.com`) using the Peach proxy settings, and counts as online if either returns the expected content. Peach rechecks every ten minutes while online and every minute while offline, and immediately after you save proxy settings.

Peach also checks right before a scan-and-fetch run starts. When it decides it's offline, it doesn't try sources one by one:

- Scanning files, reading media properties and checking for junk, checking companion files, and generating video previews still complete as usual.
- Videos with an NFO get their title, cast, label, and other metadata from the NFO, and local posters are applied as usual. Videos whose file name yields a code wait to be checked against external sources once you're back online.
- Videos without an NFO get only the file name, code, and preview.
- Videos that need the internet are marked with the retryable "Metadata not found: can't reach the internet", and the task ends as partially complete.
- When the connection comes back, Peach automatically starts one "Retry unfinished items" for the most recent run to fill in metadata and covers. Each recovery triggers this only once; if that run hasn't finished yet, Peach waits for the next time it detects it's back online. Read-only devices don't start it automatically. If the retry still fails, retry by hand on the processing card.

The command-line `peach process` doesn't check for being offline and tries sources one by one as usual.

**Source failures are recorded**: the failed stage, code, source, and error reason (with sensitive details removed) are exported with the problem log and scraping diagnostics, and the UI shows a short reason. Not getting a result doesn't mean the site doesn't have it; Peach never records one failure as "this video has no cover".

**Checking a single source**: when you check the DMM or JavBus connection in "Manage → Sources", the result adds a sample video lookup and reports connection, sign-in, no match, and parsing results separately. The sample isn't written to your metadata. "Check all" checks connections only; a working connection doesn't mean the sign-in is valid. The DMM check reports the pages and the HD image server separately.

## Fetching on this computer

"Sync library" fetches automatically along the source chains above. To get an HD cover for a single video, use "Manage → Sources → Checks and tools → HD cover": enter a code from your library and click "Fetch cover". The command-line script `scripts/fetch_jav_covers.py` uses the same logic. On a new computer you don't need to copy anyone's mapping file or cookies. When a successful metadata snapshot exists, Peach uses it directly; when there isn't one, public sources can be queried online.

- **Connection**: cover requests to r18.dev, DMM, Prestige, and MGStage use each source's connection mode, the same as metadata fetching.
- **One at a time**: each request accepts one code that exists in your library, and each task has limits on requests, download size, and duration.
- **Only replaced with something better**: a new image replaces the current cover only if it decodes completely, its dimensions match the probe, and its area is larger. Originals aren't downsampled. The same image isn't downloaded twice within a day.
- **Failures don't delete images**: a failure or rate limit doesn't delete the existing cover. When a site asks you to try again later, Peach remembers that wait time, and later requests respect it too.
- **No resume after restart**: after the program restarts, unfinished cover tasks aren't replayed automatically. Start them again if you need them.

For source browser sign-ins and how cookies are stored, see "[What you need to configure](#what-you-need-to-configure)" above.

## Why a video can't be scraped

Look at the failure reason in the video's details or in Tasks, and compare it with this table:

| What you see | Cause | What to do |
| --- | --- | --- |
| The code is clearly wrong, or the file is treated as a different video | The file name was read as a different code. Names with only a letter part and no full form are asked once under "Code may be misread"; when a creator video's file name is read as a code, Peach doesn't send it to JAV sources | Put the full code in the file name (for example `ABC-123`) and sync again. For code recognition rules, see [Names, identity, and codes](../dev/IDENTITY.md) |
| "Metadata skipped this run", "{site} is paused. Try again in about N min" | This source was rejected and is paused; see "Source pauses" below | Wait for it to recover and retry automatically, or give it a different exit in your proxy |
| "No source has metadata for this video. Won't ask again for 7 days" | Every site asked said it doesn't have it | Peach asks again automatically after 7 days; click "Retry unfinished items now" to ask again right away |
| Korean MIB, Chinese, or Western videos have no metadata from Japanese sources | These videos don't ask Japanese catalog sites | For Western videos, set up StashDB or ThePornDB; edit the others by hand |
| An uncensored 一本道 video didn't ask the official site | The path, file name, and label have no 一本道 clue | Put `1pon` or "一本道" in the folder or file name |
| Metadata went to "Review" instead of being written directly | Only one source provided it, or sources disagreed. It's applied automatically only when two unrelated sources agree ([ADR-0052](../adr/0052-entity-results-land-when-evidence-is-sufficient.md)) | Confirm each item in "Manage → Review" |
| "Metadata not found: can't reach the internet" | No internet connection | Check the Peach proxy; Peach retries once automatically after the connection comes back |
| A run didn't finish fetching | It reached the per-run limit on requests, time, or downloads | The next run continues; you can raise the limits in "Settings → Library → Background tasks" |

### Source pauses

When a site rejects requests (HTTP 403, a bot-check page, an exit-ban page), Peach pauses requests to that source instead of letting every video hit it once:

- The first pause lasts 15 minutes and doubles with each consecutive rejection. JavDB, JavBus, AVBase, FC2PPV-DB, JAVten, minnano-av, and AVWikiDB pause for at most 6 hours; other sources for at most 24 hours. One successful request resets the timer.
- When a site rate-limits (HTTP 429), Peach pauses for the wait time the site gives, or 15 minutes if it gives none.
- When a site rejects the current exit by region, Peach always pauses for 15 minutes without doubling. After you switch to an exit in a region it accepts, it retries soon. JavDB doesn't accept Japanese exits.
- When a JavDB account is temporarily suspended, Peach pauses until the recovery time shown on the page (6 hours if it can't read one, at most 7 days). The account is what's suspended, so switching exits doesn't help.
- During a pause, the video isn't recorded as "not found", and the next run asks again. The maximum time is an upper limit; sites often unblock much sooner.
- When only a 403 status code is available, the cause may be too many requests, a blocked exit, or an expired pasted cookie. The message mentions the cookie only when this request actually sent one.

Background tasks don't use a signed-in account when they ask JavDB by default. Only when they get an explicit login wall do they retry once with the saved session ([ADR-0166](../adr/0166-javdb-background-reads-are-anonymous.md), [ADR-0176](../adr/0176-javdb-attended-login-and-account-fallback.md)). JavDB counts its request quota per exit IP, so Peach goes slowest with it, and several tasks running at once share one queue. When you're blocked, you can switch exits, but don't keep hammering it by rotating nodes during the block.

## Why a cover is missing or wrong

| Situation | Cause |
| --- | --- |
| Every official location has only a "coming soon" placeholder | The video has most likely been taken down |
| Both image sources have an image, but none was applied | The two images don't match, so they aren't the same image and neither is used |
| The applied image comes from only one community image source | When a community source has only one image source, the image is still applied but counts as uncorroborated; a better official image fetched later replaces it |
| JavDB has an image, but it wasn't applied | JavDB images carry a watermark and by default are used only for comparison; you can turn on "Use watermarked JavDB images when there is no other cover" in "Settings → Feeds → Covers" |
| A 一本道 video's cover is landscape | Uncensored studios don't publish jackets; 一本道 has only one 16:9 still |
| An FC2 video has no cover | FC2 covers are files the seller uploads, and they're often deleted after a video is taken down. JavArchive's rehosted images are one quality tier lower and come last. Animated previews aren't used as covers |
| A Korean MIB video has no cover | No Japanese sources are asked |
| The message says the connection failed, not "no image" | Every candidate image failed at the connection, most likely because the DMM image host is unreachable on the current route (common with direct China Mobile connections). Choose a proxy for it in "Manage → Sources → DMM / FANZA"; the resumed run retries |

JavBus video pages require passing an age check first; without a cookie they return only the check page. Pass it in your browser, then paste the cookie into "Manage → Sources → JavBus". For cover framing and cropping rules, see [Cover framing and sidecar contract](../dev/COVER_ARTWORK.md).

## New-release subscriptions and sample images

### Actress new-release subscriptions

A subscription only answers "which codes has she released recently": it pulls codes and video page URLs. Metadata is still fetched along the source chains above, and no files are downloaded.

- **Sources**: JavDB actress pages and DMM actress catalogs. Add one by actress name in "New follow", or click "Subscribe to new releases" on a person page. In the search results, you can select which source pages to use ([ADR-0177](../adr/0177-select-jav-subscription-pages.md)). The DMM catalog needs this actress's DMM or r18.dev performer ID first; actresses whose ID is scraped later are added in the next round ([ADR-0135](../adr/0135-dmm-actress-catalogue-as-second-feed-source.md)).
- **Asking JavDB less**: when the latest fetch of an actress's DMM catalog succeeded, Peach skips her censored JavDB page. JavDB pages marked uncensored are still fetched ([ADR-0167](../adr/0167-less-reliance-on-javdb.md)).
- **Frequency**: set it in "Settings → Feeds → Fetching for follows → Subscription fetch interval". Subscriptions are fetched at staggered times. When a source pause is hit, that round records just one failure, and the other subscriptions are postponed until the pause ends ([ADR-0134](../adr/0134-feed-and-follow-checks-stagger-by-source.md)).
- **Videos not yet released**: JavDB actress pages sort by release date, so pre-order videos show up first and their release date may be later than today.
- **Quiet pages**: an actress often has two JavDB pages, and the page for an old stage name may stay empty for years. Only a page that reports 0 videos counts as having no new releases; if the count isn't 0 but no entries can be read, Peach reports a fetch failure.

### Sample images

The official sample images grouped by code in an actress page's photos ([ADR-0068](../adr/0068-code-sample-images-group-the-photo-tab.md), [ADR-0168](../adr/0168-no-single-source-for-outside-works.md)) come only from the publisher:

- Censored: DMM / FANZA first, then r18.dev if DMM has none.
- Amateur: the MGStage product page.
- FC2, uncensored: there's no official sample image source, so nothing is asked.

The fetch task appears in Tasks as "Sample image fetch". When a metadata snapshot exists, Peach reads the snapshot directly without going online; when a site says it has nothing, Peach doesn't ask again for 7 days. Images aren't downloaded during fetching. The first time someone views one, Peach fetches that image and stores it locally. Images that fail to download show a placeholder and are retried after a day. When the DMM image host is unreachable on the current route, a placeholder also shows.

### Iwara author subscriptions

To subscribe, paste the link to an Iwara author's profile or video list in Subscriptions. The subscription reads the author's videos by publish time and supports checking for updates and fetching older content. Images, playlists, and site-wide video lists aren't part of this source. Entries keep the title, author, time, tags, duration, and cover; entries that need an external player prompt you to open the source page.

- Public videos don't need a sign-in. For videos with access restrictions, connect an Iwara account that has access in "Settings → Feeds → Credentials", and reconnect after the access token expires. Peach doesn't pass browser checks for you.
- During playback, Peach gets a short-lived video URL on demand, at the highest quality by default, and you can switch to other qualities the source offers. Private or deleted videos, site API changes, and rate limits show the specific reason. Running out of older content is a normal end point.
- Only tags Iwara explicitly marks as general tags go into tag filters. Other tag types, such as category and origin, keep their original text and aren't treated as genres.

## Custom sources

To add a site that isn't listed above, or a metadata database you maintain yourself, follow [Custom metadata sources](CUSTOM_SOURCES.md) and add it in "Manage → Sources → Checks and tools".
