# M02：安装与环境检查

更新时间：2026-07-29

本目录包含第 2 章的两个轻量案例。

## M02-1：macOS 本机只读检查

- 环境：macOS 15.6、Apple Silicon。
- 输入：`/Applications/ChatGPT.app`、应用内置 Codex CLI。
- 动作：检查应用版本、架构、签名、Gatekeeper 结果、CLI 版本、登录状态和 Doctor。
- 边界：不安装、不更新、不退出登录、不读取或复制认证文件。
- 结果：已复现，见 `evidence/macos-run-report.md`。

## M02-2：Windows 新手安装验收

- 环境：依据 2026-07-29 官方 Windows 文档设计，未取得 Windows 实机。
- 输入：官方直接下载、Microsoft Store/winget 与 CLI 安装入口。
- 动作：形成安装前检查、二选一安装、登录和只读验收步骤。
- 边界：不建议绕过企业策略，不把 PowerShell 执行策略改动当作默认修复。
- 结果：材料已备，见 `windows-acceptance-checklist.md`；必须在真实 Windows 设备补跑后才能改为“已复现”。

案例只使用公开产品信息和本机软件元数据，不记录账号名、设备名、私人路径或密钥。
