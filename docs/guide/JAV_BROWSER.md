<!-- translated-from: docs/zh-CN/guide/JAV_BROWSER.md sha256:009ee58b8eb2 -->

# Add JAV from browser

**English** · [简体中文](../zh-CN/guide/JAV_BROWSER.md)

This document is for people who browse videos in a web browser and want to add them to Peach in one click. After you install and pair the Peach userscript, click **Add to Peach collection** (加入 Peach 馆藏) on a video details page of a supported site. Peach searches for magnet links by code (release ID), automatically picks a full-video resource confirmed to belong to that code, and submits it to the default download channel. When the file finishes downloading, the existing download flow registers it, fills in metadata, and organizes it.

The userscript's interface is in Chinese only. This page gives each userscript label in English, with the original Chinese in parentheses the first time it appears, so you can find it on the page.

Not covered here: how to configure indexers (see [Resource search configuration](RESOURCE_SEARCH.md)), how to configure cloud drive offline downloads (see [CloudDrive configuration and tuning](CLOUDDRIVE.md)), how to configure a local downloader (see [Local download](LOCAL_DOWNLOAD.md)), and how to use the Wanted list (see [JAV discovery and Wanted](JAV_DISCOVERY.md)). The API description for script developers is in [API reference](../dev/API.md).

## Before you start

- Run Peach on a device that is allowed to modify the database. Read-only devices don't accept adds from the browser.
- Set up at least one download channel and fill in its target directory:
  - Cloud download: add a cloud drive library, and configure the cloud download account, target directory, and mount path. Cloud drives connected through CloudDrive2 are filtered by the cloud download capability that each directory reports; PikPak can also be connected directly. Cloud drives such as 光鸭 (Guangya) appear in the list only if the current connector confirms they support cloud download.
  - Local download: configure qBittorrent. See [Local download](LOCAL_DOWNLOAD.md).
