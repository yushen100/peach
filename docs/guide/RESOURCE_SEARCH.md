<!-- translated-from: docs/zh-CN/guide/RESOURCE_SEARCH.md sha256:11111ab36615 -->

# Resource search setup

**English** · [简体中文](../zh-CN/guide/RESOURCE_SEARCH.md)

This document is for people who want Peach to search for torrents through indexers. Peach queries torrents through the Torznab API that Prowlarr or Jackett provides: first configure sites in the indexer manager, then enter the API URL and API key in Peach.

Not covered here: how to download what you find (see [CloudDrive setup and tuning](CLOUDDRIVE.md#cloud-download-send-magnet-links-to-the-cloud-drive-for-offline-download) and [Local download](LOCAL_DOWNLOAD.md)), and one-click adding from the browser (see [Add JAV from browser](JAV_BROWSER.md)).

## Prepare an indexer

1. Start Prowlarr or Jackett on the machine that runs Peach, or on a server Peach can reach.
2. Add the sites you need in the manager, and complete any sign-in or connection setup each site requires.
3. Use the manager's test and manual search features to confirm the sites return results.
4. Copy the site's Torznab URL and get the manager's API key. In Jackett, the button is **Copy Torznab Feed**; use the API for the site you chose.

For the UI and installation, follow the [official Prowlarr docs](https://wiki.servarr.com/prowlarr) and the [official Jackett instructions](https://github.com/Jackett/Jackett#configuration).

## Enter it in Peach

Open **Settings → Feeds → Torrent search** and add an indexer:

| Field | What to enter |
| --- | --- |
| Name | A manager and site name that's easy to recognize |
| Torznab URL | The site's HTTP or HTTPS API URL |
| API key | The key from the manager, entered separately |
| Enable | Turn this on for indexers that take part in torrent search |

If the copied URL contains query parameters such as `?apikey=…` or `&t=…`, remove the query part and keep only the scheme, host, port, and path; enter the API key in its own field. The URL can't contain a username, password, query parameters, or a fragment.

The Peach service is what accesses the URL. `127.0.0.1` means the machine that runs Peach; when Peach runs in a container, it means the container itself. When the indexer is on another machine, enter a hostname or LAN address that Peach can reach.

You can configure up to 4 indexers. When you're done, click **Save settings**. When the settings are loaded, the page only shows whether an API key is saved; to keep the existing key for the same API, leave the key field empty.

## Verify search

1. Pick a video you know the indexer can find, and click **Search torrents** in Peach's cloud download dialog.
2. Check the code, size, seeders, and quality information in the search results.
3. Select the result you want and submit the download.

If results appear, search works. To submit a download, you also need at least one download channel:

- Cloud download: 115 (through CloudDrive2) or PikPak; see [CloudDrive setup and tuning](CLOUDDRIVE.md).
- Local download: qBittorrent; see [Local download](LOCAL_DOWNLOAD.md).

## Set preferred download versions

In "Preferred download versions" under **Settings → Downloads → Cloud download**, drag the version tags into your order of preference and save. One-click adding from the browser picks torrents in this order, and the torrent list for "Wanted" shows them in the same order. Within the same version, results are still sorted by quality, seeders, and similar criteria; when no version matches, results are sorted by quality and seeders. To go back to the default order, click **Restore default ranking** and save.

## Troubleshooting

| Symptom | Where to check |
| --- | --- |
| Connection failed | The indexer process, URL, and port; make sure the machine or container running Peach can reach it |
| Authentication failed | Whether the API key is correct, and whether it's still marked as configured after saving |
| URL rejected | Remove query parameters, username, password, and fragment from the URL |
| The manager can't find it either | Fix the site sign-in, source connection, and search capability first |
| The manager has results but Peach doesn't | Check that it's the same code, and compare the results' size, seeders, and version information |

When troubleshooting, don't expose your API key in screenshots or issue reports.
