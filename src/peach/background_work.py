"""本机的可选后台预计算设置。"""
import json
import re
from datetime import datetime
from pathlib import Path

from .fsutil import atomic_write_text
from .user_messages import UserValueError


FILENAME = "background-work.json"
IDLE_FLAGS = ("loudness_idle", "previews_idle", "timeline_idle", "images_idle", "precompute_idle")
WINDOW_TIME = re.compile(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]")


def idle_preferences(body: dict) -> dict:
    changes = {key: body[key] for key in IDLE_FLAGS if key in body}
    if any(type(value) is not bool for value in changes.values()):
        raise UserValueError("errors.backgroundWork.invalidLoudness")
    if "window" in body:
        window = body["window"]
        if window is not None and (
            not isinstance(window, dict) or window.keys() != {"start", "end"}
            or any(not isinstance(value, str) or not WINDOW_TIME.fullmatch(value) for value in window.values())
            or window["start"] == window["end"]
        ):
            raise UserValueError("errors.backgroundWork.invalidWindow")
        changes["window"] = window
    return changes


def window_open(window, *, now: datetime | None = None) -> bool:
    if window is None:
        return True
    minute = (now or datetime.now()).strftime("%H:%M")
    start, end = window["start"], window["end"]
    return start <= minute < end if start < end else minute >= start or minute < end


def enabled(state_root: Path) -> bool:
    try:
        state = json.loads((state_root / FILENAME).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return False
    return isinstance(state, dict) and state.get("precompute") is True


def save(state_root: Path, precompute: object) -> bool:
    if type(precompute) is not bool:
        raise UserValueError("errors.backgroundWork.invalidPrecompute")
    atomic_write_text(state_root / FILENAME, json.dumps({"precompute": precompute}) + "\n")
    return precompute
