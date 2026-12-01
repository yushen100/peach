# BoardUI 注册表取证记录

本文件汇总 Peach 读取过的 BoardUI 公开注册表条目：取得日期、注册表 JSON 的 SHA-256、站点样式资源版本，以及取不到的条目。它是人工取证笔记，不登记进 `docs/reference-sources.json`：这里是多次读取的汇总，没有可重抓的单一上游原文。逐字复制进仓库的条目以 `frontend/src/react/boardui/ORIGIN.md` 与 `UPSTREAM.sha256` 为准；Peach 怎么用这些条目见 [BoardUI 对照](../dev/BOARD_UI.md)。原始 JSON 不在仓库中。

## 注册表哈希

条目地址均为 `https://www.boardui.com/r/<条目>.json`。同一条目在不同日期的哈希不同，说明上游改过。

| 取得日期 | 条目 | SHA-256 | 备注 |
| --- | --- | --- | --- |
| 2026-09-08 | `input` | `ac1e66c9ed15f9db2750dd528bc894c856ac84e79f72ff4acb96f14b1ab9c249` | 已复制 |
| 2026-09-08 | `switch` | `3412c1910b2fa7f5d17404bf50bd2503e9ca097cf9d741366379cf18e09ebeb6` | 已复制 |
| 2026-09-08 | `segmented-control` | `62300be25310fef31962ddc237818739a2efd0d0143dd0832f3d1a2166c28e38` | 只读；现行副本 2026-11-28 复制，哈希见 ORIGIN |
| 2026-09-08 | `button` | `89cc2c176d1d94d481bbfc6e34f233ccf109c10d319533cc7c1e98923b6e7d69` | 已复制 |
| 2026-09-08 | `sidebar` | `b3fb5a01f2b334062a0645b71a6c55eec6874da90842270259ff0b1cdc67e42b` | 只读 |
| 2026-09-08 | `auth-card` | `cf4159a700769519867f150acbfafd6f3345b9990fd5b6b76c7609407f413cf2` | 只读；之后的版本由 `reference-sources.json` 的 `boardui-auth-card` 锁定 |
| 2026-09-08 | `settings-modal` | `eb01742ca56daa473f042244176cd697fc20010ab18f680e3a3a8012d69f6c5b` | 已复制 `settings-rows.tsx` |
| 2026-09-08 | `typography` | `5b7eca25350829755eb15cb474ab009fd1f8b929e62d54182f648b4f2e97bf8e` | 已复制 |
| 2026-09-08 | `stat-cards` | `3a140eeb9ab4ebc327e0e585f6cd6e4331be3e68694e72ec6aab80fd5adf705c` | 只读 |
| 2026-09-08 | `tabs`（含 `tabs.tsx`、`pill-tab.tsx`） | `feab9789b17008436597b51e52b90de5cff6180924f2a7c8bef14a2136d3a240` | 只读，13612 字节 |
| 2026-09-08 | `avatar` | `614f2a384e2d44c0a15df8e3fc42c1648ccd7101f1c8be98911087641ab28aec` | 2026-10-14 复制，哈希未变 |
| 2026-09-08 | `chip` | `d2b0dd38146325acada58fbc241d13fcd633bb5407ce1ef457e752023fe282de` | 已复制 |
| 2026-09-08 | `dropdown` | `e91198d2f1eb131570a0aab53685a4c2c724365d17aecbc5d2113e561152b0b6` | 菜单动效证据，见 [浮层取证](boardui-overlays-measured.md) |
| 2026-09-08 | `notification` | `92d9e93d7c89f5cdfd79b5f05c14f3663f5aa9fd7bb6bf68729aa0b6e6bb714e` | 只读 |
| 2026-09-08 | `table` | `fc12a8f2f4012d9e983e0b9bbb10f9fe3288d74046566d2623d60e7056c50d88` | 已复制；2026-09-13、2026-09-16 重取未变 |
| 2026-09-08 | `data-table` | `613299eca0f448460a546f7959feab8dab19fbfd6e18670f7216ff304a1e3574` | 只读不复制 |
| 2026-09-08 | `checkbox`、`checkbox-card`、`date-picker` | 未记录 | 通过严格证书校验取得 |
| 2026-09-11 | `link-button` | `05eb37b3cf1334c153e0702de05fe4989e4359c9c74d5ba55cc552a58e4629bd` | 已复制 |
| 2026-09-12 | `badge` | `264755bb…9aec6` | 原记录只有缩写 |
| 2026-09-13 | `pagination` | `cbbb09ecb86b3f93d4c923f02d272a7086db624ab69eaf5768f036b7458435f8` | 只读；2026-09-16 重取未变 |
| 2026-09-16 | `data-table` | `7bb73a6cd099b9b16390e5fe00f8ba2d55b5ef96c1e8f90a056168cd2e3235e6` | 上游改过，24531 字节；未复制，不影响已复制文件 |
| 2026-10-14 | `avatar` | `614f2a384e2d44c0a15df8e3fc42c1648ccd7101f1c8be98911087641ab28aec` | 已复制 |
| 2026-10-14 | `settings-modal` | `620866f68751335b9cbd7f5812850ed8f5e3ede04f88c3acb3e8a5fb36e9ecfe` | 与 2026-10-21 [设置与页签取证](boardui-settings-tabs.md) 一致 |
| 2026-10-14 | `tabs` | `7b89651220b86041aa0db74cf6be6b9b77de24045344bd7fc9627e62f1d98857` | 同上 |
| 2026-10-14 | `carousel` | `5a8506c353b8ace96bf51171168cf1617ca775c45e22362de07dba990e79a1a9` | 只读；收藏窗口不替换媒体轮播 |
| 2026-10-14 | `tree-view` | `72b06e3187ae7738bd1eabd46bc15ebe1d2d49be768e44306b266d91206eeb9c` | 2026-10-17 复制 |

