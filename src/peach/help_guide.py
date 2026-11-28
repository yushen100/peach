"""Short excerpts of the public Peach guide for unavailable website search."""
from __future__ import annotations

from urllib.parse import unquote

from . import interface_text

DOCS = "https://github.com/peach-mitao/peach/blob/master/docs/"

# Keep the excerpts in the server locale files aligned with these public manuals.
GUIDES = {
    "install": "DOCKER.md#nas-%E5%BF%AB%E9%80%9F%E5%BC%80%E5%A7%8B",
    "mobile": "TESTING_DESKTOP.md#%E4%BB%8E%E5%85%B6%E4%BB%96%E8%AE%BE%E5%A4%87%E6%89%93%E5%BC%80",
    "storage": "OPERATIONS.md#%E5%AD%98%E5%82%A8%E7%A9%BA%E9%97%B4%E4%B8%8E%E8%BF%81%E7%A7%BB%E6%95%B0%E6%8D%AE%E7%9B%AE%E5%BD%95",
    "cloud": "CLOUDDRIVE.md",
    "troubleshoot": "DIAGNOSTICS.md",
}


def find_guide(query: str, topic: object, language: str) -> list[dict[str, str]]:
    english = interface_text.subtree("server:helpGuide", "en")
    chinese = interface_text.subtree("server:helpGuide", "zh-CN")
    guides = chinese if language.startswith("zh") else english
    if isinstance(topic, str) and topic in GUIDES:
        matches = [topic]
    else:
        text = query.casefold()
        scores = [
            (key, sum(term in text for guides in (english, chinese) for term in guides[key]["terms"].split("|")))
            for key in GUIDES
        ]
        matches = [key for key, score in sorted(scores, key=lambda item: item[1], reverse=True) if score][:2]
    return [{"url": DOCS + unquote(GUIDES[key]), "excerpt": guides[key]["excerpt"]} for key in matches]
