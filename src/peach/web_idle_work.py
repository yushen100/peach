"""网页服务空闲时生成本地预览和缩略图，预先准备页面数据。"""
from __future__ import annotations

import logging
import subprocess

from . import jav_poster_crop, timeline_sheets, timeline_sources, web_contract
from .background_work import window_open
from .jobs import DiskSpaceDenied
from .library_processing import ProcessingBusy, _generate_preview, _library_stages, _processing_lock, preview_readable
from .loudness_background import MEDIA_FLAGS
from .media import MediaNotFound, MediaUnavailable
from .media_processing_policy import metadata_only
from .playback_loudness import local_video
from .previews import PreviewUnavailable
from .update_tasks import is_pausing
from .web_state import path_version


LOGGER = logging.getLogger(__name__)


class IdleWork:
    def __init__(self, queue, contract, config, engine, resolver, guard, *, idle, writable,
                 stopping, aggregates, photo, cover, avatar):
        self.queue = queue
        self.contract = contract
        self.config = config
        self.engine = engine
        self.resolver = resolver
        self.guard = guard
        self.idle = idle
        self.writable = writable
        self.stopping = stopping
        self.aggregates = aggregates
        self.photo = photo
        self.cover = cover
        self.avatar = avatar
        self.processing = ProcessingBusy(config)
        self._aggregate_index = 0
        self._aggregate_revision = None

    def _allowed(self, flag: str) -> bool:
        if self.stopping() or not self.idle() or is_pausing(self.contract.db_path):
            return False
        if flag in {"previews_idle", "timeline_idle"} and metadata_only(self.contract.follow_state_root):
            return False
        prefs = self.queue.preferences()
        return prefs[flag] and window_open(prefs["window"])

    def step(self, prefs: dict) -> None:
        kinds = {kind for kind, flag in MEDIA_FLAGS.items() if prefs[flag]}
        if not kinds and not prefs["precompute_idle"]:
            self._aggregate_revision = None
            return
        if not self.processing.ready() or self.stopping() or not self.idle() or is_pausing(self.contract.db_path):
            return
        if metadata_only(self.contract.follow_state_root) or self.resolver.ffmpeg() is None:
            kinds -= {"preview", "timeline"}
        if not self.writable():
            kinds.discard("preview")
        if self._manual_timeline_running():
            kinds.discard("timeline")
        if kinds & {"cover", "avatar"} and self._allowed("images_idle"):
            self._collect_image_changes()
        entry = self.queue.first(kinds=kinds) if kinds else None
        if entry is not None:
            self._run_entry(entry)
        elif self._allowed("precompute_idle"):
            self._warm_page()
        else:
            self._aggregate_revision = None

    def _manual_timeline_running(self) -> bool:
        state = self.contract.thumbnail_job.snapshot() or {}
        return state.get("status") == "running" or bool(state.get("waiting_for_update"))

    def _collect_image_changes(self) -> None:
        versions = [path_version(self.contract.cover_root), path_version(self.contract.avatar_root)]

        def changed(since):
            for key, value in self.contract.cover_index().items():
                if int(value["version"], 16) >= since:
                    yield f"cover:{key}"
            for key, version in self.contract.avatar_root_index().entity_images.items():
                if int(version, 16) >= since:
                    yield f"avatar:{key}"

        self.queue.image_sources(versions, changed)

    def _warm_page(self) -> None:
        revision = self.contract.ledger_revision()
        if revision != self._aggregate_revision:
            self._aggregate_index = 0
            self._aggregate_revision = revision
        if self._aggregate_index < len(self.aggregates):
            path, args = self.aggregates[self._aggregate_index]
            self._aggregate_index += 1
            try:
                web_contract.dispatch_api_get(self.contract, path, args)
            except Exception:
                LOGGER.debug("Idle page precomputation failed: %s", path, exc_info=True)

    def _run_entry(self, entry) -> None:
        key, _version = entry
        kind, _, identity = key.partition(":")
        try:
            with _processing_lock(self.config, background=True, active=lambda: self._allowed(MEDIA_FLAGS[kind])) as active:
                if kind == "timeline":
                    permitted = active
                    active = lambda: permitted() and not self._manual_timeline_running()

                def checkpoint():
                    if not active():
                        raise InterruptedError
                    self.guard.check()

                checkpoint()
                if kind in {"preview", "timeline"}:
                    self._video(kind, int(identity), checkpoint)
                else:
                    self._image(kind, identity)
        except (DiskSpaceDenied, ProcessingBusy, InterruptedError):
            return
        except (MediaNotFound, MediaUnavailable, PreviewUnavailable, OSError, ValueError, subprocess.SubprocessError):
            LOGGER.warning("Idle processing failed for %s", kind, exc_info=True)
        self.queue.complete(entry)

    def _video(self, kind, asset_id, checkpoint):
        if metadata_only(self.contract.follow_state_root):
            raise InterruptedError
        with self.contract.database.read_connection() as connection:
            row = connection.execute(
                "SELECT id,path,name,duration,location,snapshot_path FROM asset "
                "WHERE id=? AND medium='video' AND location='local' AND disposal IS NULL", (asset_id,),
            ).fetchone()
        if row is None or not preview_readable(row, self.config):
            return
        located = local_video(self.engine, asset_id)
        if located is None:
            return
        path, _stat = located
        if kind == "preview":
            if self.writable() and "preview" in _library_stages(self.config)(row["path"]):
                _generate_preview(self.config, dict(row), self.contract.database, self.resolver, progress=checkpoint)
            return

        root = self.contract.timeline_root
        duration = float(row["duration"] or 0)
        if duration <= 0:
            from .media_probe import measure
            probe = self.resolver.ffprobe()
            if probe is not None:
                duration = float(measure(str(probe.path), asset_id, str(path))[0] or 0)
        interval = timeline_sheets.INTERVALS["coarse"]
        if duration < interval * 2 or timeline_sources.discover(path, duration) is not None:
            return
        tool = self.resolver.ffmpeg()
        if tool is None:
            raise InterruptedError

        def frame_active():
            checkpoint()
            return True

        timeline_sheets.build(str(tool.path), str(path), duration, root, asset_id, interval,
                              active=frame_active, keep_current=True)

    def _image(self, kind, identity):
        if kind == "photo":
            asset = self.engine.asset(int(identity))
            if asset.location == "local":
                path, stat = self.engine.filesystem.located(asset)
                if stat is not None and not path.drive.startswith("\\\\"):
                    self.photo.thumbnail(asset.id, path)
        elif kind == "cover":
            path = self.contract.cover_path(identity)
            if path is not None:
                self.cover.thumbnail(path.stem, path)
                front = jav_poster_crop.front_path(path)
                if front.is_file():
                    self.cover.thumbnail(f"{path.stem}.{jav_poster_crop.FRONT_DIRECTORY}", front)
        elif kind == "avatar":
            self.avatar.thumbnail(identity, self.contract.avatar_root / f"{identity}.img")
