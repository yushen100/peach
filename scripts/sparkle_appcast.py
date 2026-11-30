"""给官方 generate_appcast 生成的 appcast 补写迁移号和更新日志，核对本版本条目后发布到 R2（ADR-0130）。

签名由 generate_appcast 完成，签名是否有效由发布作业用官方 sign_update --verify 核对；这里只管
Sparkle 工具不知道的 Peach 约束：本版本是最高版本，下载地址与大小对得上实际 DMG，迁移号和更新日志齐全。
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
if not __package__:
    sys.path.insert(0, str(ROOT))
    __package__ = "scripts"
sys.path.insert(0, str(ROOT / "src"))

from peach.interface_text import dev as t  # noqa: E402
from peach.sparkle_update import MIGRATION_HEAD, MIGRATION_NAMESPACE, migration_head

from . import changelog

SPARKLE = "http://www.andymatuschak.org/xml-namespaces/sparkle"
ET.register_namespace("sparkle", SPARKLE)
ET.register_namespace("peach", MIGRATION_NAMESPACE)
HEAD_TAG = f"{{{MIGRATION_NAMESPACE}}}{MIGRATION_HEAD.split(':', 1)[1]}"
VERSION_TAG = f"{{{SPARKLE}}}version"
NOTES_FORMAT = f"{{{SPARKLE}}}format"
XML_LANGUAGE = "{http://www.w3.org/XML/1998/namespace}lang"
NOTES_LANGUAGES = ("en", "zh-Hans")


def _version(text: str | None) -> tuple[int, ...]:
    if not text or not re.fullmatch(r"\d+(\.\d+){0,3}", text.strip()):
        raise ValueError(t("sparkle_appcast.badVersion", version=text))
    return tuple(int(part) for part in text.strip().split("."))


def _items(tree: ET.ElementTree) -> list[ET.Element]:
    channel = tree.getroot().find("channel")
    if channel is None:
        raise ValueError(t("sparkle_appcast.noChannel"))
    return channel.findall("item")


def _item(tree: ET.ElementTree, version: str) -> ET.Element:
    matches = [item for item in _items(tree) if item.findtext(VERSION_TAG) == version]
    if len(matches) != 1:
        raise ValueError(t("sparkle_appcast.entryCount", version=version, count=len(matches)))
    return matches[0]


def annotate(path: Path, version: str, head: int, *, document: str) -> None:
    tree = ET.parse(path)
    item = _item(tree, version)
    if not changelog.section_of(document, version):
        raise ValueError(t("changelog.noSectionForNotes", file=changelog.CHANGELOG, version=version))
    element = item.find(HEAD_TAG)
    if element is None:
        element = ET.SubElement(item, HEAD_TAG)
    element.text = str(head)
    # 一并补齐保留在更新源里的旧版本，它们的迁移号仍来自各自的发布。
    for entry in _items(tree):
        section = changelog.section_of(document, entry.findtext(VERSION_TAG, default=""))
        if not section:
            continue
        for description in entry.findall("description"):
            entry.remove(description)
        for language, notes in zip(NOTES_LANGUAGES, changelog.bilingual(section), strict=True):
            ET.SubElement(entry, "description", {XML_LANGUAGE: language, NOTES_FORMAT: "markdown"}).text = notes
    tree.write(path, encoding="utf-8", xml_declaration=True)


def verify(path: Path, *, version: str, dmg: Path, url_prefix: str, head: int) -> dict:
    """返回本版本条目的签名，供 sign_update --verify 使用。"""
    tree = ET.parse(path)
    item = _item(tree, version)
    for other in _items(tree):
        if other is not item and _version(other.findtext(VERSION_TAG)) >= _version(version):
            raise ValueError(t("sparkle_appcast.newerEntry"))
    enclosure = item.find("enclosure")
    if enclosure is None:
        raise ValueError(t("sparkle_appcast.noEnclosure"))
    if enclosure.get("url") != url_prefix + dmg.name:
        raise ValueError(t("sparkle_appcast.urlMismatch", url=enclosure.get('url')))
    if enclosure.get("length") != str(dmg.stat().st_size):
        raise ValueError(t("sparkle_appcast.sizeMismatch"))
    signature = enclosure.get(f"{{{SPARKLE}}}edSignature")
    if not signature:
        raise ValueError(t("sparkle_appcast.noSignature"))
    if item.findtext(HEAD_TAG) != str(head):
        raise ValueError(t("sparkle_appcast.migrationMismatch"))
    if not item.findtext(f"{{{SPARKLE}}}minimumSystemVersion"):
        raise ValueError(t("sparkle_appcast.noMinimumSystem"))
    languages = {description.get(XML_LANGUAGE) for description in item.findall("description")
                 if description.get(NOTES_FORMAT) == "markdown" and (description.text or "").strip()}
    if not languages.issuperset(NOTES_LANGUAGES):
        raise ValueError(t("sparkle_appcast.missingReleaseNotes"))
    return {"version": version, "signature": signature}


def add_delta(feed: Path, version: str, base: str, delta: Path, url_prefix: str, signature: str) -> None:
    if not signature or _version(base) >= _version(version):
        raise ValueError("Invalid Sparkle delta signature or source version")
    tree = ET.parse(feed)
    item = _item(tree, version)
    key = f"{{{SPARKLE}}}deltas"
    deltas = item.find(key)
    if deltas is None:
        deltas = ET.SubElement(item, key)
    source = f"{{{SPARKLE}}}deltaFrom"
    for entry in deltas.findall("enclosure"):
        if entry.get(source) == base:
            deltas.remove(entry)
    ET.SubElement(deltas, "enclosure", {
        "url": url_prefix + delta.name,
        "length": str(delta.stat().st_size),
        "type": "application/octet-stream",
        source: base,
        f"{{{SPARKLE}}}edSignature": signature,
    })
    tree.write(feed, encoding="utf-8", xml_declaration=True)


def publish_github_deltas(repo: str, tag: str, deltas: list[Path]) -> None:
    """发布增量包，重跑时回读同名资产并逐字节校验。"""
    from release_r2 import describe, verify_download

    release = subprocess.run(["gh", "release", "view", tag, "--repo", repo, "--json", "assets"],
                             check=True, capture_output=True, text=True, encoding="utf-8")
    names = {asset["name"] for asset in json.loads(release.stdout)["assets"]}
    for delta in deltas:
        if delta.name not in names:
            subprocess.run(["gh", "release", "upload", tag, "--repo", repo, str(delta)], check=True)
        verify_download(f"https://github.com/{repo}/releases/download/{tag}/{delta.name}", describe(delta))


def publish(feeds: list[Path], deltas: list[Path], *, github_repo: str, github_tag: str) -> list[dict]:
    """回读 GitHub 增量包和 R2 备份后，更新公开 appcast。"""
    from release_r2 import describe, rclone_environment, verify_download
    environment = rclone_environment()
    executable = environment.get("PEACH_RCLONE") or shutil.which("rclone")
    if not executable:
        raise ValueError(t("sparkle_appcast.rcloneRequired"))
    if deltas:
        publish_github_deltas(github_repo, github_tag, deltas)
    base = environment["PEACH_R2_PUBLIC_BASE"].rstrip("/")
    published = []
    with tempfile.TemporaryDirectory(prefix="peach-sparkle-") as directory:
        configuration = Path(directory) / "rclone.conf"
        configuration.touch()
        files = [(file, f"deltas/{file.name}") for file in deltas] + [(feed, feed.name) for feed in feeds]
        for file, relative in files:
            target = f"peach:{environment['PEACH_R2_BUCKET']}/sparkle/{relative}"
            subprocess.run([executable, "copyto", str(file), target, "--checksum", "--config", str(configuration),
                            "--header-upload", "Cache-Control: public, max-age=60"], env=environment, check=True)
            item = describe(file)
            # 公开入口缓存一分钟，裸地址可能还是上传前的旧文件或 404：带上本次摘要，取回刚写进 R2 的那份。
            verify_download(f"{base}/sparkle/{relative}?sha256={item['sha256']}", item)
            published.append(item)
    return published


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=t("sparkle_appcast.description"))
    commands = parser.add_subparsers(dest="command", required=True)
    for name in ("annotate", "verify"):
        command = commands.add_parser(name)
        command.add_argument("--appcast", type=Path, required=True)
        command.add_argument("--version", required=True)
        if name == "verify":
            command.add_argument("--dmg", type=Path, required=True)
            command.add_argument("--url-prefix", required=True)
    upload = commands.add_parser("publish")
    upload.add_argument("--github-repo", required=True)
    upload.add_argument("--github-tag", required=True)
    upload.add_argument("feeds", type=Path, nargs="+")
    upload.add_argument("--delta", type=Path, action="append", default=[])
    args = parser.parse_args(argv)
    head = migration_head(ROOT / "migrations")
    try:
        if args.command == "annotate":
            document = (ROOT / changelog.CHANGELOG).read_text(encoding="utf-8")
            annotate(args.appcast, args.version, head, document=document)
            result = {"version": args.version, "migration_head": head}
        elif args.command == "verify":
            result = verify(args.appcast, version=args.version, dmg=args.dmg, url_prefix=args.url_prefix, head=head)
        else:
            result = publish(args.feeds, args.delta, github_repo=args.github_repo, github_tag=args.github_tag)
    except (OSError, ValueError, ET.ParseError, subprocess.CalledProcessError) as error:
        print(t("sparkle_appcast.failed", error=error), file=sys.stderr)
        return 1
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
