---
kind: howto
---

# 演示数据集

[English](../../dev/DEMO_DATASET.md) · **简体中文**

这份文档写给需要一套不含真实馆藏的媒体库来做本地测试、性能基准或截图的贡献者和维护者：怎么用 `scripts/demo_dataset.py` 生成，生成出什么，怎么让 Peach 读到，以及人像清单怎么维护。公开 README 与官网用的截图从哪里来、能出现什么，见 [README 维护](../maintain/README_MAINTENANCE.md#公开素材边界)。

生成器只写目标目录，不碰任何数据库。作品、厂牌、系列与标签一律虚构，不与 `catalog_rules` 的成人词表相交：真实艺名配虚构作品，演示素材因此不会断言「某人演过某片」这种它没有资格断言的事。

## 生成

```powershell
& .\.venv\Scripts\python.exe -X utf8 scripts\demo_dataset.py --output <目录> --count 24
```

macOS 与 Linux 用 `.venv/bin/python scripts/demo_dataset.py`，参数相同。

| 参数 | 默认 | 含义 |
| --- | --- | --- |
| `--output` | 必填 | 生成到这个目录，不存在则创建 |
| `--count` | `24` | 作品数量，至少为 1 |
| `--seed` | `7` | 随机种子；同一种子生成同一套内容 |
| `--art` | `portrait` | 封面来源，见下表 |
| `--video` | `ffmpeg` | `ffmpeg` 编码真实短片；`stub` 只写占位字节，给规模测试用，不需要 FFmpeg |
| `--duration` | `8` | 每条短片的秒数（`ffmpeg` 模式） |
| `--ffmpeg` | 自动查找 | 显式指定 ffmpeg 可执行文件 |

| `--art` | 封面与人物 | 联网 | 用途 |
| --- | --- | --- | --- |
| `portrait` | 人像取自 Gfriends 图库里人工逐张看过的[人像清单](#人像清单)，封面与图集由人像排版而成，出演者用清单里的规范艺名 | 首次运行取图，之后用缓存 | 界面看起来像真实馆藏 |
| `synthetic` | Pillow 画的几何海报，出演者也是虚构名 | 不联网 | 规模基准与测试 |

两种模式的短片都是 FFmpeg lavfi 生成的渐变、测试图与分形，只为让扫描、探测和播放器有东西可读，不拿去当演示视频。

## 生成出什么

三种形状，对应三条产品路径：

| 形状 | 布局 | 走哪条路径 |
| --- | --- | --- |
| 番号型 | `<番号>/<番号>.mp4` 配同名 NFO 与 `-poster.jpg`，部分带 `P/` 图集 | 本地资料入库；NFO 给全了资料，处理时不向外部来源发请求 |
| 创作者型 | `<创作者>/<标题>.mp4` 配同名 PNG 与无番号 NFO | 海报落到 `posters/<id>_4.jpg` |
| 裸文件 | 只有视频，没有番号也没有 NFO | 只登记、不报问题；演示「未识别到番号」与九宫格回退 |

输出目录里另有清单 `demo-manifest.json`（种子、数量、模式与每个条目）；`portrait` 模式取回的人像缓存在 `.portrait-cache/`，重跑不重新联网。

## 让 Peach 读到

生成器结束时会把下面几步连同当前平台的设置行一起打印出来：

1. 建一个演示用的 Peach 数据目录：`peach init --data-root <目录> --no-input`。
2. 在该数据目录的设置文件 `[media.locations]` 里把生成目录声明为 `local`；非 Windows 系统另在 `[media.mounts]` 写实际目录，写法见 [路径映射](../deploy/CONFIGURATION.md#路径映射)。
3. `peach scan local`，再 `peach process`。本地 NFO 产生的[候选](GLOSSARY.md)在复核页全选通过，或用 `scripts/apply_metadata_tags.py <候选 CSV> --db <数据库> --source local_nfo --field <字段> --apply --backup <备份>` 按字段写入。
4. 要卡片有九宫格，再跑 `scripts/probe.py` 与 `scripts/sheets.py`；然后 `peach serve`。

新库的[实体](GLOSSARY.md)只来自复核写入。扫描不派生创作者，也不把图片挂到实体上，所以演示库的创作者页与实体图集是空的；这是产品现状，不是数据集缺项。

## 人像清单

清单是 `scripts/demo-portraits.json`：每位写明图库键、文件名、尺寸和该有的 SHA-256。图片字节不进仓库（[ADR-0026](../adr/0026-legal-entity-marks-ship-with-repo.md)），生成器运行时取一次；字节与清单的哈希对不上是硬错误，不降级放行。清单为空时生成器拒绝运行，提示改用 `--art synthetic`。

**清单只能人工逐张看过后更新，不许按图库顺序自动取。** 图库把目录前缀当来源优先级排序，排第一的答的是「先试哪一张」，不是「哪一张能放进公开文档」：排在前面的大图多是片商宣传素材，内衣、泳装乃至露点都有，看着像写真机构的档位同样混着半裸。公开图片不得露点。

换图或加人时：

1. 取回候选，拼成联系表一次看完，剔掉出界的。
2. 按名字对应的**文件名**（不是索引里的键名，那可能是别名或简称）与字节哈希写进清单。
3. 按内容哈希去重：一个人在图库里常有好几个键指向同一个文件。

## 守着的测试

`tests/test_demo_dataset.py` 检查：作品词表与成人词表不相交；同一种子生成结果确定，三种形状布局正确；NFO 与海报符合本地资料的配套文件规则；扫描与处理跑完没有发出外部请求；结束提示写出设置行与清单路径，并跟本机语言；人像清单条目完整、不重复、尺寸够用；字节与哈希不符时拒绝；每部作品卡片上的名字就是封面上那位；封面按规定尺寸写出。
