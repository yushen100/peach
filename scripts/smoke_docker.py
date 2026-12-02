"""使用独立容器与临时卷验收镜像的首次设置、鉴权、配置重载和持久化。"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import subprocess
import sys
import time
import uuid

if str(Path(__file__).resolve().parents[1] / "src") not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from peach.interface_text import dev as t  # noqa: E402


PUBLISHED_IMAGES = ("longmeidao/peach:latest", "longmeidao/peach:edge")
# v0.57.0 之后直接发布 v0.59.0。旧镜像只提供 amd64，保留这个实际跳版的固定夹具。
V057_AMD64_IMAGE = "longmeidao/peach@sha256:0a4b3aef4acceb97546116469401053cb6f3483c78b3e56e55e3dacb9c57e3c1"


def docker(*arguments: str, check: bool = True) -> str:
    result = subprocess.run(["docker", *arguments], capture_output=True, text=True,
                            encoding="utf-8", check=check, timeout=180)
    return (result.stdout + (result.stderr if arguments[0] == "logs" else "")).strip()


def process_identity(name: str) -> str:
    """读取主进程，而不是 docker exec 新建进程的身份。"""
    return docker("exec", name, "python", "-c",
                  "from pathlib import Path; "
                  "fields={line.split(':',1)[0]:line.split(':',1)[1].strip() "
                  "for line in Path('/proc/1/status').read_text().splitlines() if ':' in line}; "
                  "print(fields['Uid'].split()[0]+':'+fields['Gid'].split()[0])")


def exec_as(name: str, identity: str, *arguments: str) -> str:
    """docker exec 不会经过镜像入口；测试进程显式使用 Peach 的运行身份。"""
    return docker("exec", "--user", identity, name, *arguments)


def process_groups(name: str) -> set[int]:
    raw = docker("exec", name, "python", "-c",
                 "from pathlib import Path; "
                 "line=next(line for line in Path('/proc/1/status').read_text().splitlines() "
                 "if line.startswith('Groups:')); print(line.split(':',1)[1].strip())")
    return {int(value) for value in raw.split()}


def run_failure(arguments: list[str]) -> tuple[int, str]:
    result = subprocess.run(["docker", "run", "--rm", "--network", "none", *arguments],
                            capture_output=True, text=True, encoding="utf-8", timeout=180)
    return result.returncode, (result.stdout + result.stderr).strip()


def request(name: str, path: str, *, authenticated: bool = True, body: dict | None = None,
            headers: dict | None = None, method: str | None = None):
    script = (
        "import json,urllib.request,urllib.error; from pathlib import Path; "
        "body=json.loads(__import__('sys').argv[1]); "
        "headers={'X-Token':Path('/data/secrets/auth-token').read_text().strip()} if body['auth'] else {}; "
        "headers=headers | (body['headers'] or {}); "
        "headers['Content-Type']='application/json'; "
        "req=urllib.request.Request('http://127.0.0.1:8900'+body['path'],"
        "data=json.dumps(body['body']).encode() if body['body'] is not None else None,"
        "headers=headers,method=body['method']); "
        "\ntry:\n"
        " response=urllib.request.urlopen(req,timeout=15)\n"
        " data=response.read()\n"
        " print(data.decode() if 'application/json' in response.headers.get('Content-Type','') "
        "else json.dumps({'status':response.status,'size':len(data)}))\n"
        "except urllib.error.HTTPError as error:\n"
        " print(json.dumps({'status':error.code}))\n"
    )
    return docker("exec", name, "python", "-c", script,
                  json.dumps({"auth": authenticated, "path": path, "body": body, "headers": headers, "method": method}))


def ready(name: str, *, setup: bool = False) -> None:
    """等到服务就绪；`setup` 为真时等的是全新数据卷上的首次设置服务（ADR-0149）。"""
    deadline = time.monotonic() + 90
    while time.monotonic() < deadline:
        try:
            response = json.loads(request(name, "/healthz?ready=1", authenticated=False))
            if "status" not in response and response.get("setup", False) == setup:
                return
            time.sleep(1)
        except subprocess.CalledProcessError:
            if docker("inspect", "-f", "{{.State.Running}}", name) != "true":
                raise RuntimeError(docker("logs", name)) from None
            time.sleep(1)
    raise RuntimeError(t("smoke_docker.notReady", logs=docker("logs", name)))


def scan_fixture(name: str) -> int:
    """由运行中的 Peach 扫描合成视频，生成一条正常的账本记录。"""
    exec_as(name, "1000:1000", "mkdir", "/data/smoke-media")
    exec_as(name, "1000:1000", "ffmpeg", "-v", "error", "-f", "lavfi",
            "-i", "color=c=black:s=64x64:r=1", "-t", "2", "-c:v", "libx264", "/data/smoke-media/fixture.mp4")
    configuration = json.loads(request(name, "/api/configuration"))
    assert configuration["media_sources"] == [], configuration["media_sources"]
    saved = json.loads(request(name, "/api/configuration", body={
        "revision": configuration["revision"], "port": configuration["port"], "scan_now": True,
        "media_sources": [{"location": "local", "path": "/data/smoke-media"}],
    }))
    assert saved.get("saved"), saved
    time.sleep(2)
    ready(name)
    deadline = time.monotonic() + 60
    while time.monotonic() < deadline:
        raw = exec_as(name, "1000:1000", "python", "-c",
                      "import sqlite3; print(sqlite3.connect('/data/database/ledger.db').execute("
                      "\"SELECT id FROM asset WHERE path LIKE '%fixture.mp4'\").fetchone())")
        if raw != "None":
            return int(raw.strip("(), "))
        time.sleep(1)
    raise AssertionError(t("smoke_docker.processingNotRegistered"))


def published_images(image: str) -> dict[str, str]:
    """拉取实际发布渠道并固定已下载的镜像 ID，同一镜像只跑一次升级。"""
    platform = docker("image", "inspect", "--format", "{{.Os}}/{{.Architecture}}", image)
    references = PUBLISHED_IMAGES + ((V057_AMD64_IMAGE,) if platform == "linux/amd64" else ())
    images = {}
    for reference in references:
        docker("pull", "--quiet", "--platform", platform, reference)
        identity = docker("image", "inspect", "--format", "{{.Id}}", reference)
        digests = docker("image", "inspect", "--format", "{{json .RepoDigests}}", reference)
        print(f"Published upgrade source {reference}: {digests}", flush=True)
        images.setdefault(identity, reference)
    return images


def published_upgrade_checks(name: str, previous: str, image: str) -> None:
    """用已发布镜像建立存量卷，再用待验收镜像打开同一份数据。"""
    volume, old, candidate = f"{name}-data", f"{name}-old", f"{name}-candidate"
    mount = f"type=volume,source={volume},target=/data"
    docker("volume", "create", volume)
    try:
        docker("run", "-d", "--name", old, "--hostname", name, "--network", "none", "--mount", mount, previous)
        ready(old, setup=True)
        done = json.loads(request(old, "/api/setup", authenticated=False, body={
            "media_dir": [], "skip_media": True, "scan_now": False, "access_enabled": True,
            "access_password": "smoke-password", "access_confirm": "smoke-password",
        }))
        assert done.get("url") == "/?onboarding=1", done
        time.sleep(2)
        ready(old)
        asset = scan_fixture(old)
        receipt = json.loads(request(old, "/api/activity",
                                     body={"id": asset, "position": 0.75, "duration": 2, "delta": 0.75}))
        assert receipt["leave_ratio"] == 3 / 8, receipt
        version = exec_as(old, "1000:1000", "python", "-c", "from peach import __version__; print(__version__)")
        # Exact seconds were added in 0.63.0. Earlier images used the leave ratio.
        exact = tuple(map(int, version.split("-")[0].split("."))) >= (0, 63, 0)
        memory_path = f"/api/player/memory?video=item:{asset}"
        position = {"seconds": 0.75, "updated_at": 1}
        if exact:
            receipt = json.loads(request(old, memory_path, body={"position": position}, method="PUT"))
            assert receipt["position"] == position, receipt
        previous_migrations = int(exec_as(old, "1000:1000", "python", "-c",
                                          "import sqlite3; from peach.config import DATABASE_PATH; "
                                          "print(sqlite3.connect(DATABASE_PATH).execute("
                                          "\"SELECT count(*) FROM schema_migration\").fetchone()[0])"))
        docker("stop", "--time", "75", old)
        docker("run", "-d", "--name", candidate, "--hostname", name, "--network", "none", "--mount", mount, image)
        ready(candidate)
        assert json.loads(request(candidate, "/api/items", authenticated=False)) == {"status": 401}
        assert json.loads(request(candidate, "/api/items")) is not None
        assert json.loads(request(candidate, f"/api/item?id={asset}"))["leave_ratio"] == 3 / 8
        if exact:
            assert json.loads(request(candidate, memory_path))["position"] == position
        media = json.loads(request(candidate, f"/stream?id={asset}", headers={"Range": "bytes=0-63"}))
        assert media == {"status": 206, "size": 64}, media
        exec_as(candidate, "1000:1000", "python", "-c", """
