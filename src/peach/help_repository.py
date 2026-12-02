"""Read Peach manuals and implementation for the running revision."""
from __future__ import annotations

import json
import re
from urllib.parse import quote, unquote, urlencode

import httpx
from bs4 import BeautifulSoup

from . import peach_proxy
from .help_guide import (GUIDES, HELP_ROUTING, MANUALS, limit_excerpt, manual as manual_path,
                         manual_language, manual_location, repository_ref)
from .http import USER_AGENT, HttpRequest, HttpxTransport, response_text
from .user_messages import UserValueError

REPO = "peach-mitao/peach"
SITE_REPO = "peach-mitao/peach-site"
_RAW = "https://raw.githubusercontent.com"
_API = "https://api.github.com"
TOPICS = tuple(GUIDES)
_RELATED_DOCS = {language: {**HELP_ROUTING["additional_manuals"][language],
                            "install_overview": (MANUALS[language]["install_macos"], MANUALS[language]["install"])}
                 for language in MANUALS}
_CODE = {
    "app_home": ("src/peach/routes_pages.py", "index"),
    "library_home": ("src/peach/routes_pages.py", "index"),
    "proxy": ("src/peach/peach_proxy.py", "http_client"),
    "assistant": ("src/peach/web_ai_library.py", "task_request"),
    "feedback": ("src/peach/diagnostics.py", "report"),
}
_APP_BLANK_REPORTS = (REPO, *HELP_ROUTING["community"]["app"])
_COMMUNITY = {
    "app_home": _APP_BLANK_REPORTS,
    "library_home": _APP_BLANK_REPORTS,
    "site_home": (SITE_REPO, *HELP_ROUTING["community"]["site"]),
}
_HEADING = re.compile(r"^(#{1,6})[ \t]+([^\n]+)$", re.MULTILINE)
_MAX_SOURCE_BYTES = 512_000


def _get(fetch, url: str, *, accept: str = "text/plain") -> str:
    request = HttpRequest("GET", url, {"Accept": accept})
    try:
        response = fetch(request, 4, _MAX_SOURCE_BYTES)
    except httpx.HTTPError:
        return ""
    if response.status != 200 or response.url != url or len(response.body) > _MAX_SOURCE_BYTES:
        return ""
    return response_text(response)


def _manual(fetch, repository: str, ref: str, location: str) -> dict[str, str] | None:
    path, _, fragment = location.partition("#")
    raw = _get(fetch, f"{_RAW}/{repository}/{ref}/{path}")
    slug = unquote(fragment)
    headings = list(_HEADING.finditer(raw))
    for index, match in enumerate(headings):
        title = match[2].strip()
        if re.sub(r"[^\w\s-]", "", title.casefold()).replace(" ", "-") != slug:
            continue
        end = next((heading.start() for heading in headings[index + 1:] if len(heading[1]) <= len(match[1])), len(raw))
        excerpt = raw[match.end():end].strip()
        return {"kind": "manual", "url": f"https://github.com/{repository}/blob/{ref}/{path}#{quote(slug)}",
                "excerpt": f"## {title}\n\n" + limit_excerpt(excerpt, 2200)}
    return None


def _implementation(fetch, repository: str, ref: str, path: str, name: str) -> dict[str, str] | None:
    raw = _get(fetch, f"{_RAW}/{repository}/{ref}/{path}")
    lines = raw.splitlines()
    for index, line in enumerate(lines):
        if name and not line.startswith((f"def {name}(", f"async def {name}(")):
            continue
        window = lines[index:index + 28]
        end = next((n for n, line in enumerate(window[1:], 1)
                    if line.startswith(("def ", "async def ", "class ", "@"))), len(window))
        code = "\n".join(window[:end]).rstrip()
        language = "python" if name else "html"
        return {"kind": "code", "url": f"https://github.com/{repository}/blob/{ref}/{path}#L{index + 1}-L{index + end}",
                "excerpt": "\x60\x60\x60" + language + "\n" + code + "\n\x60\x60\x60"}
    return None


def _community(fetch, repository: str, phrase: str, terms: tuple[str, ...]) -> list[dict[str, str]]:
    def matches(title: str) -> bool:
        return any(term in title.casefold() for term in terms)

    query = urlencode({"q": f'repo:{repository} is:issue "{phrase}"', "per_page": 5})
    raw = _get(fetch, f"{_API}/search/issues?{query}", accept="application/vnd.github+json")
    results: list[dict[str, str]] = []
    if raw:
        try:
            issues = json.loads(raw).get("items", [])
        except (ValueError, AttributeError):
            issues = []
        for row in issues if isinstance(issues, list) else []:
            if not isinstance(row, dict):
                continue
            number, title = row.get("number"), row.get("title")
            if type(number) is int and isinstance(title, str) and matches(title):
                body = row.get("body") or ""
                excerpt = title + ("\n\n" + body[:1000] if isinstance(body, str) and body else "")
                results.append({"kind": "issue", "url": f"https://github.com/{repository}/issues/{number}",
                                "excerpt": excerpt})
                break
    query = urlencode({"discussions_q": phrase})
    page = _get(fetch, f"https://github.com/{repository}/discussions?{query}", accept="text/html")
    for anchor in BeautifulSoup(page, "html.parser").select("a[href]") if page else ():
        href = anchor["href"]
        title = anchor.get_text(" ", strip=True)
        if re.fullmatch(rf"/{re.escape(repository)}/discussions/\d+", href) and matches(title):
            results.append({"kind": "discussion", "url": "https://github.com" + href, "excerpt": title})
            break
    return results


def sources(root, topic: str, language: str = "zh-CN") -> list[dict[str, str]]:
    if topic not in TOPICS:
        return []
    if topic == "site_home":
        repository, ref, document = SITE_REPO, "main", ""
    else:
        repository, ref, document = REPO, repository_ref(), "docs/" + manual_path(topic, language)
    result = []
    try:
        with peach_proxy.http_client(root=root, headers={"User-Agent": USER_AGENT}) as client:
            fetch = HttpxTransport(client, follow_redirects=False)
            if document and (manual := _manual(fetch, repository, ref, document)):
                result.append(manual)
            for location in _RELATED_DOCS[manual_language(language)].get(topic, ()):
                if related := _manual(fetch, repository, ref, "docs/" + manual_location(location, language)):
                    result.append(related)
            if topic in _CODE and (code := _implementation(fetch, repository, ref, *_CODE[topic])):
                result.append(code)
            if topic in _COMMUNITY:
                result.extend(_community(fetch, *_COMMUNITY[topic]))
    except UserValueError:
        pass
    return result
