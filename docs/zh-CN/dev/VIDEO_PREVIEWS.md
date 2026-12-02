---
kind: reference
---

# 已有时间轴预览

[English](../../dev/VIDEO_PREVIEWS.md) · **简体中文**

这份文档写给改播放器进度条预览、或想知道 Peach 认哪些现成预览文件的贡献者：支持的格式、文件怎么与视频配对、Jellyfin 的时间信息怎么处理。接口字段见 [API 说明](API.md)；格式取证和依赖选择见[预览格式取证](../../reference-snapshots/video-preview-formats.md)。

## 读取顺序

播放器进度条优先读取与视频准确配对的已有预览，其次用 Peach 自己的时间轴缓存，再退回九宫格（见[术语表](GLOSSARY.md)）。

- 读取已有预览只访问索引和图片，不启动 FFmpeg。时间轴采集遇到可用的已有预览时计为跳过，不重复抽帧。
- 详情、小窗和沉浸模式的进度条共用同一块预览（`frontend/src/player/seek-preview.ts`）：鼠标悬停时显示，触屏按住拖动时显示、抬手收起。
- 九宫格只从已有快照裁格；快照也取不到时只显示时间。
- Peach 自有缓存在指针第一次碰到进度条时按页预取一次，不超过 12 张；外部来源按需读取。
- 已有预览没覆盖目标时刻或图片没取到时，先读 Peach 自有缓存，再退回九宫格。

## 格式与配对

以 `movie.mp4` 为例，配对保留完整文件主名，包括版本和分卷后缀，不按番号合并不同视频。

| 格式 | 视频旁的入口 | 读取范围 |
| --- | --- | --- |
| WebVTT 图片索引 | `movie.vtt`、`movie.mp4.vtt`、`movie.thumbnails.vtt`、`movie-thumbs.vtt`、`movie.storyboard.vtt` | cue 时间范围与独立图片，或带 `#xywh=x,y,w,h` 的 JPEG、PNG、WebP 拼图；支持不等间隔和时间空隙 |
| HLS 图片播放列表 | 同一组主名的 `.m3u8` 文件 | VOD 的 `EXT-X-IMAGES-ONLY`、`EXT-X-TILES` 与独立图片分段；主列表通过 `EXT-X-IMAGE-STREAM-INF` 指向图片列表 |
| DASH 图片轨 | 同一组主名的 `.mpd` 文件 | 静态 MPD 的图片 AdaptationSet、`thumbnail_tile`、`SegmentTemplate`、`SegmentTimeline`、时间尺度、起始编号、时间偏移与多 Period；模板支持 `$Number$`、`$Time$`、`$RepresentationID$`、`$Bandwidth$` 与数字补零 |
| BIF v0 | `movie.bif`、`movie-320-10.bif`、`movie-sd.bif`、`movie-hd.bif`、`movie-fhd.bif` | 读取文件内的真实时间戳、时间乘数和 JPEG 偏移；Emby、Roku 及从 Plex 导出的 BIF 共用此读取器 |
| Jellyfin Trickplay | `movie.trickplay/320 - 10x10/0.jpg`、`1.jpg`… | 从目录读取网格，数字序号须从 0 连续；末张维持完整网格，按有效帧数限制选择范围 |

同一视频有多个可用格式时按表格顺序选择，缺失或损坏的跳过。

不读取的情形：

- 索引引用的图片和子播放列表必须在视频所在目录或其子目录里；绝对路径、远端 URL 和越出目录的引用不读。
- 加密或按字节范围寻址的 HLS、直播清单不读。
- DASH 的 SegmentList、SegmentBase 和动态清单不读。
- Plex 内部的 `index-sd.bif` 要先导出并按视频主名配对。Peach 不自动扫描 Plex 的内部元数据目录，也不凭同目录只有一个视频就猜 BIF 归属。
- Kodi 的 `.tbn` 是单张图片，不带时间索引，不作为时间轴预览。

## Jellyfin 的时间信息

`320 - 10x10` 只表达单帧宽度和网格，记录不了采样间隔和末张的有效帧数。Jellyfin 数据库与 API 的 TrickplayInfo 才有 `Interval`、`ThumbnailCount` 等字段。

- 从 Jellyfin 导出的 TrickplayInfo 可以保存为分辨率目录里的 `trickplay.json`，供 Peach 精确读取。这是 Peach 接受的导出文件，不是 Jellyfin 原生生成的。字段为 `Width`、`TileWidth`、`TileHeight`、`Interval`（毫秒）与 `ThumbnailCount`，必须与目录尺寸和拼图数量一致。
- 只有 JPG 时，Peach 在时长、拼图数量与默认 10 秒间隔对得上的条件下提供估算预览，并标为估算。自定义间隔无法从目录名可靠还原；数量对不上时不套用默认值。
- 黑色画面可能是真实内容，不用黑色比例猜有效帧数。

## 缓存

索引与裁切结果用应用内有界的短时缓存，不写 ledger；不在磁盘上展开整份 BIF 或复制拼图，原索引与图片保持只读。裁切出的图片支持 HEAD、ETag 与私有缓存复验。
