# M02-1 macOS 环境检查报告

执行日期：2026-07-29

## 环境

| 项目 | 结果 |
|---|---|
| 系统 | macOS 15.6（24G84） |
| 架构 | arm64 / Apple Silicon |
| 应用位置 | `/Applications/ChatGPT.app` |
| 应用版本 | 26.721.41059（build 5848） |
| Bundle ID | `com.openai.codex` |
| Finder 显示大小 | 1.41 GB |
| CLI | `codex-cli 0.146.0-alpha.3.1` |

## 只读检查结果

- 应用主可执行文件为 arm64。
- 代码签名主体为 OpenAI OpCo, LLC，Team Identifier 为 `2DC432GLL2`。
- Gatekeeper 检查结果为 accepted，来源为 Notarized Developer ID。
- `codex login status` 返回已使用 ChatGPT 登录；报告不记录账号标识。
- `codex doctor --summary --ascii --no-color`：16 项正常、1 项空闲、1 项说明、0 项警告、1 项失败。
- 唯一失败项是测试终端的 `TERM=dumb`，含义是颜色和光标能力关闭，不代表安装、认证或网络整体失败。
- 安装一致性、认证、状态数据库、Git、ripgrep、网络和 WebSocket 检查均通过。

## 安全边界

本次没有运行安装、更新、卸载、登录、退出、权限提升或配置修改命令；没有打开、复制或提交 `~/.codex/auth.json`。桌面 UI 仅用 Finder 只读核对应用名称、路径、大小和类型。

## 验收结论

这台设备可以作为第 2 章 macOS 已复现基线。内置 CLI 是 alpha 构建，不能据此宣称公开稳定版或其他安装渠道也具有完全相同的命令和行为。
