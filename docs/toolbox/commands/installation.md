# 安装与环境检查

核验日期：2026-07-29

以下命令来自 OpenAI 当前官方 CLI、Windows 与认证文档。包名、入口和参数会变化，执行前回到官方页面复核。安装、升级、登录和卸载都会改变设备或账号；受管设备先遵守组织策略。

## 安装渠道：选择一种

### macOS / Linux 官方独立安装器

```sh
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

用途：安装或更新独立 CLI。预期：从 `chatgpt.com` 获取官方脚本并安装。风险：管道会直接执行远程内容；先核对域名，必要时先下载并审阅，不对未知域名照抄。网络或证书失败时停止，不换搜索广告中的镜像。

### Windows 官方独立安装器

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"
```

用途：在 Windows 安装或更新 CLI。风险与上条相同；`ByPass` 只作用于该进程也不等于没有风险。企业设备先咨询管理员，不把修改系统执行策略作为默认排错动作。

### npm

```sh
npm install -g @openai/codex
```

用途：已有受信 Node.js/npm 环境时全局安装或更新。预期：`codex --version` 可用。常见错误：全局目录无权限、旧 Node.js 或多个 `PATH`。不要再叠加 Homebrew 安装。

### Homebrew

```sh
brew install --cask codex
brew upgrade --cask codex
```

用途：在 macOS 使用 Homebrew 安装与更新。预期：Homebrew 管理同一份 Codex。错误时先看 `brew --prefix` 与 `which codex`，不要同时维护 npm 版。

### Windows 桌面应用

```powershell
winget install --id 9PLM9XGG6VKS -s msstore
```

用途：从 Microsoft Store 来源安装 ChatGPT Windows 应用。预期：开始菜单出现应用。失败时检查 Microsoft Store、组织策略和 winget 状态，不从未知站点下载同名安装包。

## 只读验收

```sh
codex --version
codex login status
codex doctor --summary --ascii --no-color
```

三条命令依次回答“运行的是哪一版”“是否已认证”“环境具体哪项异常”。它们不会代替业务任务验收。`login status` 不应输出密钥；Doctor 某一项失败也不等于所有能力不可用。

## API Key 登录

```sh
printenv OPENAI_API_KEY | codex login --with-api-key
```

用途：把当前环境变量中的 API Key 交给 CLI，采用 API 按量计费。不要把真实 Key 写进书稿、聊天、命令历史或 Git。更稳妥的设备应使用系统凭据存储；`~/.codex/auth.json` 若存在，按密码保护。

## 更新与卸载原则

- 独立脚本、npm 与 Homebrew 各自使用原渠道更新，不混装。
- 桌面应用内置 CLI 跟随桌面应用版本；不要凭看到 `codex update` 字样就用另一渠道覆盖它。
- 卸载前先确认安装来源，再使用该来源的卸载方式；不要手工递归删除宽泛目录。
- 公开稳定版、预发布版和桌面内置 alpha 必须分别记录。版本号不同先查可执行文件路径，不先重装。
