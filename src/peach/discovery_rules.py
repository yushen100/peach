"""全量扫描、推送与下载登记共用的系统元数据判据。"""
from pathlib import PureWindowsPath
import re

FILE_BROWSER_TRASH = '.peach-file-trash'


# 厂商保留名称按完整目录段或文件名匹配，不排除任意 `@` 或点开头的名字；用户可见的范围见
# docs/zh-CN/deploy/OPERATIONS.md「扫描一个目录」。
# 不收 QNAP 任意位置的 `*_qtmp_*`，也不整批排除 `@app*`：前者没有足够窄的形状，会藏掉同名的
# 正常媒体；飞牛的 `@appshare` 里放的就是应用共享的正常媒体。
_DIRECTORIES = frozenset({
    '@eadir', '@tmp', '@sharebin', '#recycle', '#snapshot', '@snapshot',
    '@recycle', '@recently-snapshot', '.@__thumb', '.@__qini', '.@upload_cache', '.streams',
    '.zfs', '.snapshot', '.snapshots', '~snapshot', '.recycle', '.trash', '.@#local',
    '.appledouble', '.appledesktop', '.appledb', 'network trash folder',
    '.spotlight-v100', '.trashes', '.temporaryitems', '.fseventsd', '__macosx',
    '$recycle.bin', 'system volume information', FILE_BROWSER_TRASH,
})
_FILES = frozenset({
    'desktop.ini', 'thumbs.db', '.ds_store', '.localized', 'icon\r', '.volumeicon.icns',
})


def system_directory(name: str) -> bool:
    lowered = name.casefold()
    # 外接盘根目录的 `.DocumentRevisions-V100` 及损坏后改名的 `-bad-<数字>` 是系统版本库，
    # 列目录报 Operation not permitted。
    return (lowered in _DIRECTORIES or lowered.startswith('.wfm_upload')
            or re.fullmatch(r'\.trash-[0-9]+|\.documentrevisions-v100(-bad-[0-9]+)?', lowered) is not None)


def system_file(name: str) -> bool:
    lowered = name.casefold()
    return (lowered in _FILES or lowered.startswith(('._', '.synoppsdb', '.wfm_upload'))
            or lowered.endswith('@synoeastream'))


def system_path(path: str) -> bool:
    parts = PureWindowsPath(path).parts
    return any(system_directory(part) for part in parts) or (
        bool(parts) and system_file(parts[-1]))


def file_browser_trash_path(path: str | None) -> bool:
    return bool(path) and any(part.casefold() == FILE_BROWSER_TRASH for part in PureWindowsPath(path).parts)
