# ADR-0184：在 NAS 上使用专用的 ChatGPT 授权

[English](../../adr/0184-self-hosted-chatgpt-authorization.md) · **简体中文**

- 状态：已采纳
- 日期：2026-12-01
- 修订：[ADR-0180](0180-ai-library-tasks-and-official-connections.md)（ChatGPT 订阅支持迁入自托管 NAS，以及直连私网设备的受控共享）

## 背景

[ADR-0180](0180-ai-library-tasks-and-official-connections.md) 的回环回调适用于运行 Peach 的桌面电脑。访问 NAS 的浏览器和容器位于不同主机，浏览器无法连接容器的回环地址。

## 决策

桌面 Peach 通过 SSH 连接用户指定的容器。容器提供持久的主机标识和本次授权的随机数，桌面浏览器为该主机标识完成授权。桌面 Peach 将本轮授权通过同一个 SSH 连接的标准输入交给容器。容器校验签名、受众、有效期、随机数与使用权限，向签发方刷新成功后保存连接。刷新由 NAS 负责。已有连接需要由管理员显式断开才能重新迁入。[OpenAI 自托管授权说明](https://developers.openai.com/siwc/token-sharing-open-source/self-hosted-vms)

## 后果

Windows、macOS 和 Docker 的订阅都可供直连私网的设备使用。密码模式沿用已登记的浏览器登录，免登录模式由管理员选择是否共享当前订阅额度。API 口令换取的设备会话、其他 API Key 和公网转发入口保留各自的访问范围。

桌面 Peach 的 NAS 管理表单复用本机 OpenSSH 的密钥和已确认的主机指纹，只调用目标容器的订阅操作。桌面表单可以连接、查看状态、开关共享和断开。容器 CLI 保留共享与断开操作。通过 HTTPS 直连或回环入口的 NAS 浏览器还可以申请管理已有订阅。NAS 把随机凭证放在 HttpOnly、SameSite=Strict 的 cookie 中，并为摘要和十分钟有效期签名。管理员在桌面通过 SSH 批准同一台 NAS 签发的配对码，NAS 仅保存已批准的浏览器摘要及到期时间。管理权限持续一天，新批准的浏览器替换旧浏览器。授权不授予通用配置、API 密钥或远程命令执行权限。