- Install a userscript manager that supports the GM API in your browser. Follow the [official Tampermonkey installation and browser instructions](https://www.tampermonkey.net/).

CloudDrive2 reports separately for each cloud drive whether it can submit cloud downloads and whether it can manage offline tasks. For drives that can manage tasks, progress is tracked in the task list. For drives that can only submit, Peach waits for the file to appear in the target directory; to cancel, do it in the cloud drive itself, because Peach doesn't show a remote cancel button.

## Install and pair

1. On the computer running Peach, open **Settings → Downloads → Add JAV from browser**.
2. Click **Install Peach userscript** to have the userscript manager install the script bundled with the current Peach. The public install page is on [Sleazy](https://sleazyfork.org/zh-CN/scripts/600821).
3. Choose the default download channel, click **Enable and generate token**, then click **Copy pairing info**. The token is shown only once, right after it is generated. If you leave the page, use **Update channel and token** to generate a new one.
4. Open a supported site, click **Configure Peach** (配置 Peach) or the settings button in the lower-right corner, paste the pairing info into **Peach URL** (Peach 地址) (the URL and token are filled in automatically), and save the settings. You can also open the settings panel from the script menu with **Configure Peach URL and token** (配置 Peach 地址与令牌) and fill in the URL and token separately.
5. Allow the userscript manager to connect to your Peach URL.

URL requirements:

- The browser must trust Peach's HTTPS certificate. HTTP is allowed only for loopback addresses (`127.0.0.1`, `localhost`).
- When you use the script on another device, enter a Peach HTTPS URL that device can reach.

After pairing, **Peach userscript** in Settings shows the detection result:

| Status | Meaning |
| --- | --- |
| Connected | The script has saved pairing for the current URL. Whether the token is valid and the service is reachable is shown by the status check on the site page |
| Not paired | The script is installed but hasn't saved pairing for the current URL |
| Update available, Update required | A new version exists. "Update required" means the current version is below the minimum version Peach requires |
| Not detected | No response from the script: the script is disabled, the userscript manager doesn't have permission to access the current Peach site, or the script version is too old |

If you leave the token empty in the settings panel, the saved token is kept. When you change the URL, you must enter the token again. Importing pairing info only fills in the form; it takes effect after you click **Save settings** (保存设置).

## Add a video and check progress

1. Open a video details page and click **Add to Peach collection**.
2. The script's progress bar shows five stages in order: queued, searching, downloading, importing, and organizing. Completed stages are checked, the current stage is highlighted, and specific states such as **Submitting to cloud drive** (提交网盘) and **File accessible** (文件可访问) are shown. The cloud drive percentage belongs only to the downloading stage.
3. After submission, check the progress of downloading and post-import organizing in **Tasks** in Peach.

A few rules:

- If the collection already has the code, the script shows **This code is already in your collection** (馆藏已有该番号影片), and the button changes to **Already in collection** (已有该影片). If a task for the same code is already in progress, that task is reused instead of adding another.
- You can close the source page while the search runs; Peach keeps the queue. If Peach restarts, unfinished searches continue. After submission, the script refreshes the status automatically for up to one hour.
- The floating card's title bar can collapse the details or shrink to a small Peach ball in the lower-right corner. Clicking the ball only expands it and checks existing tasks; it doesn't add the video again.
- A network timeout doesn't mean the download failed, and the script doesn't add the video again automatically. Check the status first, and decide whether to retry after you confirm the server's result.

### No resource found and automatic magnet switching

Peach queries four magnet sources directly, manko.fun, JavDB, sukebei, and JavBus, and then adds results from the indexers you configured.

- A code is recorded as **No resource found** (未找到资源) only when all four sources have answered (a site that doesn't have the code also counts as an answer) and there is still no downloadable magnet link.
- If some source couldn't be queried (it requires sign-in, is cooling down, or the connection failed) and there are no usable results, the code isn't recorded as not found. Peach retries automatically according to the source's cooldown and intervals of 1 minute, 5 minutes, and 30 minutes, and the status names the sources that couldn't be queried. After three attempts, it is recorded as failed.
- If **Add to Wanted when nothing is found** under **Downloads → Add JAV from browser** is on (it is on by default), codes with no magnet links found are added to the JAV Wanted list, and this search counts as one search attempt. Codes already in the collection are skipped. For scheduled searches of the Wanted list, see [JAV discovery and Wanted](JAV_DISCOVERY.md#wanted).

Failures are handled in two ways:

| Failure reason | Handling |
| --- | --- |
| Magnet problem: rejected by the cloud drive, invalid link, no download source, content mismatch, blocked by the cloud drive | Peach switches magnets automatically: it skips the ones that already failed, takes the next one after all sources are checked, and switches automatically up to 3 times. After that, you can click **Try another magnet** (换一个磁力) to continue |
| Cloud drive problem: configuration or sign-in, quota, network, the file didn't appear in the target directory | First check the cloud drive in Peach, then click **Retry adding to Peach collection** (重试加入 Peach 馆藏). The retry uses the same magnet link |

When there are no more magnet links to switch to, the script shows **No resource found**. You can search manually or choose another version in Peach's cloud download dialog.

### Automatic retries

When searching or post-import processing hits a recoverable problem (network timeout, temporary source error, offline mount, file in use), Peach retries automatically in the background, up to 3 times, at intervals of 1, 5, and 30 minutes. If a source asks to wait longer, Peach waits as the source requires.

- While waiting, the task still counts as in progress. The script shows **Waiting to retry** (待自动重试), and Tasks shows the next attempt time and count.
- The schedule and counts are saved, so closing the web page or restarting the service doesn't lose them.
- For videos already imported, only organizing runs again; the download isn't resubmitted.
- Credentials, quota, identity mismatches, file conflicts, paths that are too long, incomplete files, and program errors aren't retried automatically. When retries run out, the failed state and a manual retry button remain. A manual retry starts a new round of automatic retries.

### Codes on this page

On list pages, **Codes on this page** (本页番号) recognizes multiple codes on the page at once. After recognition, the script first checks each code's status in Peach, and then allows adding:

- Videos already in the collection, already imported, and tasks in progress don't count toward **Add all** (全部加入). Codes not yet added and codes that can be retried can still be selected.
- If a check fails, the reason is shown, such as "can't connect" (无法连接) or "request timed out" (请求超时). Click **Scan again** (重新识别) to check again.
- After you leave the page, the remaining codes aren't checked. Tasks already submitted are still processed by Peach.

### How finished tasks are shown

The script lists all tasks in progress, including downloads submitted from other places such as Tasks and the Wanted list.

- Tasks added from the browser stay listed after they finish until you mark them as read in the script. If one finishes while all browser windows are closed, you see it the next time you open the browser. **No resource found** results and search failures that didn't create a download task also stay until marked as read.
- Tasks submitted from other places stay listed for 10 minutes after they finish.
- Read marks are saved locally in Peach, shared by all windows, and kept after a restart.

## Subscribe to new releases from an actress page

On an actress page, click **Subscribe to new releases** (订阅新作) to have Peach follow her new releases. Supported pages:

- JavDB actor pages (`/actors/<id>`)
- DMM actress video lists (`?actress=<ID>`, and the older `article=actress/id=<ID>`)
- MISSAV actress pages (`/actresses/<name>`)

Peach first checks which actress the ID on the page belongs to, then matches the official name or a unique alias by name. If the ID doesn't belong to anyone yet, Peach creates the actress and records the ID. On pages that only have a name, an actress already in the library with an ID is subscribed directly; otherwise Peach searches JavDB and registers her only if the name matches and it is confirmed to be the same person. If more than one person has the same name, the search finds nothing, or JavDB is cooling down, the script shows the reason and doesn't register anyone.

On a MISSAV actress page you haven't subscribed to yet, newer versions of the script open the subscription search page in Peach with the stage name filled in, and you select JavDB or DMM as the source before registering. For the rationale, see [ADR-0143](../adr/0143-userscript-performer-pages-subscribe.md).

## Recording browsing

If you select **Record browsing** (记录浏览) in the userscript settings, your visits to video pages and actress pages are recorded locally in Peach as evidence for taste analysis and Discover recommendations. It is off by default. After you turn it off, nothing new is recorded, and what was already recorded is kept. For what is recorded, where it is stored, and how to clear it, see [Taste](TASTE.md#browsing-records-from-the-userscript).

## How codes are recognized

The script reads the main title and explicit code fields on a video details page. If the fields are missing, you can select the full code and then add it. If the fields conflict, automatic adding stops and asks you to check. On sites marked **Selected code** (选中番号), first select a complete code, choose **Add selected code to Peach** (选中番号加入 Peach) from the script menu, and then click the add button that appears. Neither recognition nor status checks create download tasks.

For DMM / FANZA and MGS, Peach checks product IDs against both the details URL and the "メーカー品番" (maker product code) and "品番" (product code) on the page:

- DMM's `/av/content/?id=…` and the older numeric and DVD details paths, and MGS's `/product/product_detail/…/`, pass the product ID to Peach automatically for recognition. For example, DMM's `1dandy00899` corresponds to `DANDY-899` and `h_086iqqq00026` to `IQQQ-026`; MGS's `104DANDY-851C` keeps its release prefix and trailing letter.
- For DMM product IDs sold in parts (`sora00613a`, `sora00613b`), if DMM also sells the full video `sora00613`, status checks and adds use the full code `SORA-613`, and earlier failed records for the part codes are taken over by the full video when retried. If there is no full video (`1dandy00851c`), the trailing letter stands for a separate video and is kept. If DMM can't be queried, the letter is kept.
- Product codes and subtitle markers in file names are each interpreted in their own context. In date-style codes, the separators are part of the code.
- KIRARI's `MKBD-S` / `MKD-S` and date-style codes with two- to four-digit sequence numbers are supported.

## Supported sites

The script covers online streaming sites, databases and metadata sites, distribution and sales platforms, studio websites, uncensored distribution sites, and resource indexes. For the sites, mirror domains, and recognition methods, the [full site table](https://github.com/peach-mitao/peach-userscript/blob/main/docs/SITES.md) in the userscript repository is authoritative; the machine-readable list is [`jav-sites.json`](https://github.com/peach-mitao/peach-userscript/blob/main/jav-sites.json) in the same repository.

- Mirror domains are registered separately and aren't treated as the same site because of a similar name.
- A registered site isn't necessarily reachable right now. The script runs only on sites the userscript manager is allowed to access.
- Peach uses the bundled site snapshot to verify source URLs independently and doesn't download remote rules or code at runtime.

The script source is maintained in [peach-mitao/peach-userscript](https://github.com/peach-mitao/peach-userscript). Installation instructions in English and Simplified Chinese are on the [Sleazy release page](https://sleazyfork.org/zh-CN/scripts/600821).

## Update the script

- The script settings, the floating card, and the userscript manager menu all have **Check for updates** (检查更新). You can check on a matching page even if no code was recognized or the script isn't paired yet.
- While the page is visible, the script checks release information automatically once a day. The check doesn't send the Peach token and doesn't run anything it receives. If it fails, you can check manually later.
- When a new version is available, the script offers an install link. After an update, pages already open keep the current operation and prompt you to refresh. When you update from a very old version, refresh the page once first.
- Settings in Peach show both the minimum compatible version and the current release version. Older compatible scripts are also shown as updatable.

## Token and privacy

- The dedicated token can only check add status, start adds, and write script error records; cloud drive accounts are still managed by Peach. The pairing info contains the token, so keep it as safe as the token. Peach stores only a hash of the token and can't read back the plain text.
- Clicking **Turn off adding from browser** invalidates the token and stops adds in the queue that haven't started submitting. Downloads that are being submitted or already submitted can be viewed and canceled in Tasks.
- Source URLs submitted to Peach keep only the scheme, host, path, and the video parameters allowed by the site list (for example JavLibrary's `v` and FANZA's `id`). Other query parameters, fragments, cookies, and site player URLs aren't submitted.
- The script writes request timeouts, connection failures, HTTP rejections, and invalid responses to Peach's local log, which is exported with diagnostics reports (see [Diagnostics and data sharing](DIAGNOSTICS.md)). Records contain only the time, script version, site, code, action, duration, and HTTP status, with no token, account, full URL, or page content. A failed record doesn't retry the add.

## FAQ

| Symptom | What to do |
| --- | --- |
| No button on the page | Check the domain, whether the script is enabled, and whether the userscript manager is allowed to access the site. Open a video details page, or select a code and use the script menu |
| The script is installed, but Settings shows "Not detected" | In Chrome, turn on "Allow User Scripts" or developer mode in the Tampermonkey extension details, and allow access to the current Peach site. Make sure the script is enabled and up to date, refresh the page, and click **Check again**. See [Tampermonkey permissions](https://www.tampermonkey.net/faq.php#Q209) |
| Code conflict | Check the URL, title, and details fields. The script doesn't submit pages whose identity is inconsistent |
| Can't connect to Peach | Check the Peach URL, certificate trust, whether the service is online, and the userscript manager's connection permission |
| Invalid token or no permission | In **Add JAV from browser**, click **Update channel and token** and configure the script again. Read-only devices don't accept adds |
| Download channel not configured | Save a cloud drive account or local downloader and a target directory, then enable it |
| No resource found | Search manually or choose another version in Peach's cloud download dialog, then add it again |
| Download or import failed | Check the reason in Tasks in Peach, and retry following the download flow |
