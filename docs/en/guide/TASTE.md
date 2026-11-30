<!-- translated-from: docs/guide/TASTE.md sha256:aedcd65d24f9 -->

# Taste

This document is for people who use Peach. It covers which records the **Taste** page uses to analyze your preferences: watching and ratings in Peach, browser history and bookmarks, browsing records from the userscript, and active downloads and follows. It also covers how to add and remove these data sources, and which websites' records count. For how Discover uses taste for recommendations, see [JAV discovery and Wanted](JAV_DISCOVERY.md#how-recommendations-are-calculated).

All browsing records, bookmarks, and preference scores are stored only in the private history database on your computer. They aren't written to the collection database and never mark any person or label profile as confirmed. Taste analysis uses rule-based parsing and statistics, not an LLM.

## Where taste evidence comes from

From weakest to strongest:

| Evidence | Source |
| --- | --- |
| Collection | Videos already imported |
| Browsing | Browser history, bookmarks, and browsing records from the userscript; counted by day |
| Active downloads | Videos submitted with "Add to Peach collection" in the userscript (submissions from batch backfill scripts don't count) |
| Follows, repeated downloads | Active follows in Peach; downloading a third video of the same actress ranks the same as a follow |
| Watching and feedback | Playback, likes, ratings, and so on |

- Browsing and downloads count toward the actress. If the video is already imported, downloads also count toward the label and series.
- Preferences cover performers, creators, content tags, labels, series, release era, and duration. Repeat visits are deduplicated by subject and date.
- Technical tags, duration tags, and videos marked "Dislike" don't provide positive preference. Plot tags (such as drama, forced-scenario plot, cuckold/NTR, infidelity, teacher-student, incest, groping, voyeur/hidden camera, drunk, drugged, leaked, virgin setting, and fantasy plot) appearing in videos you watched are only coincidence and don't count as taste features. Costume, play-style, and character-type tags count as usual.
- When you have several preferences, the others don't lower a video's match score against the preference it matches.

Browsing records can't prove purchases, platform favorites, or follows, and they don't include page content or time spent on the page. Follows on external platforms must come from files you export or from an authorized connection. Peach doesn't infer a following list from visits to a `following` page.

## Manage data sources

Browsers and imported files are both managed under **Data sources** on the **Taste** page, with one card per source.

- **Read browser history**: Reads browsing history and bookmarks on the computer running Peach. Common Chromium-based and Firefox-based browsers are discovered automatically; see the table below for the scope.
- **Add browser**: For portable versions, custom installation locations, or custom Firefox profiles, add the profile directory or history file manually. The profile directory can contain the history file directly or have one extra level of profile subdirectories. The file format is identified by its database structure, regardless of the browser name or file name.
- **Import history file**, **Import bookmarks file**: If the records are on another device, export the files and import them under **More ways to get browsing history**. Bookmark files can be Netscape HTML exported by a browser or Chromium's `Bookmarks` JSON. For Safari and other browsers, export HTML first and then import it.

A few rules:

- History and bookmarks read locally go to the card of the corresponding browser. Cards for imported files are labeled "Imported file".
- You can stop and resume reading on a browser card. Records already imported are kept while it is stopped.
- If a history file is locked by the browser, you are asked to quit the browser and read again; other data is imported as usual. A damaged profile doesn't affect the others.
- Deleting a browser source removes the history and bookmarks it imported and stops automatic discovery and reading. The browser's original files are kept, and you can connect it again later with **Add browser**.
- Removing an imported-file source deletes only the imported records. The uploaded original file is kept.

### Automatically discovered browsers

| Platform | Discovered automatically |
| --- | --- |
| Windows | Chrome, Chromium, Edge, Firefox, Zen, Aside, Brave, Vivaldi, Opera, Opera GX, 115 Browser, QQ Browser, 360 Secure Browser (360 安全), 360 Speed Browser (360 极速), 360 Speed Browser X (360 极速 X), Sogou Browser (new version), 2345 Explorer, Maxthon |
| macOS | Chrome, Edge, Firefox, Zen, Aside, Brave, Vivaldi, Opera, Opera GX, Safari |
| Linux | Chrome, Chromium, Edge, Firefox, Brave, Vivaldi, Opera; also the default directories for Chrome Flatpak, Firefox Flatpak, and Snap |

On Windows, browsers are found through the current device's `APPDATA` and `LOCALAPPDATA`; on Linux, through `XDG_CONFIG_HOME`.

Data source cards show a brand icon based on the browser name, covering all automatically discovered browsers and common manual sources. The icons ship with the app, and their sources are recorded in `resources/browser-icons/manifest.json`; the page doesn't request icons from third parties. If the name doesn't match or the icon fails to load, a generic browser icon is shown. Having an icon doesn't mean the browser's history format is supported.

### Where to find the profile directory when adding manually

- **Chrome, Chromium**: Follow the [official documentation](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/user_data_dir.md) and the "Profile Path" in `chrome://version`. A location set with `--user-data-dir` must be added manually.
- **Firefox**: Find the profile root directory in `about:profiles` and add it manually. Peach looks only in the default profile location. It doesn't parse external locations recorded in [`profiles.ini`](https://github.com/mozilla-firefox/firefox/blob/main/toolkit/profile/nsToolkitProfileService.cpp) or the newer [Profile Groups](https://github.com/mozilla-firefox/firefox/blob/main/toolkit/profile/ProfilesDatastoreService.sys.mjs).
- **Opera**: View the profile directory at `opera:about/`. See the [official help](https://help.opera.com/en/latest/crashes-and-issues/).
- **115 Browser**: The default profile directory is `%LOCALAPPDATA%\115Chrome\User Data`, and web history may be stored in `HistoryEx`. Peach reads only its web visits table; download records don't count toward taste. The [official 115 download troubleshooting note](https://115.com/115115/T344887.html) also mentions this file, but it contains more than download records.
- **QQ Browser, 360 Speed Browser, 360 Speed Browser X, Sogou Browser (new version)**: Read as Chromium web history. For default directories, see [HackBrowserData's Windows browser directories](https://github.com/moonD4rk/HackBrowserData/blob/master/browser/browser_windows.go); for 360 Secure Browser, also see the [official community note](https://bbs.360.cn/archiver/tid-15857311.html). Custom installation locations must be added manually.
- **2345 Explorer**: `%LOCALAPPDATA%\2345Explorer\User Data`, based on the [official help](https://ie.2345.cc/help/v7/help_scj.htm). The history file must still use a supported database structure.
- **Maxthon**: Peach looks in both `%LOCALAPPDATA%\Maxthon\User Data` and `%LOCALAPPDATA%\Maxthon\Application\User Data`. For the former, see the [Winapp2 maintained source](https://github.com/MoscaDotTo/Winapp2/blob/master/Non-CCleaner/Winapp2.ini); for the latter, see the [official community](https://forum.maxthon.com/d/6744-aimax--cant-turn-off/5). An [official reply](https://forum.maxthon.com/d/3314-restore-last-visit-page-after-update-) confirms that the history file is `History`. The proprietary `.dat` files of older versions aren't supported.
- **UC Browser**: [Autopsy's directory rules](https://github.com/sleuthkit/autopsy/blob/develop/RecentActivity/src/org/sleuthkit/autopsy/recentactivity/Chromium.java) show that its profile directory and file name suffixes differ from standard Chromium, so it isn't discovered automatically. You can select the history file manually, and it is validated against its actual format.

Unsupported format: the old Sogou Browser's `HistoryUrl3.db` is a proprietary format whose table structure differs from the standard web visits table (see the [forensic study](https://www.huorong.cn/document/tech/vir_report/805)), so it can't be read as Chromium.

## Bookmarks

Bookmarks are collected along with **Read browser history**: Chromium's `Bookmarks`, and `places.sqlite` for Firefox and Zen. You can also import them with **Import bookmarks file**.

- Only the URL, title, and date added are saved. The pages bookmarks point to aren't visited.
- Bookmarks are a separate "Browser bookmarks" evidence type used in tag, creator, and person analysis. The same URL counts only once across sources, and bookmarks don't count toward visit counts or active time. The Taste page shows browsing counts and bookmark counts separately.
- After a successful local read, bookmarks are updated per source: bookmarks deleted in the browser no longer count. If a read fails, the previous result is kept.
- Time ranges are based on when a bookmark was added. Bookmarks without a valid date appear only under **All time**.

## Browsing records from the userscript

When you use the userscript from [Add JAV from browser](JAV_BROWSER.md), you can have Peach record which video pages and actress pages you viewed on JAV sites. These records count as browsing evidence, the same as browser history, but they aren't cleared when you clear your browser.

- **The switch is in the userscript**: In the userscript settings, select "Record browsing". It is off by default. Peach itself has no switch. After you turn it off, nothing new is recorded, and what was already recorded is kept.
- **What is recorded**: Each lookup from a video's floating card or an actress page is recorded once, with the page type (video or actress page), the code or actress page URL, the site, the URL, the performer names this computer recognized at the time, and the time. Batch lookups from the list panel, task progress, and adding downloads don't count as browsing.
- **Deduplication**: Looking up the same video or actress page again within 30 minutes (refreshing, tracking progress) counts only once.
- **How it is scored**: It is merged with browser history by day, taking the larger of the two for the same day. If a video isn't imported yet, the performer names in the record are used to find the actress. If this computer had no performer data at the time, the visit keeps only the code and doesn't reach the actress dimension, and it isn't backfilled when the data becomes available later. Pages for the same actress on different sites are recorded separately and merged by name when scoring.
- **Where it is stored**: `sources/taste-history/browsing.sqlite` in the data directory, in the same directory as browser history but stored separately. The page has no way to clear it; to clear it, delete this file.
- Recording failures are only written to the log and don't affect the script's lookup results.

For the decision, see [ADR-0164](../../adr/0164-userscript-browsing-as-taste-evidence.md).

## Which websites' records count

| Source | Scope | Information used |
| --- | --- | --- |
| Adult video catalogs | DMM/FANZA adult domains, MGS, JavDB, JavBus, JavLibrary, label websites, and others | Search terms, tags in paths, and known person and label names |
| Video, image gallery, comic, audio, and creator sources | Rule34, Gelbooru, NHentai, Hitomi, OnlyFans, Fansly, Kemono, Coomer, and common video and live-streaming sources | Tags, search terms, accounts, and known person links |
| Mixed-content platforms | X/Twitter, Instagram, YouTube, Reddit, Bluesky, Tumblr, Pixiv, Patreon, FANBOX, Fantia | Registered person links and active follows in Peach; known person names and explicit adult markers are used only as clues |
| Mixed distribution platforms | The FANZA section of DMM.com, the adult section of DLsite | Only URLs in the adult sections; visits to the general business don't count |
| Personal websites | URLs registered in person profiles | Exact pages or the official root domain; adult status isn't guessed from unknown domains |

- The domain list only means Peach recognizes these websites. It doesn't mean a website is currently reachable, and it doesn't cover all adult websites. A registered domain also doesn't mean subject matter can be extracted from every kind of video details URL.
- Unknown domains aren't classified by name. If a page title has a clear adult context, clues are extracted only from that one visit, and the whole site isn't treated as an adult source. Unknown adult accounts are used only as clues, and no profiles are created automatically.
- Excluded tags in Rule34 searches don't produce positive preferences, and platform control terms aren't treated as content tags. For DMM/FANZA's service relationship, see [FANZA help](https://support.dmm.co.jp/digital); for Rule34 tag semantics, see the [site's tag guide](https://rule34.xxx/index.php?page=help&topic=post).

## How taste is calculated

History and bookmarks are parsed together by title and URL:

- URLs provide search terms, tag paths, and accounts on profile pages. Titles are scanned against Chinese, English, and Japanese content vocabularies to extract subject matter, and people are recognized by registered canonical names and aliases.
- Synonymous tags in the same record count only once. The vocabulary uses the longest match, English is matched on word boundaries, and abbreviations and single characters aren't used when scanning titles.
- Details URLs that only have a video code can also provide evidence from the title. Ordinary websites still need an adult context or a linked account; Peach doesn't infer taste from every web page title.
- If there is no title and the URL only contains a code, the subject matter is recorded as not obtained. Peach doesn't fetch pages one by one to fill in subject matter.
- Title evidence for labels and series is used in Discover recommendations. The label and series rankings on the Taste page show only evidence from within Peach.

The browser ranking is sorted by signal count. The combined score is the Peach behavior score plus `2 × log₂(1 + browser signal count)`. In Discover recommendations, preference strength for each person, label, and series is weighted from watch feedback, the collection, browsing days, bookmarks, and follows, mapped to 0–1, and then matched against video features while keeping the recommendations diverse.

## Limits

- Browser databases are read from a consistent snapshot before parsing. If Chrome's optional visit duration or Firefox's optional description and preview image are missing, reading continues as usual.
- Raw URLs and titles are saved only in the local private history database. They don't appear in API responses or review reports.
- Directory support doesn't mean it has been tested on the current version of every browser.
