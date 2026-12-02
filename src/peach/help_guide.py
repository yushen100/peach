"""Short excerpts of the public Peach guide for unavailable website search."""
from __future__ import annotations

import json
import re
from urllib.parse import quote, unquote

from . import __version__, interface_text
from .project_root import PROJECT_ROOT

HELP_ROUTING = json.loads((PROJECT_ROOT / 'resources/help-routing.json').read_text(encoding='utf-8'))

DOCS = f"https://github.com/peach-mitao/peach/blob/v{quote(__version__, safe='')}/docs/"

# Keep the excerpts in the server locale files aligned with these public manuals.
# English manuals sit at the default path under docs/; their Chinese sources sit under docs/zh-CN/.
MANUALS = HELP_ROUTING["manuals"]
GUIDES = MANUALS["zh-CN"]


def manual_language(language: str) -> str:
    return "zh-CN" if language.startswith("zh") else "en"


def manual_location(location: str, language: str) -> str:
    """A manual location relative to docs/ for the given interface language."""
    if location.startswith("https://") or manual_language(language) == "en":
        return location
    return "zh-CN/" + location


def manual(topic: str, language: str) -> str:
    return manual_location(MANUALS[manual_language(language)][topic], language)


def limit_excerpt(markdown: str, limit: int) -> str:
    """Keep a clipped Markdown table readable by omitting a partial final row."""
    excerpt = markdown[:limit]
    if len(markdown) > limit and markdown[limit] != "\n":
        before, separator, last_line = excerpt.rpartition("\n")
        if separator and last_line.lstrip().startswith("|"):
            return before.rstrip()
    return excerpt.rstrip()


def guide_topics(query: str, topic: object) -> list[str]:
    if isinstance(topic, str) and topic in GUIDES:
        return [topic]
    text = query.casefold()
    scores = {}
    for key in GUIDES:
        terms = {term.casefold() for term in HELP_ROUTING["keywords"][key]}
        lengths = [len(term) for term in terms if term and (
            re.search(rf"(?<!\d){term}(?!\d)", text) if term.isascii() and term.isdecimal() else term in text
        )]
        if lengths:
            scores[key] = max(lengths), len(lengths)
    matches = sorted(scores, key=scores.__getitem__, reverse=True)[:2]
    if matches and matches[0] == "install_overview":
        if re.search(r"(?<![a-z0-9])(?:windows|win(?:10|11))(?![a-z0-9])", text):
            matches[0] = "install_windows"
        elif re.search(r"(?<![a-z0-9])(?:mac(?:os)?|macbook|dmg)(?![a-z0-9])", text) or HELP_ROUTING["mac_alias"] in text:
            matches[0] = "install_macos"
    return matches


def find_guide(query: str, topic: object, language: str) -> list[dict[str, str]]:
    guides = interface_text.subtree("server:helpGuide", "zh-CN" if language.startswith("zh") else "en")
    matches = guide_topics(query, topic)
    result = []
    for key in matches:
        path = manual(key, language)
        url = path if path.startswith("https://") else DOCS + unquote(path)
        result.append({"url": url, "excerpt": guides[key]["excerpt"]})
    return result
