<!-- translated-from: docs/guide/CUSTOM_SOURCES.md sha256:40792fd74a8b -->

# Custom metadata sources

This document is for people who want Peach to also query a public JSON API: where to add it, how to fill in each field, and how the results are used. For the sites Peach supports out of the box, see [Supported sources](SOURCES.md). Sites that need a cookie, a sign-in, or a browser check can't be connected this way.

## Add a source

On the "Sources" page (open it from "Sources and sign-in" in "Settings → Feeds → Credentials"), find "Custom metadata sources". Each source stores a name, a fixed HTTPS API URL, a code format, field paths, the content types it applies to, and a connection mode. After you save a source, you can edit, test, enable, disable, or delete it.

- **API URL**: must contain one `{code}`, which is replaced with the code (release ID) at query time.
- **Code format**: as is, lowercase, remove hyphens, or hyphens to underscores.
- **Field paths**: join object keys or array indexes with dots, for example `data.title` or `items.0.title`. The code field is required. Title, studio (label), series, and release date are text; performers and tags are text arrays.
- **Content types**: you choose them. When codes look the same across different release systems, select only the type that actually covers the videos you're targeting.
- **Test**: enter a code in the test box and press Enter. The result appears in the current form.

This setup only works with APIs that return JSON from a single GET request. It doesn't parse HTML, CSS selectors, JSON-LD, or YAML rules, doesn't run scripts, and doesn't support multiple requests.

## API example

Configuration for the public 一本道 (1pondo) API:

| Field | Value |
| --- | --- |
| API URL | `https://www.1pondo.tv/dyn/phpauto/movie_details/movie_id/{code}.json` |
| Code format | Hyphens to underscores |
| Code field | `MovieID` |
| Title field | `Title` |
| Performers field | `ActressesJa` |
| Content type | Uncensored |

Peach already includes 一本道, so this example only shows how to fill in the form. You don't need to add it again.

## How results are used

- Enabled sources come after the built-in sources for that content type. When earlier sources already provide enough metadata, Peach doesn't ask further.
- A result counts only if the returned code field matches the code that was queried; the query URL alone doesn't prove it's the same video.
- Results from custom sources are only metadata awaiting confirmation. They're recorded with a confidence of 0.5, aren't written automatically, and must be confirmed in "Review".
- If you change the API URL, field mapping, code format, or connection mode, later results are recorded separately under the new rules. Enabling, disabling, or renaming a source doesn't affect existing records.
- Deleting a source doesn't delete metadata already fetched or review records.

## Network and security limits

- Only the default port 443 on public HTTPS domains is allowed. The URL can't contain a username, password, or fragment, redirects aren't followed, and domains that resolve to private network addresses are rejected.
- Each query has at most about 15 seconds and a response of at most 1 MiB. The system's DNS resolution can't be canceled midway, so the actual wait can exceed 15 seconds; if the time is already up when resolution returns, no request is sent.
- The connection mode can be direct or the Peach proxy. The Peach proxy reuses the saved connection settings and doesn't store separate credentials. TLS certificates are strictly verified as usual.
- The configuration is stored in `secrets/custom-metadata.json` in the credentials directory on this computer, not in the library database.

## Design reference

The declarative configuration, public address checks, and code matching are modeled on OpenAver (commit `502278a3e09c7520838ffb00b2ff080323a4cdcb`), without copying its implementation. Upstream supports many page rules and one- or two-step fetching; Peach keeps only single-step JSON.