2026-09-09 读取的 `pagination`、`stat-cards`、`avatar` 只读了正文，当次哈希未取得。2026-09 另读取过 `slider`、`notification`、`tooltip`、`carousel`、`checkbox`、`chip`、`dropdown`、`link-button`、`button-group`，除上表已列的以外哈希未记录。主题切换参考过 `theme-toggle.json`，哈希未记录。2026-10-14 读取时同时安装了官方技能 `2026.10.8`。

## 站点样式资源

| 取得日期 | 页面 | 资源版本 |
| --- | --- | --- |
| 2026-09-08 | `/components/data-table` | 样式表 `_next/static/chunks/0n0ugaibgw__p.css`，SHA-256 `a856db5e9e1a58b2e32b7bfa6d7f1cab69dd09e4bd7ac22fc455dd10b525cf27`，含 `.bui-table`、`check-draw`、`--shadow-checkbox-selected`、`--shadow-xs` 与 token 定义 |
| 2026-09-09 | 组件目录与 Dashboard 模板 | 部署 `dpl_3cjHNDgN6SsY8bTxSfXGACCCc8Zp`，样式 `0pj0_xn8e6w4j.css`、`0i-yg_o67~u3a.css`、`0z54_bq~~57b~.css` |
| 2026-09-13 | `/components/table` | 部署 `dpl_QqDLotDUMyvoaXmnBoPEK5tSk8mc` |

## 未取得

| 日期 | 条目或数据 | 情况 |
| --- | --- | --- |
| 2026-09-08 | `avatar-group`、`bar-list-card`、`radar-chart-card` | 注册表返回 404 |
| 2026-09-08 | `shadow-dropdown`、`--color-border-button-default` 的具体值 | 未取得，Peach 沿用 Board 层已有写法 |
| 2026-09-08 | `notification-success-*` token 的值 | 未取得，Peach 成功态用主色 |
| 2026-09-08 | Announcement 的对应源码 | 注册表里没有 |
| 2026-09-12 | `card`、`page-header`、`profile-card` | 注册表返回 404 |
| 2026-09 起 | Radial Chart Card、Bar List Card、Heatmap、Sankey 等 Pro 源码 | 收费，不取用；Peach 图表依据公开文档自行实现 |
| 2026-10-17 | Tree View 官方实时示例 | 打开超时，交互视觉实测未取得；源码已取得 |

## Charts 公开行为

2026-09 核对过 Stat Cards、Bar List、Radar、Radial、Contributions、Heatmap 与 Sankey 的公开页面行为。Pro 源码未取得，Peach 的统计与口味图表是依据公开文档的自有实现，不是安装 Pro 组件；图表实现与依赖见 `frontend/src/react/boardui/ORIGIN.md` 的「没有逐字复制的部分」。
