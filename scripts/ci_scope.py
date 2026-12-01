"""主线选测的基线判定：相对哪一个已验证的主线提交算改动。

基线取不稳就不能缩小范围：强推之后旧提交不再是祖先，上一轮红了的提交从没被验证过。
调用方（`ci_plan.github_verified_base`）取不到基线时自行退回全量（ADR-0119）。
"""
from __future__ import annotations

import subprocess
from collections.abc import Callable, Iterable
from pathlib import Path


def verified_base(pipelines: Iterable[dict], current: str, usable: Callable[[str], bool]) -> str | None:
    """最近一次成功的主线运行里，不是本提交、且是本提交祖先的那个提交。

    强推之后旧提交不再是祖先，取不到就返回 None，由调用方退回全量；不拿推送前的提交
    顶替：上一轮红了的话，那个提交从没被验证过。
    """
    for pipeline in pipelines:
        sha = pipeline.get("sha") or ""
        if pipeline.get("status") == "success" and sha and sha != current and usable(sha):
            return sha
    return None


def ancestor_of_head(root: Path) -> Callable[[str], bool]:
    def usable(sha: str) -> bool:
        command = ["git", "-c", f"safe.directory={root.as_posix()}", "-C", str(root), "merge-base", "--is-ancestor", sha, "HEAD"]
        return subprocess.run(command, capture_output=True, check=False).returncode == 0
    return usable
