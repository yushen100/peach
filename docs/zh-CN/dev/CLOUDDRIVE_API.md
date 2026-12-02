# CloudDrive 官方 API 接入

[English](../../dev/CLOUDDRIVE_API.md) · **简体中文**

本文写给修改 Peach 里 CloudDrive2 接入代码的贡献者：依据哪份协议、接了哪些接口、改动时必须遵守的约束。使用者怎样填地址、令牌和目录见 [CloudDrive 配置与调优](../guide/CLOUDDRIVE.md)。

## 协议依据

协议依据为 [官方 gRPC 指南](https://www.clouddrive2.com/api/CloudDrive2_gRPC_API_Guide.html) 与 [官方 proto](https://www.clouddrive2.com/api/clouddrive.proto)。Peach 只照抄用到的子集，放在 [`src/peach/downloads_clouddrive.proto`](../../../src/peach/downloads_clouddrive.proto)：字段号、类型与名字逐个照官方文件写，对应的官方版本和重新生成 `downloads_clouddrive_pb2.py` 的命令写在该文件头部注释里。

## 已接入范围

| 用途 | 接口 |
| --- | --- |
| 发现本机服务 | `GetSystemInfo`（不需要令牌，用于探测本机 19798、29798 端口） |
| 核对令牌权限 | `GetApiTokenInfo` |
| 云下载 | `FindFileByPath`、`CreateFolder`、`AddOfflineFiles`、`ListOfflineFilesByPath`、`RemoveOfflineFiles`、`GetOfflineQuotaInfo` |
| 网盘整理与改名 | `RenameFile`（同目录改名）、`MoveFile`（跨目录移动）、`GetSubFiles`（核对目录成员）、`CreateFolder`；实现与已知问题见 `src/peach/organize_clouddrive.py` 模块说明 |
| 网盘账号代理设置 | `GetAllCloudApis`、`GetCloudAPIConfig`、`SetCloudAPIConfig`、`GetMountPoints` |
| 读取本机缓存目录 | `GetSystemSettings.fileBufferDiskCacheLocation`（需要 `allow_get_system_settings`） |

- 账号匹配复用自动发现新文件的云端路径前缀及 CloudDrive 挂载点，只显示已添加媒体库对应的账号。
- 读取缓存目录只读，不改 CloudDrive 设置，也不清理缓存。远程服务返回的路径不推断成本机路径，保留手动映射。
- 凭据保存在本机凭据存储（`CredentialStore`），不进设置文件。

## 约束

- **读改写要整份回传。** 官方协议里有 Peach 没声明的字段；生成的 protobuf 消息会保留未知字段，修改代理配置后整份回传，不能丢字段。
- **没有条件写入。** 官方接口没有条件写入参数，读后比较只能发现已经发生的变更，消除不了与其他客户端并发修改的窗口。
- **按方法检查版本与权限。** 每接一个接口，都检查 CloudDrive2 版本和令牌权限；旧版本拒绝某个可选接口时，保留现有挂载流程，不报整体失败。
- **全局动作不能附带执行。** 缓存清理、全局传输取消、强制关闭文件读取器和修改挂载会影响整个 CloudDrive2，不能作为普通刷新或任务取消的附带动作。
- **测试不碰真实账号。** 代理设置的读写用进程内 gRPC 服务验证序列化、鉴权元数据、字段保留、密码不回显、修订冲突、账号归属和本机 HTTP 路由；真实写入只由用户保存设置触发。对应测试见 `tests/test_clouddrive_proxy.py`、`tests/test_downloads_clouddrive.py`、`tests/test_downloads_clouddrive_organize.py`。