from contextlib import closing
import sqlite3
import sys
from peach.config import DATABASE_PATH, MIGRATIONS_DIR
from peach.migrations import plan

migrations, pending = plan(DATABASE_PATH, MIGRATIONS_DIR)
assert not pending
paths = [DATABASE_PATH]
previous_count = int(sys.argv[1])
if previous_count < len(migrations):
    backups = list(DATABASE_PATH.parent.glob("ledger.pre-migrate-*.db"))
    assert len(backups) == 1
    assert len(plan(backups[0], MIGRATIONS_DIR)[1]) == len(migrations) - previous_count
    paths.append(backups[0])
for path in paths:
    with closing(sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)) as connection:
        assert connection.execute("PRAGMA quick_check").fetchone()[0] == "ok"
        assert connection.execute("SELECT name FROM asset WHERE id=?", (int(sys.argv[2]),)).fetchone() == ("fixture.mp4",)
""", str(previous_migrations), str(asset))
    finally:
        docker("rm", "--force", candidate, check=False)
        docker("rm", "--force", old, check=False)
        docker("volume", "rm", volume, check=False)


def transcode_checks(name: str, identity: str = "1000:1000") -> None:
    """无 GPU 的容器核对 VAAPI 软件栈与应用的整片、分片软件回退。"""
    assert "vaapi" in exec_as(name, identity, "ffmpeg", "-hide_banner", "-hwaccels")
    assert "h264_vaapi" in exec_as(name, identity, "ffmpeg", "-hide_banner", "-encoders")
    assert "scale_vaapi" in exec_as(name, identity, "ffmpeg", "-hide_banner", "-filters")
    assert "vaapi" in exec_as(name, identity, "ffmpeg", "-hide_banner", "-h", "decoder=h264")
    exec_as(name, identity, "python", "-c",
            "import ctypes; from pathlib import Path; "
            "drivers=list(Path('/usr/lib').glob('*/dri/radeonsi_drv_video.so')); "
            "assert drivers, 'AMD VAAPI driver is missing'; ctypes.CDLL(str(drivers[0]))")
    # Intel iHD 只有 amd64 包，arm64 镜像不带。
    exec_as(name, identity, "python", "-c",
            "import ctypes, platform; from pathlib import Path; "
            "drivers=list(Path('/usr/lib').glob('*/dri/iHD_drv_video.so')); "
            "assert drivers or platform.machine() != 'x86_64', 'Intel VAAPI driver is missing'; "
            "[ctypes.CDLL(str(path)) for path in drivers[:1]]")
    exec_as(name, identity, "ffmpeg", "-v", "error", "-i", "/data/smoke-media/fixture.mp4",
            "-c:v", "mpeg4", "/data/smoke-media/transcode.mkv")
    exec_as(name, identity, "python", "-c",
            "import asyncio; from pathlib import Path; from peach.ffmpeg import FFmpegResolver; "
            "from peach.transcodes import TranscodeService; from peach.segments import HlsSegmentService; "
            "from peach.streaming import StreamSessionRegistry; "
            "root=Path('/data/smoke-media'); resolver=FFmpegResolver(root/'tools'); "
            "whole=TranscodeService(resolver,root/'mp4-cache'); "
            "assert not whole.hardware.encoders(resolver.ffmpeg().path), 'the smoke container must not have a GPU'; "
            "source=root/'transcode.mkv'; target,converted=whole.browser_path(95,source); "
            "assert converted and target.stat().st_size; target.rename(root/'converted.mp4'); "
            "hls=HlsSegmentService(resolver,root/'hls-cache',hardware=whole.hardware); "
            "segment=asyncio.run(hls.generate(source,0,1,asset_id=95,index=0,session='smoke',"
            "registry=StreamSessionRegistry(),transcode=True)); "
            "assert segment.stat().st_size; segment.rename(root/'converted.ts')")
    for filename in ("converted.mp4", "converted.ts"):
        report = json.loads(exec_as(name, identity, "ffprobe", "-v", "error",
                                    "-select_streams", "v:0",
                                    "-show_entries", "stream=codec_name,pix_fmt", "-of", "json",
                                    "/data/smoke-media/" + filename))
        assert report["streams"][0] == {"codec_name": "h264", "pix_fmt": "yuv420p"}, report


def tunnel_and_repair_checks(name: str, identity: str = "1000:1000") -> None:
    """用应用的搜索路径运行隧道客户端和索引修复工具，核对随镜像提供的对应源码。"""
    exec_as(name, identity, "python", "-c", """
