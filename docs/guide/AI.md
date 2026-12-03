<!-- translated-from: docs/zh-CN/guide/AI.md sha256:aaca7b3c715f -->

# AI features: connect a service and use the AI Assistant

**English** · [简体中文](../zh-CN/guide/AI.md)

This document is for people who want to use AI in Peach: how to connect your own AI service, what you can do with it, and what each kind of action sends to the AI service. For the full commands to enter a key from a Docker or NAS terminal, see [Docker deployment](../deploy/DOCKER.md#configure-ai-connections-from-the-nas-terminal). To set an access password, see [Network access](../deploy/NETWORK_ACCESS.md#access-password-and-access-token).

Peach doesn't provide any models itself. The service you connect handles every AI request, and charges go to your account with that provider. With a ChatGPT plan, requests use your plan's allowance.

## Before you start: where AI works

Peach lets you use saved AI services only when you open it directly on its own computer or on your local network. What you can do depends on how you open Peach:

| How you open Peach | Use AI features | Change AI connections, tasks, and prompts | Use a ChatGPT plan |
| --- | --- | --- | --- |
| On the computer running Peach (a loopback address, that computer's LAN address, or its `.local` name) | Yes, no access password needed | Yes | Yes |
| From another device on the same LAN, directly through a private address or the `.local` name | Sign in to use saved AI services. Devices without sign-in can use only a ChatGPT plan shared by the administrator | Manage desktop settings on the computer running Peach. Docker and other headless deployments allow configuration after sign-in | Sign in with the access password to use a connected plan, or use the allowance shared by the administrator in no-sign-in mode |
| Through a public domain, Cloudflare remote access, or a reverse proxy | No | No | No |

Subscription guests without sign-in see only the subscription card. A NAS administrator can separately approve one browser to manage the subscription temporarily. That approval applies only to the subscription.

To submit an API key in the web app, you also need to open Peach over HTTPS or a local loopback address (such as `http://127.0.0.1`). For a NAS you manage over HTTP on your LAN, enter the key with the [terminal command](#hosts-without-a-desktop) instead.

## Connect an AI service

Open "Settings → AI connections". The page has three parts: "Connections", "Tasks and prompts", and "AI usage".

| Service | How it connects |
| --- | --- |
| Claude | API key |
| OpenAI | API key or ChatGPT plan, switched on the same card |
| DeepSeek | API key |
| OpenCode | API key |
| Custom provider | API key, plus an endpoint compatible with the OpenAI Chat Completions or Anthropic Messages protocol |

You can connect several services at once. Set which service and model each task uses in [Tasks and prompts](#choose-models-and-prompts-for-tasks). Peach doesn't switch between services automatically.

### Connect with an API key

1. On the service card, click "Get an API key" and create a key in the provider's console.
2. Enter the key in "API Key". With the official endpoint, Peach loads the service's model catalog right away. In "Model", choose the default model for this connection.
3. Optionally, click "Verify connection" first. Verification only queries the model catalog to confirm the chosen model is listed, and sends no inference request. On success, Peach shows "Verified. The model catalog returned …".
4. Click "Save settings". The card shows "API key saved", and the page no longer displays the key itself.

To change the key later, enter the new key and save. Leaving the field empty keeps the saved key. Click "Remove API key" to delete the key saved for this connection.

"API endpoint" defaults to "Official endpoint". If the provider offers a compatible endpoint, choose "Custom endpoint", enter the "API base URL", and fill in "Port" if needed (the port field overrides the URL port). The address must meet these requirements:

- Remote addresses must use HTTPS. Only loopback addresses can use HTTP.
- A domain name must resolve to public addresses. For a service on your LAN, enter its private IP address directly.
- Peach doesn't follow redirects, so enter the service's actual API address.
- After you change the address, enter the API key for that address again, then click "Load models".

OpenAI's "API endpoint" also has a "Magpie" option. [Magpie](https://github.com/yetone/magpie) is an open-source AI gateway that runs on your own machine and serves the plans and API keys you already have through one OpenAI-compatible endpoint. Choose this option when it runs on the same computer as Peach: Peach fills in its default local address and port, and you change the port if you changed it in Magpie. Enter `magpie-peach` as the key, and Magpie's Usage page counts these requests under Peach.

### Add a custom provider

If a service isn't in the table above but offers an OpenAI- or Anthropic-compatible API:

1. Under "Connections", click "Add provider".
2. Enter a "Provider name", and in "API protocol" choose "OpenAI Chat Completions" or "Anthropic Messages".
3. Enter the "API base URL", "Port", and API key, click "Load models", then choose from "Model". If the provider doesn't offer a model catalog, click "Enter model ID manually" and enter the full model ID the provider gives you.
4. Click "Verify connection", then "Save settings".

You can add several custom providers. Each one keeps its own address and key. After you change the address or protocol, enter the API key for that connection again. To stop using one, click "Remove provider".

### Connect a ChatGPT plan

At the top of the OpenAI card, you can switch between “API Key” and “ChatGPT plan”. Use the steps below to connect a plan for desktop Peach. For a Docker deployment, start a [dedicated NAS authorization](../deploy/DOCKER.md#use-a-chatgpt-subscription) from a Windows or Mac computer.

1. On the computer running Peach, open "Settings → AI connections" and switch to "ChatGPT plan".
2. Click "Connect a ChatGPT plan", then "Continue to ChatGPT". Sign in on the ChatGPT page that opens, and allow Peach to use your plan.
3. When authorization finishes, return to Peach. The status changes to "Connected". Choose a model in "Model" and click "Save settings".

If the status stays at "Waiting for authorization", click "Resume authorization" to finish. Clicking "Disconnect" removes the authorization saved on this computer. If Peach shows "The local connection was removed. ChatGPT revocation could not be confirmed.", Peach no longer keeps the authorization, but the state on the ChatGPT side wasn't confirmed.

If Peach allows access without sign-in, you can choose whether to share your plan allowance before connecting. Devices on the same LAN can use the shared allowance. Other API keys and general settings keep their own access controls. In password mode, sign in with the access password to use the plan. Peach obtains its own authorization independently of the ChatGPT sign-in used by Codex or other programs on the same computer.

### Hosts without a desktop

Peach on Docker or a NAS has no local browser, and you usually reach it over HTTP on your LAN, so you can enter the key in a terminal instead. The command hides what you type. After it saves, the connection appears under "AI connections" in the web app without a restart:

```sh
peach ai-configure <provider> <model-id>
```

For `<provider>`, use `anthropic`, `openai`, `deepseek`, `opencode`, or `custom` (a new custom provider, which also needs `--label`, `--protocol`, and `--base-url`). For the full form when you run it from outside the container, with examples, see [Docker deployment](../deploy/DOCKER.md#configure-ai-connections-from-the-nas-terminal).

### Where keys are stored

The Peach server keeps your API keys and ChatGPT authorization in `<Peach data directory>/secrets/ai/`:

- On Windows, they are encrypted with the current Windows account.
- On other systems, they are saved as files that only the account running Peach can read.
- Pages and APIs return only a status such as "saved", and never send the key back to the browser.

Other programs running as the same system account can still read or decrypt these files.

## Choose models and prompts for tasks

In "Tasks and prompts", first choose an entry from "Task", then set which service, which model, and how much "Reasoning effort" it uses, and click "Save settings".

| Task | What it's for |
| --- | --- |
| Global prompt | Preferences shared by all tasks, such as wording, tone, and how to phrase uncertain answers |
| Search and task planning | Turning requests in the AI Assistant into search filters or library actions |
| Title and summary translation | Translating work titles and synopses |
| Text tags | Suggesting tags from the title, synopsis, and source tags |
| Cover and single-frame tags | Suggesting visual tags from one cover or preview frame |
| Timeline preview tags | Suggesting visual tags from several thumbnails picked across the timeline |
| Promotional still tags | Suggesting visual tags from the publisher's promotional stills |
| Metadata edit planning | Turning the changes you ask for into an editable metadata draft |
| Library organization planning | Spotting organization needs such as duplicate files, different versions, and missing details |

A few rules:

- "Timeline preview tags" and "Promotional still tags" share the model and reasoning effort of "Cover and single-frame tags". "Metadata edit planning" and "Library organization planning" share those of "Search and task planning". The page shows which task a setting is shared with. Each task keeps its own prompt.
- For visual tasks, the model list shows only models that accept images.
- "Recommended for this task" shows the model Peach suggests for the task; click "Use recommendation" to apply it. "Recommended effort for this model" shows the suggested effort for the chosen model on this task; click "Use recommended effort" to apply it. If the provider doesn't publish effort levels for a model, you can keep "Model default".
- If you haven't saved settings for a task, Peach prefers an official service connection whose endpoint you haven't changed, with that connection's default model. Click "Restore default model settings" to return to this behavior.

The prompt box shows the prompt currently in effect. The default text follows the interface language. After editing, click "Save settings" to apply it, or "Restore default prompt" to revert. Prompts can only guide wording, search preferences, and evidence selection. Peach controls the output format and the step where you confirm changes before they're saved, and prompts can't change those.

### Custom tasks

If you often ask the AI to do the same thing, save it as a custom task, for example "Rewrite this text as a short work description":

1. In "Tasks and prompts", click "Add custom task".
2. Enter a "Task name" and "Task prompt".
3. In "AI service", choose "Automatic (official services first)", or pick a service, model, and reasoning effort.
4. Click "Save settings".

To run it, open "Library tools" below the AI Assistant's input box and choose it from the "Custom tasks" group. You can add text to process in the input box or attach a file, then send. The answer appears in the current chat.

A custom task works only with its prompt, the text you add, and attachments. It can't read your library data, go online, or change anything. To delete one, select the task, click "Delete task", then "Confirm deletion".

### Adjust the assistant's model menu

Each connected service card has "Manage visible models". There you can add, hide, or drag models to set what appears in the AI Assistant's model menu and in what order. This setting applies only to the current browser and doesn't affect the models saved for each task.

## Use the AI Assistant

You can open the AI Assistant from:

- "AI Assistant" in the left navigation.
- The "AI Assistant" button next to the search box, which carries over the text you've typed.
- The AI assistant button next to the title in work details, which handles only that work. See [Translate and suggest tags from work details](#translate-and-suggest-tags-from-work-details).

Before you connect an AI service, you can click "Show demo examples" to watch the built-in demos (marked "Demo · No usage"), look up help, or search the "Library Collection" scope by keyword.

Below the input box, Peach shows what this message will send to the AI service. For details, see [What is sent to the AI service](#what-is-sent-to-the-ai-service). Don't enter passwords, tokens, or private URLs in the chat.

### Ask how to use Peach

Type a question about using Peach, or switch to "Help" on the welcome screen and click a common question. Peach first checks public sources for your version: the versioned manual, source code, and related GitHub issues and discussions. When needed, it also checks the help pages on peach.video.

- With an AI service connected, the model answers from the sources it found and, when useful, offers a few "Suggested replies" to click.
- Click "View sources" to expand the source list. Each entry opens the relevant part of the original ("Open versioned manual", "Open source code", and so on).
- If the AI service can't generate an answer, the sources it found are shown directly.
- Without an AI service, Peach shows an excerpt from its built-in guide, marked "From the official guide included with Peach.".

For the full help, click "Open help guide" to go to peach.video. You can also send a screenshot of a settings page or an error as an [attachment](#attachments), so the model first identifies the setting or kind of error.

### Search for works

Describe the works you want in plain language, for example "works added recently that I haven't watched" or "works without a Simplified Chinese translation, newest release first". The AI turns your request into search filters, and Peach searches with them right away.

Choose a "Search scope" in "Search filters":

| Scope | What it searches |
| --- | --- |
| Library Collection | Your local library, by keyword or code (release ID), performer, studio, tag, release year or date range, watch state, sort order, and "Missing translation language" |
| Discover Outside the Library | JavDB, by keyword or code, excluding works already in your library |
| All | Both |

- Follow up with another sentence, and the AI adjusts the previous filters. When you start a new topic, it drafts the filters again.
- In "Search filters" you can edit the filters directly, click "Search" to run them again, click "Save preset" to keep them in this browser's "Search presets", or click "Open in Library" to open the library page with the same filters.
- Searching only reads data and doesn't change your library. Results show only works the source actually returned.

### Work with your library

Tell the AI Assistant what you want to do, or open "Library tools" below the input box and pick an item:

| Tool | What it does | How the result takes effect |
| --- | --- | --- |
| Help me translate a work | Generates translations of the title and synopsis | You review and can edit them; they're saved only when you click "Save translation" |
| Suggest tags from a work’s details | Suggests tags from the title, synopsis, and source tags | Tags are added only after you check them and click "Accept selection" |
| Suggest tags from preview images | Suggests visual tags from the cover, preview frames, or stills | Tags are added only after you check them and click "Accept selection" |
| Help me edit a work’s metadata | Fills the title, original title, studio, or release date you explicitly gave into an edit draft | Opens the "Edit metadata" dialog; nothing is written until you confirm and save |
| Show what needs organizing in my library | Lists duplicate file groups to review | Only offers "Review duplicate files", "Open file organization", and "Open the review queue"; nothing is processed automatically |

For the first four, search for the work in "Choose a work", then click the button next to the work in the results. Translation and text tags start generating right away. For visual tags, choose the images first, then click "Generate suggestions". You review translations and tags the same way as in work details, described in the next section.

A metadata draft contains only the new values you explicitly gave in your request. The AI doesn't fill in other fields.

### Attachments

Click "Add attachment" to attach one file to a message:

| Type | Requirements |
| --- | --- |
| Image | PNG, JPEG, or WebP, up to 4 MB; the selected model must accept images |
| Text or log | Readable UTF-8 text, up to 64 KB; if it's larger, pick the part you want to share yourself |
| Video | MP4, MOV, MPEG, or WebM, up to 50 MB; works only with a custom OpenAI-compatible provider and a model that accepts video, and you must say what you want the model to analyze |

The attachment goes to the selected AI service along with your question. Remove passwords, tokens, and private URLs from it before sending.

### Chat history and model choice

- Chats are saved in the current browser. View or remove them in "Chat history", and click "New chat" to start over. The number of saved chats follows the "Search history limit" personal setting. If you turn that setting off, chats aren't saved.
- "Model" next to the input box switches the model for this chat. The default is "Use search defaults".
- If a reply takes too long, click "Stop waiting".
- In "Assistant settings", you can change the assistant's name, avatar, reply language, and whether you're notified when a reply is ready.

## Translate and suggest tags from work details

The AI assistant button next to the title on a work's details page opens a window. In "Task", choose "Translate title and synopsis", "Suggest tags from text", or "Suggest visual tags". The window shows the model and reasoning effort for that task. If no service is connected, devices that can change settings show a "Configure AI services" link.

Every result is saved only after you confirm it. Click "Discard suggestions" to drop it. If the work's details change after generation, or a long time passes, confirming reports that the details changed or the result expired. Generate it again.

### Translate the title and synopsis

1. In "Translation language", choose Traditional Chinese (Taiwan), Simplified Chinese, or English. The default is Traditional Chinese (Taiwan), or English when the interface is in English.
2. Click "Translate" to get a translated title and synopsis.
3. Review and edit them if needed, then click "Save translation".

Each work keeps one translation per language. It's labeled "Machine translation", or "Edited translation" if you changed it before saving, along with the language and model. If a translation already exists in that language, the button is unavailable and the window shows "A translation is already saved in this language.". If the work's original title or synopsis changes later, the old translation no longer matches, and you can translate it again.

To find works that don't have a translation in a given language yet, use "Missing translation language" in the AI Assistant's "Search filters".

### Suggest tags from text

Click "Generate suggestions". From the title, the synopsis, and source tags that don't yet map to Peach's vocabulary, the AI picks supported tags from the vocabulary, each with a supporting excerpt quoted from the source text. Tags the work already has, or has hidden, aren't suggested again. If nothing is supported, Peach shows "No new tags with supporting evidence.".

Check the tags you want and click "Accept selection". The tags are added the same way as manual tags, and Peach records the model and the evidence.

### Suggest visual tags

Choose the image source in "Image to send", then click "Generate suggestions":

| Option | What is sent |
| --- | --- |
| Auto-select key frames | Frames picked from existing timeline thumbnails by time range and visual change, with neighboring frames added when needed; without a timeline, the existing contact sheet |
| Official stills | The publisher's promotional stills; shown only if the work has them |
| Cover | This work's cover |
| Preview frame 1 to Preview frame 9 | The one preview frame you choose |

Visual tags come only from appearance, position, and scene tags in Peach's vocabulary that can be seen directly. The result shows how many images were actually analyzed, and each suggestion marks the frames it's based on. For timeline frames, click a timestamp to jump to that point in the player (open the video player first). For stills, open a still by its number. "Posture and camera observations" is for reference only and is never written as tags.

Check the tags and click "Accept selection". They're added the same way as text tags.

## What is sent to the AI service

Every request includes the task's prompt and the global prompt. In addition:

| Action | Sent to the selected AI service | Sent elsewhere |
| --- | --- | --- |
| Ask how to use Peach | Your question, the previous help exchange, the public sources found, and any attachment | When Peach needs peach.video, it sends only the public help topic; Peach reads the public manual, source code, and discussions for your version from GitHub |
| Search for works or plan library actions | Your request, the previous search filters, the previous help exchange, and the tag vocabulary | For Discover Outside the Library, search terms go to JavDB |
| Translate title and synopsis | The work's original title and synopsis | Nothing |
| Suggest tags from text | Title, synopsis, source tags not mapped to the vocabulary, and the tags available to choose from | Nothing |
| Suggest visual tags: cover or single frame | The one image you chose, downscaled before sending | Nothing |
| Suggest visual tags: auto-select key frames | The selected thumbnails, up to 24 | Nothing |
| Suggest visual tags: official stills | The stills, up to 12 | Nothing |
| Custom task | The task prompt, the text you add, and attachments | Nothing |

When you search for works, the AI only turns your request into filters. Your library data isn't sent to the AI service, and Peach runs the search itself.

Before sending, the page names the recipient next to the action, for example "Generating suggestions sends the work’s title and available related text to …" in the work details window, and the note below the AI Assistant's input box. With a custom endpoint, the note shows both the service name and its address.

## Check usage

"Settings → AI connections → AI usage" shows the requests Peach made:

- "Peach usage history" shows tokens or requests per day (switch in "Usage metric"). Choose the last 7, 30, or 90 days in "Date range", and filter by service in "Usage service". Below the chart, usage is listed by task and model. Failed requests that still returned usage are counted. Some services don't report token counts, which shows as "Tokens unavailable".
- "Account and Peach usage" compares Peach's records with your provider account:
  - DeepSeek shows the current account balance.
  - For Claude and OpenAI organization usage, set `ANTHROPIC_ADMIN_KEY` or `OPENAI_ADMIN_KEY` in the environment where Peach runs. If it isn't set, the page tells you.
  - For a ChatGPT plan, click "View ChatGPT plan usage" to check on ChatGPT.
  - Custom providers and connections with a changed endpoint show only the requests Peach made. Check total account usage with the provider.
  - "Open provider usage" opens the provider's usage page.

"AI usage" below the AI Assistant's input box shows the requests and tokens for the current chat.

## Troubleshooting

| Symptom or message | What to do |
| --- | --- |
| "Open AI Connections on the device running Peach to manage services, tasks, and prompts." | Make the change on the computer running Peach. On Docker or a NAS, enter the key with the [terminal command](#hosts-without-a-desktop) |
| "Saved AI services are unavailable over public or proxied connections." | Open Peach directly on your LAN, or on the computer running Peach |
| "To use AI on this device, set an access password under Network and access on that computer…" | Set an access password as described in [Network access](../deploy/NETWORK_ACCESS.md#access-password-and-access-token), then sign in on this device |
| "Submit API keys over HTTPS or through the local loopback address." | Open Peach through a loopback address on the computer running it, or over HTTPS, or use the terminal command |
| "The AI service rejected the credentials. Check the API key and access permissions." | In the provider's console, check that the key is valid and has model access, then enter it again and save |
| "Check the API base URL, DNS, and port." | Check the address and port. Remote addresses must use HTTPS, domain names must resolve to public addresses, and the address must not redirect |
| "The endpoint changed. Enter the API key for the new endpoint." | Enter the key again after changing the address or protocol |
| The model list is empty, or "This connection returned no models." appears | Click "Reload models". If a custom provider has no model catalog, click "Enter model ID manually" |
| "This model ID is missing from the catalog…" | Click "Load models" and choose again, or check the model ID you entered manually |
| The AI Assistant shows "Some providers’ model lists couldn’t be loaded." | Click "Reload models" in the model menu |
| A ChatGPT plan shows "Plan usage not authorized" or "Connection failed" | Connect again and allow plan usage on the ChatGPT authorization page. If authorization timed out, connect again |
| "Peach could not reach ChatGPT." | Check that the computer running Peach can reach ChatGPT, then connect again |
| "The service set for this task is disconnected." | Reconnect that service, choose another service in "Tasks and prompts", or click "Restore default model settings" |
| "The service endpoint changed. Save the task connection settings again" | Open the custom task, choose the service and model again, and save |
| "The AI service is out of quota. Check your usage and billing." or "The AI service is receiving too many requests. Try again shortly." | Check your quota and billing with the provider, or try again later |
| "The model returned no usable result. Try again or choose another model." or "The model declined to process this input." | Try again, or choose another model in "Tasks and prompts" |
| "The AI service couldn't process the image." | Switch to a model that accepts images |
| "The work’s metadata or settings changed. Refresh and try again." or "The connection or candidate expired…" | Refresh the page and generate again |
