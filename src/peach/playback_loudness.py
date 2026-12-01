"""测量本机视频文件的音轨，供播放器应用固定响度增益。"""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import logging
import math
import os
from pathlib import Path
import re
import subprocess
from threading import Lock
from time import monotonic

from .ffmpeg import FFmpegResolver
from .fsutil import atomic_write_text
from .catalog_rules import VIDEO_EXTENSIONS


LOGGER = logging.getLogger(__name__)
TARGET_LUFS = -18
PEAK_LIMIT_DBTP = -2
MAX_BOOST_DB = 6
IDLE_SECONDS = 60
MEASURE_FILTER = "ebur128=peak=true:dualmono=true:framelog=verbose"
SUMMARY = re.compile(
    rb"Integrated loudness:\s+I:\s*(-?\d+(?:\.\d+)?) LUFS\b"
    rb".*?True peak:\s+Peak:\s*(-?\d+(?:\.\d+)?|-inf) dBFS\b",
    re.S,
)


def playback_gain(loudness: float, true_peak: float) -> float:
    return round(min(TARGET_LUFS - loudness, PEAK_LIMIT_DBTP - true_peak, MAX_BOOST_DB), 2)


def _file_generation(source: Path, stat: os.stat_result) -> str:
    return hashlib.sha256(f"{source}\0{stat.st_size}\0{stat.st_mtime_ns}".encode()).hexdigest()


def _measurement(stderr: bytes) -> tuple[float, float] | None:
    match = SUMMARY.search(stderr)
    if match is None:
        raise ValueError("loudness summary unavailable")
    loudness, peak = map(float, match.groups())
    if loudness <= -70 or not math.isfinite(peak):
        return None
    # 真峰值摘要保留一位小数，为四舍五入预留半个最小刻度。
    return loudness, round(peak + 0.05, 2)


def local_video(engine, asset_id: int):
    from . import strm

    asset = engine.asset(asset_id)
    if asset.location != "local":
        return None
    path, stat = engine.filesystem.located(asset)
    suffix = path.suffix.lower()
    if (stat is None or path.drive.startswith("\\\\") or suffix not in VIDEO_EXTENSIONS
            or strm.is_pointer(path) or suffix in strm.DISC_SUFFIXES):
        return None
    return path, stat


def cached_video(cache, key: str):
    found = cache.stored(key)
    if found is None:
        return None
    path, metadata = found
    mime = metadata["headers"].get("content-type", "").partition(";")[0].strip().lower()
    if metadata.get("status") != 200 or not mime.startswith("video/"):
        return None
    try:
        return path, path.stat()
    except OSError:
        return None


class PlaybackLoudness:
    def __init__(self, resolver: FFmpegResolver, cache_root: Path):
        self.resolver = resolver
        self.cache_root = cache_root
        self._lock = Lock()
        self._worker = ThreadPoolExecutor(max_workers=1, thread_name_prefix="PeachLoudness")
        self._pending: tuple[Path, str] | None = None
        self._closed = False
        self._process: subprocess.Popen | None = None
        self._last_activity = monotonic()
        self._background = False
        self._interrupted = False

    def result(self, identity: str | int, source: Path, stat: os.stat_result, *, prepare: bool = False
               ) -> tuple[float | None, str]:
        """返回增益和准备状态，按要求在后台测量当前文件。"""
        gain, status, _future = self._result(identity, source, stat, prepare=prepare, background=False)
        return gain, status

    def prepare_background(self, identity: str | int, source: Path, stat: os.stat_result):
        _gain, status, future = self._result(identity, source, stat, prepare=True, background=True)
        return status, future

    def _result(self, identity, source, stat, *, prepare, background):
        generation = _file_generation(source, stat)
        name = str(identity) if isinstance(identity, int) else hashlib.sha256(identity.encode()).hexdigest()
        cache = self.cache_root / f"{name}.json"
        with self._lock:
            try:
                saved = json.loads(cache.read_text(encoding="utf-8"))
                if saved["generation"] == generation:
                    if saved["measurement"] is None:
                        return None, "unavailable", None
                    loudness, peak = saved["measurement"]
                    if math.isfinite(loudness) and math.isfinite(peak):
                        return playback_gain(loudness, peak), "ready", None
            except (OSError, ValueError, TypeError, KeyError):
                pass
            if self._closed:
                return None, "unavailable", None
            pending = cache, generation
            if self._pending == pending:
                return None, "measuring", None
            if self._pending is not None:
                return None, "busy", None
            if prepare:
                if background and not self._idle():
                    return None, "busy", None
                self._pending = pending
                self._background = background
                self._interrupted = False
                future = self._worker.submit(self._measure, source, generation, cache)
                return None, "measuring", future
        return None, "unmeasured", None

    def _idle(self) -> bool:
        return monotonic() - self._last_activity >= IDLE_SECONDS

    def background_ready(self) -> bool:
        with self._lock:
            return not self._closed and self._pending is None and self._idle()

    def note_activity(self) -> None:
        with self._lock:
            self._last_activity = monotonic()
            self._interrupt_background()

    def _interrupt_background(self) -> None:
        if self._background and not self._interrupted:
            self._interrupted = True
            if self._process is not None:
                self._process.kill()

    def interrupt_background(self) -> None:
        with self._lock:
            self._interrupt_background()

    def _measure(self, source: Path, generation: str, cache: Path) -> bool:
        try:
            probe, ffmpeg = self.resolver.ffprobe(), self.resolver.ffmpeg()
            if probe is None or ffmpeg is None:
                return False
            stdout, _ = self._run([
                str(probe.path), "-v", "error", "-protocol_whitelist", "file",
                "-select_streams", "a", "-show_entries", "stream=channels",
                "-of", "json", str(source),
            ], timeout=10)
            streams = json.loads(stdout)["streams"]
            measurement = None
            # HLS 固定取第一轨，原文件可能默认选其他轨。只对单音轨的单声道或立体声应用补偿。
            if len(streams) == 1 and streams[0].get("channels") in (1, 2):
                _, stderr = self._run([
                    str(ffmpeg.path), "-nostdin", "-hide_banner", "-nostats", "-xerror", "-v", "info",
                    "-protocol_whitelist", "file", "-i", str(source), "-map", "0:a:0",
                    "-af", MEASURE_FILTER, "-f", "null", "-",
                ], timeout=180)
                measurement = _measurement(stderr)
            if _file_generation(source, source.stat()) == generation:
                cache.parent.mkdir(parents=True, exist_ok=True)
                atomic_write_text(cache, json.dumps({"generation": generation, "measurement": measurement}))
        except (OSError, ValueError, KeyError, subprocess.SubprocessError) as error:
            LOGGER.debug("Playback loudness analysis unavailable (%s)", type(error).__name__)
        finally:
            with self._lock:
                interrupted = self._interrupted or self._closed
                self._pending = None
                self._background = False
        return not interrupted

    def _run(self, command: list[str], *, timeout: int) -> tuple[bytes, bytes]:
        with self._lock:
            if self._closed or self._interrupted:
                raise OSError("loudness analysis stopped")
            process = subprocess.Popen(
                command, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
            )
            self._process = process
        try:
            stdout, stderr = process.communicate(timeout=timeout)
            if process.returncode:
                raise subprocess.CalledProcessError(process.returncode, command)
            return stdout, stderr
        except subprocess.TimeoutExpired:
            process.kill()
            process.communicate()
            raise
        finally:
            with self._lock:
                self._process = None

    def close(self) -> None:
        with self._lock:
            self._closed = True
            if self._process is not None:
                self._process.kill()
        self._worker.shutdown(cancel_futures=True)