import hashlib
import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from peach import mp4recover, settings_file, tunnel
from peach.ffmpeg import FFmpegResolver
from peach.mp4repair import _top_level

doc = Path('/usr/local/share/doc')
cloudflared = tunnel.resolve_binary()
assert cloudflared is not None
assert 'cloudflared version' in subprocess.check_output([cloudflared, '--version'], text=True)
assert 'Apache License' in (doc / 'cloudflared/LICENSE').read_text()
tools = settings_file.active().directory('tools')
untrunc = mp4recover.untrunc_path(tools)
assert untrunc is not None
source = doc / 'untrunc'
lock = json.loads((source / 'scripts/untrunc-sources.json').read_text())
assert lock['version'] in subprocess.check_output([untrunc, '-V'], text=True)
for entry in lock['sources']:
    with (source / 'sources' / entry['archive']).open('rb') as stream:
        assert hashlib.file_digest(stream, 'sha256').hexdigest() == entry['sha256']
assert (source / 'scripts/build_untrunc_linux.sh').is_file()
assert (source / 'LICENSE-untrunc').is_file() and (source / 'LICENSE-FFmpeg').is_file()
resolver = FFmpegResolver(tools / 'ffmpeg')
ffmpeg, ffprobe = resolver.ffmpeg().path, resolver.ffprobe().path
with TemporaryDirectory() as directory:
    root = Path(directory)
    reference = root / 'reference.mp4'
    subprocess.run([ffmpeg, '-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=128x96:rate=10',
                    '-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=48000', '-t', '2',
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', reference], check=True)
    with reference.open('rb') as stream:
        last = list(_top_level(stream))[-1]
    assert last[0] == b'moov'
    broken = root / 'broken.mp4'
    broken.write_bytes(reference.read_bytes()[:last[1]])
    result = mp4recover.recover(broken, [reference], untrunc=untrunc, ffmpeg=ffmpeg,
                                ffprobe=ffprobe, work=root / 'repaired')
    assert not mp4recover.missing_index(result.path) and result.coverage > .95
    assert abs(result.duration - 2) < .2
""")


def ocr_checks(name: str, identity: str = "1000:1000") -> None:
    """从镜像资源读取模型并通过独立 OCR 环境识别本地合成文字。"""
    text = exec_as(name, identity, "python", "-c",
                  "from pathlib import Path; from PIL import Image, ImageDraw, ImageFont; "
                  "from peach.image_ocr import ImageReader; "
                  "path=Path('/data/smoke-media/ocr.png'); "
                  "image=Image.new('RGB',(960,160),'white'); "
                  "ImageDraw.Draw(image).text((30,40),'SIGNUP BONUS DOWNLOAD APP',"
                  "font=ImageFont.load_default(size=40),fill='black'); image.save(path); "
                  "print(ImageReader(Path('/data/tools')).read([path])[0])")
    assert 'signup' in text.casefold() and 'download' in text.casefold(), text


def amane_checks(name: str, identity: str = "1000:1000") -> None:
    """断网容器直接载入随镜像分发的独立环境与全部站点类。"""
    runtime = "/app/amane-runtime"
    manifest = json.loads(exec_as(name, identity, "python", "-c",
        f"from pathlib import Path; print(Path('{runtime}/manifest.json').read_text())"))
    executable = runtime + "/" + manifest["executable"]
    report = json.loads(exec_as(name, identity, executable, "-X", "utf8",
                               "/app/tools/amane-bridge/bridge.py", "--self-check"))
    assert report["ok"] and report["amane"]["version"] == manifest["version"], report
    assert len(report["sites"]) == 20, report
    bridge = json.loads(request(name, "/api/scraping/amane-bridge"))
    assert bridge["python"] == executable, bridge
    assert bridge["installed"] is True and bridge["revision"] == manifest["revision"], bridge


def identity_checks(name: str, volume: str, image: str, extra_containers: list[str]) -> None:
    """已有卷换运行身份、group_add、只读数据卷与非法身份；name 是已停下验收的首个容器。"""
    # 同一个已有卷从 1000 迁移到 NAS 常用非 1000 身份。
    docker("rm", "--force", name)
    migrated = name + "-migrated"
    extra_containers.append(migrated)
    docker("run", "-d", "--name", migrated, "--network", "none",
           "--mount", f"type=volume,source={volume},target=/data",
           "-e", "PEACH_UID=1026", "-e", "PEACH_GID=1027", image)
    ready(migrated)
    assert process_identity(migrated) == "1026:1027"
    assert docker("exec", migrated, "stat", "-c", "%u:%g", "/data") == "1026:1027"
    assert docker("exec", migrated, "stat", "-c", "%u:%g",
                  "/data/database/ledger.db") == "1026:1027"
    assert docker("exec", migrated, "stat", "-c", "%u:%g", "/update") == "1026:1027"
    # docker exec 以 root 进来；peach 管理命令先换成服务身份，/data 里不能多出别的属主。
    docker("exec", migrated, "peach", "token")
    assert docker("exec", migrated, "find", "/data", "!", "-user", "1026", "-print", "-quit") == ""
    docker("restart", "--time", "75", migrated)
    ready(migrated)
    assert process_identity(migrated) == "1026:1027"

    # group_add 必须在降权后继续存在于主进程。
    docker("rm", "--force", migrated)
    grouped = name + "-grouped"
    extra_containers.append(grouped)
    docker("run", "-d", "--name", grouped, "--network", "none",
           "--mount", f"type=volume,source={volume},target=/data",
           "--group-add", "2468",
           "-e", "PEACH_UID=1026", "-e", "PEACH_GID=1027", image)
    ready(grouped)
    groups = process_groups(grouped)
    assert 2468 in groups and 0 not in groups, groups
    docker("rm", "--force", grouped)

    # 只读数据卷必须在应用启动前失败，不能先以 root 拉起服务。
    code, output = run_failure([
        "--mount", f"type=volume,source={volume},target=/data,readonly",
        "-e", "PEACH_UID=1026", "-e", "PEACH_GID=1027", image,
    ])
    assert code != 0 and "not writable" in output, output

    for values in (
        ["-e", "PEACH_UID="],
        ["-e", "PEACH_GID="],
        ["-e", "PEACH_UID=0"],
        ["-e", "PEACH_GID=-1"],
        ["-e", "PEACH_UID=abc"],
        ["-e", "PEACH_UID=4294967296"],
        ["-e", "PEACH_UID=1026", "-e", "UID=1027"],
    ):
        code, output = run_failure([*values, image])
        assert code != 0 and "PEACH_" in output, output


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("image")
    args = parser.parse_args()
    # 用待验收镜像生成配置，再交 Docker Compose 解析；不启动生成的服务。
    generated = docker("run", "--rm", "--network", "none", "--entrypoint", "python", args.image,
                       "-m", "peach.nas_setup", "--bind", "192.0.2.10", "--media", "/srv/videos",
                       "--render-device", "/dev/dri/renderD128", "--prepare-render")
    subprocess.run(["docker", "compose", "-f", "-", "config", "--quiet"], input=generated,
                   text=True, encoding="utf-8", check=True, timeout=30)
    name = "peach-smoke-" + uuid.uuid4().hex[:12]
    volume = name + "-data"
    extra_containers: list[str] = []
    try:
        docker("volume", "create", volume)
        docker("run", "-d", "--name", name, "--network", "none",
               "--mount", f"type=volume,source={volume},target=/data", args.image)
        ready(name, setup=True)
        # 全新数据卷不再自动初始化：先答首次设置，设访问密码，后面的未登录请求才是 401。
        assert docker("exec", name, "python", "-c",
                      "from pathlib import Path; print(Path('/data/config.toml').exists())") == "False"
        done = json.loads(request(name, "/api/setup", authenticated=False, body={
            "media_dir": [], "skip_media": True, "scan_now": False, "access_enabled": True,
            "access_password": "smoke-password", "access_confirm": "smoke-password"}))
        assert done.get("url") == "/?onboarding=1", done
        time.sleep(2)
        ready(name)
        assert process_identity(name) == "1000:1000"
        assert 0 not in process_groups(name)
        assert json.loads(request(name, "/api/items")) is not None
        assert json.loads(request(name, "/api/items", authenticated=False)) == {"status": 401}
        asset = scan_fixture(name)
        media = json.loads(request(name, f"/stream?id={asset}", headers={"Range": "bytes=0-63"}))
        assert media == {"status": 206, "size": 64}, media
        transcode_checks(name)
        tunnel_and_repair_checks(name)
        amane_checks(name)
        ocr_checks(name)
        config_path = "/data/config.toml"
        original = docker("exec", name, "cat", config_path)
        exec_as(name, "1000:1000", "python", "-c",
                "from pathlib import Path; Path('/data/state/configuration-reload.request').write_text('reload')")
        deadline = time.monotonic() + 15
        while time.monotonic() < deadline:
            marker = exec_as(name, "1000:1000", "python", "-c",
                             "from pathlib import Path; print(Path('/data/state/configuration-reload.request').exists())")
            if marker == "False":
                break
            time.sleep(0.5)
        assert marker == "False", t("smoke_docker.reloadNotConsumed")
        ready(name)
        exec_as(name, "1000:1000", "python", "-m", "peach", "doctor", "--startup-diagnostics", "workflow_probe")
        docker("restart", "--time", "75", name)
        ready(name)
        startup = json.loads(exec_as(name, "1000:1000", "python", "-m", "peach", "doctor",
                                     "--startup-diagnostics", "status"))
        assert not startup["pending"] and startup["capture"]["reason"] == "workflow_probe", startup
        assert startup["capture"]["status"] == "completed", startup
        assert docker("exec", name, "cat", config_path) == original
        assert process_identity(name) == "1000:1000"
        assert docker("exec", name, "stat", "-c", "%u:%g", "/data") == "1000:1000"

        identity_checks(name, volume, args.image, extra_containers)
        for index, (previous, reference) in enumerate(published_images(args.image).items()):
            print(f"Checking published Docker upgrade: {reference} -> {args.image}", flush=True)
            published_upgrade_checks(f"{name}-upgrade-{index}", previous, args.image)

        print(json.dumps({"image": args.image, "checks": ["first-setup", "non-root", "ready", "auth", "configuration",
                                                         "scan", "range", "vaapi-stack", "transcode-fallback", "tunnel-client", "mp4-recovery",
                                                         "amane-prerequisites", "visual-ocr", "reload", "restart", "persistence",
                                                         "uid-gid-migration", "published-image-upgrade",
                                                         "group-add", "readonly-data",
                                                         "invalid-identity"]}))
    finally:
        for container in reversed(extra_containers):
            docker("rm", "--force", container, check=False)
        docker("rm", "--force", name, check=False)
        docker("volume", "rm", volume, check=False)


if __name__ == "__main__":
    main()
