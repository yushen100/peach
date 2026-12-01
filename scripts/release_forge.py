"""读 GitGud 项目接口，供制品备份核对包仓库；认证和 HTTP 传输复用 glab。"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from peach.interface_text import dev as t
from peach.user_agent import USER_AGENT
from peach.peach_proxy import read_url


class GitLabForge:
    def __init__(self, host: str, command):
        if not re.fullmatch(r"[a-zA-Z0-9.-]+(?::[0-9]+)?", host):
            raise ValueError(t("release_forge.badHost"))
        self.host = host
        self.command = command

    def api(self, repo: str, endpoint: str, *, public: bool = True):
        """`public=False` 给只有维护者凭据才读得到的端点：匿名重试注定再被拒，直接抛出。"""
        executable = os.environ.get("PEACH_GLAB") or shutil.which("glab")
        if not executable:
            raise ValueError(t("release_forge.glabRequired"))
        path = f"projects/{quote(repo, safe='')}/{endpoint}"
        try:
            return json.loads(self.command(executable, "api", "--hostname", self.host,
                                           "--method", "GET", path))
        except subprocess.CalledProcessError as error:
            if not public or not any(status in (error.stderr or "") for status in ("401", "403")):
                raise
            # 公开项目的只读元数据可匿名取得，不扩大本机细粒度凭据权限。
            request = Request(f"https://{self.host}/api/v4/{path}",
                              headers={"Accept": "application/json", "User-Agent": USER_AGENT})
            return json.loads(read_url(request.full_url, headers=dict(request.header_items()), timeout=60))
