"""等待 Peach 空闲，再预先测量新入库和完整缓存的视频。"""
from __future__ import annotations

import asyncio
import json
import logging
from pathlib import Path
import sqlite3
from time import time_ns
from uuid import uuid4

from filelock import FileLock

from .fsutil import atomic_write_text
from .background_work import IDLE_FLAGS, window_open
from .media import MediaNotFound, MediaUnavailable
from .update_tasks import state_for


LOGGER = logging.getLogger(__name__)
CHECK_SECONDS = 5
MEDIA_FLAGS = {"preview": "previews_idle", "timeline": "timeline_idle", "photo": "images_idle",
               "cover": "images_idle", "avatar": "images_idle"}


class LoudnessQueue:
    def __init__(self, db_path):
        self.path = state_for(Path(db_path)).parent / "loudness-background.json"
        self.lock = FileLock(str(self.path) + ".lock")

    def _read(self) -> dict:
        try:
            return json.loads(self.path.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return {"enabled": False, "pending": {}}

    def _write(self, state: dict) -> None:
        atomic_write_text(self.path, json.dumps(state))

    def enabled(self) -> bool:
        return self.preferences()["loudness_idle"]

    def preferences(self) -> dict:
        state = {}
        if self.path.is_file():
            with self.lock:
                state = self._read()
        saved = state.get("preferences", {})
        return {**{key: saved.get(key, False) for key in IDLE_FLAGS},
                "loudness_idle": state.get("enabled", False), "window": saved.get("window")}

    def set_enabled(self, enabled: bool) -> None:
        self.configure({"loudness_idle": enabled})

    def configure(self, changes: dict) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.lock:
            state = self._read()
            preferences = state.setdefault("preferences", {})
            if changes.get("images_idle") and not preferences.get("images_idle"):
                preferences["images_since"] = time_ns()
                state.pop("image_sources", None)
            state["enabled"] = changes.get("loudness_idle", state["enabled"])
            preferences.update({key: value for key, value in changes.items() if key != "loudness_idle"})
            self._write(state)

    def image_sources(self, versions, collect) -> None:
        with self.lock:
            state = self._read()
            preferences = state.get("preferences", {})
            observed = state.get("image_sources", {})
            since = preferences.get("images_since")
            if not since or not preferences.get("images_idle") or versions == observed.get("versions"):
                return
        started = time_ns()
        # 枚举期间新落盘的文件，下一次从本轮开始的时间继续查。
        baseline = max(since, observed.get("started", since))
        entries = list(collect(baseline))
        with self.lock:
            state = self._read()
            preferences = state.get("preferences", {})
            if preferences.get("images_idle") and preferences.get("images_since") == since:
                state["pending"].update((key, uuid4().hex) for key in entries)
                state["image_sources"] = {"versions": versions, "started": started}
                self._write(state)

    def enqueue(self, identities) -> None:
        if not identities or not self.path.is_file():
            return
        try:
            with self.lock:
                state = self._read()
                if state["enabled"]:
                    state["pending"].update((str(identity), uuid4().hex) for identity in identities)
                    self._write(state)
        except (OSError, ValueError, sqlite3.Error):
            LOGGER.exception("Could not queue background loudness analysis")

    def enqueue_assets(self, connection, asset_ids) -> None:
        if not self.path.is_file():
            return
        try:
            with self.lock:
                state = self._read()
                preferences = state.get("preferences", {})
                video = [name for name in ("preview", "timeline") if preferences.get(MEDIA_FLAGS[name])]
                photos = preferences.get("images_idle")
                if not (video or photos or state["enabled"]):
                    return
                entries = []
                for start in range(0, len(asset_ids), 900):
                    ids = asset_ids[start:start + 900]
                    for identity, medium in connection.execute(
                        "SELECT id, medium FROM asset WHERE location='local' AND disposal IS NULL "
                        "AND medium IN ('video', 'image') AND id IN (" + ",".join("?" * len(ids)) + ")", ids,
                    ):
                        if medium == "video":
                            entries.extend(f"{kind}:{identity}" for kind in video)
                            if state["enabled"]:
                                entries.append(str(identity))
                        elif photos:
                            entries.append(f"photo:{identity}")
                if entries:
                    state["pending"].update((key, uuid4().hex) for key in entries)
                    self._write(state)
        except (OSError, ValueError, sqlite3.Error):
            LOGGER.exception("Could not queue new assets for idle processing")

    def first(self, *, kinds: set[str] | None = None) -> tuple[str, str] | None:
        with self.lock:
            state = self._read()
            return next(((key, version) for key, version in state["pending"].items()
                         if self._selected(key, state, kinds)), None)

    @staticmethod
    def _selected(key, state, kinds):
        kind = key.partition(":")[0]
        flag = MEDIA_FLAGS.get(kind)
        if kinds is None:
            return flag is None
        return kind in kinds and state.get("preferences", {}).get(flag)

    def complete(self, entry: tuple[str, str]) -> None:
        with self.lock:
            state = self._read()
            key, version = entry
            if state["pending"].get(key) == version:
                del state["pending"][key]
                self._write(state)


class IdleLoudness:
    def __init__(self, queue, analyzer, locate, available, *, other_work=None):
        self.queue = queue
        self.analyzer = analyzer
        self.locate = locate
        self.available = available
        self.other_work = other_work
        self.current = None

    def step(self) -> None:
        preferences = self.queue.preferences()
        allowed = window_open(preferences["window"])
        enabled = allowed and preferences["loudness_idle"]
        if self.current is not None:
            entry, future = self.current
            if not future.done():
                if not enabled or not self.available():
                    self.analyzer.interrupt_background()
                return
            if future.result():
                self.queue.complete(entry)
            self.current = None
            if allowed and self.other_work is not None:
                self.other_work.step(preferences)
                return
        if not allowed or not self.analyzer.background_ready():
            return
        entry = self.queue.first() if enabled else None
        if entry is None or not self.available():
            if self.other_work is not None:
                self.other_work.step(preferences)
            return
        key, _ = entry
        identity = int(key) if key.isdecimal() else key
        try:
            located = self.locate(identity)
        except (MediaNotFound, MediaUnavailable):
            located = None
        if located is None:
            self.queue.complete(entry)
            return
        path, stat = located
        with self.queue.lock:
            current = self.queue.preferences()
            if not current["loudness_idle"] or not window_open(current["window"]):
                return
            status, future = self.analyzer.prepare_background(identity, path, stat)
        if future is not None:
            self.current = entry, future
        elif status in {"ready", "unavailable"}:
            self.queue.complete(entry)

    async def run(self, stop: asyncio.Event) -> None:
        while not stop.is_set():
            try:
                await asyncio.to_thread(self.step)
            except (OSError, ValueError, sqlite3.Error):
                LOGGER.exception("Could not process the background loudness queue")
            try:
                await asyncio.wait_for(stop.wait(), timeout=CHECK_SECONDS)
            except TimeoutError:
                pass
