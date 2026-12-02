<!-- translated-from: docs/zh-CN/guide/INTERFACE.md sha256:47eecac7f90c -->

# Interface: notifications, the guided tour, and customization

**English** · [简体中文](../zh-CN/guide/INTERFACE.md)

This document is for people who use the Peach web interface day to day. It covers how to check notifications and set up alerts, how to use the guided tour, and how to adjust the toolbar, navigation, tables, selection, and find boxes to suit you. For switching between cards and list in the video area, see [Directory browsing](DIRECTORY_BROWSING.md#cards-and-list). For the AI Assistant, see [AI features](AI.md). For the first-time setup page, see [Daily use and maintenance](../deploy/OPERATIONS.md#first-time-setup-page).

Where each setting is saved, and whether it carries over to another device, is listed in [Where settings are saved](#where-settings-are-saved) at the end.

## Notifications

The bell button in the top toolbar opens **Notifications**. When there are unread notifications, the button shows a dot.

Notifications are grouped into **All**, **Needs attention**, **Updates**, and **Watch**:

| Category | What it shows | Actions on the card |
| --- | --- | --- |
| Needs attention | Background problems that need you, such as errors with cloud downloads, the network, media folders, source sign-in, or scheduled tasks. If devices on your local network can open Peach without a password, there is also a **Settings suggestion** | Open the related settings or page; problems that can be retried in place have **Retry now** |
| Updates | Recent import results, results of tasks you started manually, the latest posts from sources you follow, and the result of the most recent startup diagnostics | **View video**, **View task**, **Open tasks**, **View post**, **View diagnostics** |
| Watch | Works and follow posts you stopped partway through, and works recommended from your library's taste | **Resume** continues from where you left off; on a recommended card, click **View video** |

If part of the content can't be loaded, the list shows "Some updates could not be loaded." Click **Retry now** to load it again.

### Mark as read, hide, and undo

- When you click a link on a card to open its page, that notification is marked as read too.
- The button on a card handles that one card: **Mark this as read** for unread notifications, and **Hide this card** for resume and recommendation cards.
- **Mark all as read** applies to every category, and also hides resume and recommendation cards.
- In the message that appears after the action, click **Undo** to restore every notification that this action marked as read or hid. Once the message is gone, you can't undo.

Marking a notification as read only clears the card; it doesn't fix the problem itself. Read and hidden states are kept only in the current browser, so the notifications still show as unread on another device or browser. When something changes again, it appears as a new notification, for example when your playback position moves after you keep watching, or when a problem comes back after it was resolved.

### Choose what the notification center shows

Click the **Notification settings** button at the top of the notification center, or open **Preferences → Appearance** and find **Notification settings**.

| Setting | What it does |
| --- | --- |
| Continue watching limit, Recommendation limit, Follow update limit, Manual task result limit | The most cards shown for each kind; set it to 0 to hide that kind |
| Import history in Notification Center | When off, **Updates** no longer shows import results for new files and downloads |

## Notification delivery

**Notification settings → Notification delivery** has three kinds of alerts. Each has its own switch. They don't affect each other or what the notification center shows:

| Alert | When it appears | What it needs |
| --- | --- | --- |
| Import toasts | A new file or download is imported while you're looking at a Peach page | Nothing |
| Browser task notifications | While a Peach tab is open in the background: a download is imported, a long manual task completes, or a manual task fails | A browser that supports notifications; Peach opened over HTTPS or on a local loopback address; notifications allowed for the site |
| Desktop fault alerts | Startup runs into a problem, the service stays unavailable, the library database can't be read, a library directory stays unavailable, or storage limits paused some background processing | The Windows tray or Mac menu bar version of Peach; set on the computer running Peach |

### Import toasts

With **Import toasts** on, a brief message in the bottom-right corner of the page shows a work that was just imported. Click **Open** to go to the work. Which imports show a message, and when several are combined into one, is described in [Automatic discovery of new files](../deploy/OPERATIONS.md#automatic-discovery-of-new-files).

### Browser task notifications

1. Turn on **Browser task notifications**. The first time, your browser asks whether to allow notifications. Allow them.
2. If the switch can't be turned on and the message below it says "Open Peach in a browser that supports notifications, over HTTPS or on a local loopback address.", the way you opened Peach doesn't support web notifications. This is common when you use an HTTP address on your local network. Use the HTTPS address instead; see [Trust the HTTPS certificate on other devices](../deploy/NETWORK_ACCESS.md#trust-the-https-certificate-on-other-devices).
3. If the message says "Allow notifications in your browser's site settings.", you blocked notifications earlier. Allow them in your browser's site settings, then turn the switch on again.

Notifications appear only while the Peach page is in the background. While the page is in front, use the in-page messages and the notification center. When several results are ready at once, they're combined into one notification. Clicking a notification brings you back to Peach and opens the related work or task; a combined notification opens the task center. If you have several Peach tabs open in the same browser, each result is announced only once.

To stop them, turn off **Browser task notifications**, or revoke the notification permission in your browser's site settings. The switch only applies to the current browser, so set it in each browser separately.

### Desktop fault alerts

**Desktop fault alerts** is available only in the Windows tray and Mac menu bar versions, and the setting appears only when you open settings on the computer running Peach. Docker and other deployments don't have this setting. It's on by default, and the tray or menu bar shows a system notification.

An alert appears only after a fault has lasted for a while, and each fault is announced only once until it recovers. The alert tells you where to look, such as startup diagnostics, system diagnostics, mount status, or storage settings. When you turn the switch off, the tray or menu bar stops showing fault notifications.

## Guided tour

The guided tour uses highlights and callouts on the page to walk you through Peach's entry points and settings, one step at a time. A tour only highlights and explains; it doesn't change your settings or data for you.

### Open the tour

The compass button in the top toolbar opens the **Guided tour** window. The first time you open Peach, a tip next to the compass says **Open the guided tour here**:

- **Open tour**: opens the tour window.
- **Not now** or the close button: dismisses the tip for now. The compass stays.
- **Finish tour**: ends the whole tour right away; see [Finish and reopen the tour](#finish-and-reopen-the-tour).

### Choose a tour

The tour window has three tabs at the top:

| Tab | Contents |
| --- | --- |
| Get started | Connect media directories, check the first scan, and open your collection. **More ways to connect** adds Follow creators, Taste and history, Cloud download and browser add, and Phone access, plus Review when there are items to review |
| Interface tour | The **Get to know Peach** quick tour, a few steps covering search, navigation, work details, and preferences; the remaining chapters are grouped by topic |
| Settings tour | **Make Peach your own** starts with appearance and navigation; the remaining settings are grouped by topic |

Topics and chapters in the two tours:

| Tab | Topic | Chapters |
| --- | --- | --- |
| Interface tour | Find and discover | Find and play (including directory mode, the player, subtitles, and external players), AI Assistant, Browse by people and topics, JAV and new releases |
| Interface tour | Save and follow | Save what you like, Follow creators, Know your collection |
| Interface tour | Watching and devices | Focused viewing, Phones and other devices |
| Interface tour | Import and organize | Add videos from outside, Organize and maintain |
| Settings tour | Appearance and playback | Appearance, Playback, Content |
| Settings tour | Search and sources | Search, JAV, Feeds |
| Settings tour | Media and downloads | Library, Downloads |
| Settings tour | Connection and maintenance | Network, Maintenance, Diagnostics |

- To jump to a chapter, type a feature or setting name in **Search tours**.
- The **This page: …** button next to **Explore by topic** starts the chapter for the current page. If you open the tour on a JAV page, it points to **JAV and new releases**; in directory mode, it points to **Find and play**.
- Each chapter shows its step count. A chapter you've partly read shows **Resume · N steps** and continues from where you stopped. A finished chapter is marked **Completed**; click it to go through it again.

Before you start a tour, close any open details or dialog. For chapters about the player, also close the mini player. If a settings form has unsaved changes, save or discard them before you start a chapter that switches pages.

### During a tour

- **How to get there** in the callout tells you where you normally open that entry point.
- Use **Back** and **Next** to move through the steps. The last step is **Finish chapter**.
- If an entry point isn't shown on the current page (for example, there's no content yet, you don't have permission, or it's still loading), the callout says so. Click **Next** to skip it. The step is recorded as unfinished, and you can come back to it later.
- **Skip chapter**, the close button (**End tour**), pressing Esc, or clicking outside the highlighted area all end the chapter and return you to the tour window. Your progress is kept.
- If you go to another page on your own during a tour, the tour ends and doesn't return to the tour window.

### Finish and reopen the tour

The whole tour ends in either of these cases:

- You finish every step of the **Get to know Peach** quick tour.
- You click **Finish tour** at the bottom of the tour window or in the first-time tip.

After that, the compass button is hidden on all devices. To see the tour again, open **Preferences → Settings → Maintenance** and click **Reopen** in the **Guided tour** row. The compass button comes back on all devices, your progress is kept, and the tour window opens.

Tour progress is saved in Peach, and all devices connected to the same Peach share it. If progress can't be saved, the window says "Couldn't save tour progress, so other devices won't see it." Click **Reload** to continue.

## Customize the toolbar and navigation

Toolbar and navigation settings are in **Preferences → Appearance → Navigation items and order**. In each list, drag a row to change the order, or use the move up and move down buttons on the row. With a keyboard, select a row and press Alt with an arrow key to move it.

### Top toolbar

**Top toolbar** lists the **Immersive mode**, **Video wall**, **Select mode**, **Card density**, **Notifications**, and **Guided tour** buttons:

- Drag, or move up and down, to change the order of the buttons. **Hide** removes a button from the top toolbar; you can hide all of them.
- To put a hidden button back, choose it in **Choose a button to add** and click **Add**.
- The more button next to the list has **Restore default order for Top toolbar**, which puts the shown buttons back in their default order. Hidden buttons aren't added back.

If you hide the **Notifications** button, notifications are still created and alerts are unaffected; **Notification settings** is still in **Appearance**. If you hide the **Guided tour** button, [reopening the tour](#finish-and-reopen-the-tour) won't bring it back; show it again here.

### Sidebar

**Sidebar** lists the pages in the sidebar:

- Drag, or move up and down, to change the order. **Hide** removes a page from the sidebar; at least one page stays.
- To put a hidden page back, choose it in **Choose a page to add** and click **Add**.
- The more button next to the list has **Restore default order for Sidebar**, which puts the pages currently in the sidebar back in their default order. Hidden pages aren't added back. You can **Undo** in the message that follows.

You can also drag entries directly in the sidebar. After you change the order, a more button appears in the sidebar, and its menu also restores the default order.

### Sidebar filters

**Sidebar filters** has two cards, **Library** and **Following**. They decide which filters appear in the sidebar of the library and following pages (for example storage location, duration, and tags) and in what order:

- Drag, or move up and down, to change the order. **Hide** removes a filter from the sidebar.
- To put a hidden filter back, choose it in **Choose a filter to add** and click **Add**.
- The more button restores the default order, rearranging only the filters that are shown.

### Menus and tabs

In **Menus and tabs**, first pick a group in **Navigation group**, then change that group's order: **Manage menu**, **Library**, **Review categories**, **Settings**, **Favorites**, **JAV**, **Subscriptions**, **Tag vocabulary**, or **Preferences**. Restoring the default order from the more button resets only the current group.

You can also drag most tabs and the manage menu directly on their pages. Tabs whose order you changed get a more button next to them, whose menu also restores the default order. **All** in **Favorites** stays first.

### Filters and sorting

In the filter bar of work lists, profile pages for people and studios, JAV pages, and Following, you can reorder the filter and sort buttons and show or hide them. Each kind of page keeps its own settings:

- Drag a button to change the order.
- Click the more button at the end of the filter bar (**Customize filters and sorting**). In **Filters and sorting**, check the items to show, and drag or move them up and down to change the order. Filters that are in use are always shown and can't be unchecked.
- **Restore default order** restores the default order for this kind of page and shows all items again.

## Customize table columns

The collection list, Browse files, JAV new releases and Online catalog, follow sources, and most tables on the manage pages let you adjust columns per table:

- **Column width**: drag the right edge of a column header.
- **Which columns to show**: click **Columns** above the table and check the columns. **Show all columns** turns them all on, and **Reset** returns to the default set. Required columns can't be hidden.
- **Column order**: click **Column layout**, then drag or move columns up and down. Some tables also let you drag the column header directly.
- **Restore**: in **Column layout**, **Reset widths** and **Reset column order** restore the default widths and order.

Each table is saved separately, so changes to one table don't affect others. In a very narrow window, columns are temporarily narrowed, and the saved widths come back when the window is wider. If saving fails, Peach shows "Could not save the column layout to this instance (…)", and that change isn't saved.

## Select multiple items

Besides the **Select mode** button in the top toolbar, you can select cards or list rows directly with the mouse:

- **Drag to select**: in a card area or list, hold the left mouse button and drag. Every item the box touches is selected, and selection mode starts. Press Esc while dragging to cancel.
- **Add to the current selection**: a plain drag replaces the current selection. Hold Shift or Ctrl while dragging (on a Mac, Shift or Command) to add the newly boxed items to the current selection.
- **Add one at a time**: hold the same keys and click the item itself (not a button or link on it) to add it to the selection.

When items are selected, a batch action bar appears at the bottom of the page. Drag to select works with a mouse only. On a touch screen, use the **Select mode** button, or long-press an item to open its [context menu](#context-menus) and select it there.

You can drag to select in places such as work cards and lists on the collection home page and on profile pages for people, studios, and so on; the new release rows on the home page and profile pages; JAV pages; Following and follow sources; people and tag lists; Wanted; duplicate files; junk files; review; and HD upgrades. For how selection carries across pages in a paged list, see [Cards and list](DIRECTORY_BROWSING.md#cards-and-list).

## Context menus

Right-click a work card or table row to open the actions menu for that item. On a touch screen, long-press the item. With a keyboard, select the item and press the menu key or Shift+F10. Outside cards and rows, the browser's own context menu is kept.

The menu for a work in your collection:

| Menu item | What it does |
| --- | --- |
| Open details | Opens the work details |
| Watch later / Remove from watch later | Adds the work to, or removes it from, Watch later |
| Select work / Deselect work | Adds the work to, or removes it from, the current selection |
| Delete | Moves the work to the trash; you can **Undo** in the message. In the trash it shows as **Restore video** |

The action column in the collection list has the same buttons, except selection. Media files are deleted only when you permanently delete them from the trash; see [Trash](../deploy/OPERATIONS.md#trash).

Cards and table rows on other pages, such as following, review, Wanted, and playlists, also have context menus. The menu items depend on the page.

## Find boxes and suggestions

Many list pages have their own find box that searches only within that list, for example Following, follow sources, JAV feeds, playlists, works credited to a person or studio, duplicate files, junk files, items to review, cloud downloads, and task history.

- After you type and pause briefly, the list is filtered by your search term. You don't need to click a button; press Enter to filter right away.
- With an input method such as pinyin, filtering starts after you confirm the characters.
- To clear the search term, click the clear button in the box (**Clear search**) or press Esc.

The input boxes for roster and JAV filters, the video wall, the online catalog, and resource search list matching suggestions as you type:

- Use the up and down arrow keys to pick a suggestion, then press Enter or click it to fill it in and filter right away.
- Press Esc to close the suggestion list for now; it comes back when you keep typing.
- Some input boxes use the browser's built-in suggestion list, and how you pick a suggestion depends on the browser.

## Where settings are saved

Peach has no personal accounts. In the table below, "Current browser" means the setting is saved only in the browser you're using, so you need to set it again on another device or in another browser. "Shared by all devices" means every device and browser connected to the same Peach sees the same settings.

| Setting | Saved in | On another device or browser |
| --- | --- | --- |
| Read and hidden notifications | Current browser | Not kept |
| Notification center content, Import toasts, Browser task notifications | Current browser | Not kept |
| Desktop fault alerts | The computer running Peach | Applies only to that computer's tray or menu bar |
| Guided tour progress and whether it's finished | Peach database | Shared by all devices |
| Top toolbar | Current browser | Not kept |
| Sidebar, sidebar filters, menus and tabs, library order, filters and sorting | Peach database, with a copy in the current browser | Shared by all devices; if syncing fails, the change applies only in the current browser |
| Table column widths, visible columns, column order | Peach database, saved per table | Shared by all devices |
