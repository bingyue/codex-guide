# Codex CLI 速查表

核验日期：2026-07-28

实测环境：macOS arm64，桌面内置 `codex-cli 0.146.0-alpha.3.1`

公开版本基线：同日官方 Releases 的稳定版为 `0.145.0`

> 先运行本机 `codex --help`。表中“已实测”只证明本机环境可用，不承诺其他版本的参数位置和子命令完全相同。

## 第 8 章核心命令

| # | 系统 | 命令/配置示例 | 作用与关键参数 | 预期结果 | 常见错误 | 风险 | 官方来源 | 状态 |
|---:|---|---|---|---|---|---|---|---|
| 1 | macOS/Windows/Linux | `codex --version` | 显示 CLI 版本 | 一行版本号 | `command not found` | 低；不写文件 | 命令参考、本机帮助 | 已实测 |
| 2 | macOS/Windows/Linux | `codex --help` | 显示总 Usage、子命令和全局选项 | 帮助文字 | 用旧教程代替当前帮助 | 低 | 命令参考、本机帮助 | 已实测 |
| 3 | macOS/Windows/Linux | `codex exec --help` | 查看非交互模式选项 | `--json`、`-o` 等说明 | 把全局参数误放在 `exec` 后 | 低 | Non-interactive mode、本机帮助 | 已实测 |
| 4 | macOS/Windows/Linux | `codex -C "<项目目录>"` | `-C/--cd` 指定工作目录 | 在目标目录启动交互界面 | 路径有空格却未加引号 | 中；先核对范围 | 命令参考、本机帮助 | 帮助已实测 |
| 5 | macOS/Windows/Linux | `codex -m "<模型>" -C "<项目目录>"` | `-m/--model` 指定可用模型 | 使用指定模型启动 | 模型名或套餐不可用 | 中；成本和可用性波动 | 命令参考、本机帮助 | 帮助已实测 |
| 6 | macOS/Windows/Linux | `codex --profile "<配置名>"` | 叠加命名配置 | 按该配置启动 | 配置不存在或覆盖关系不清 | 中；可能改变权限/模型 | 本机帮助 | 帮助已实测 |
| 7 | macOS/Windows/Linux | `codex -c 'key="value"'` | 临时覆盖一个配置值 | 当前进程使用新值 | Shell 引号或 TOML 解析错误 | 中；勿放真实密钥 | 命令参考、本机帮助 | 帮助已实测 |
| 8 | macOS/Windows/Linux | `codex --sandbox read-only --ask-for-approval never exec "<任务>"` | 全局沙箱与审批；本机 alpha 要放在 `exec` 前 | 超出只读范围的动作失败，不申请升级 | 参数位置错误 | 低至中；仍需控制输出 | 安全文档、Non-interactive mode、本机帮助 | 已实测 |
| 9 | macOS/Windows/Linux | `codex --sandbox workspace-write exec "<任务>"` | 允许工作区写入 | 可在工作区生成或修改文件 | 未先备份或看 Diff | 中高；会改文件 | 命令参考、本机帮助 | 帮助已实测，未执行 |
| 10 | macOS/Windows/Linux | `codex --add-dir "<额外目录>" -C "<项目目录>"` | 扩大额外可写范围 | 主工作区外目录可写 | 把父目录或私人目录加进去 | 高；扩大边界 | 命令参考、本机帮助 | 帮助已实测，未执行 |
| 11 | macOS/Windows/Linux | `codex --search "<公开资料任务>"` | 启用实时网页搜索 | Agent 可调用原生搜索 | 与 Browser 混淆、资料未核验 | 中；会联网 | 命令参考、本机帮助 | 帮助已实测，未执行 |
| 12 | macOS/Windows/Linux | `codex exec "<一次性任务>"` | 非交互执行 | 进度与最终消息输出到终端 | 在非 Git 目录被拒绝 | 中；默认权限仍看配置 | Non-interactive mode | 已实测 |
| 13 | macOS/Windows/Linux | `codex exec --ephemeral "<任务>"` | 不持久保存本次会话 | 正常执行但不留可恢复会话 | 误以为完全不产生临时数据 | 低至中 | Non-interactive mode、本机帮助 | 已实测 |
| 14 | macOS/Windows/Linux | `codex exec --json "<任务>"` | 输出 JSONL 事件 | 每行一个 JSON 对象 | 当成单个 JSON 解析 | 中；日志可能含路径/内容 | Non-interactive mode | 已实测 |
| 15 | macOS/Windows/Linux | `codex exec -o "<新输出文件>" "<任务>"` | 保存最后一条 Agent 消息 | 创建指定文件且 stdout 仍有最终消息 | 覆盖已有重要文件 | 中；明确写文件 | Non-interactive mode、本机帮助 | 已实测到临时目录 |
| 16 | macOS/Windows/Linux | `codex exec --output-schema "<schema.json>" "<任务>"` | 约束最终 JSON 结构 | 最终消息符合 Schema | Schema 合格但事实错误 | 中；仍需人工抽查 | Non-interactive mode | 已实测 |
| 17 | macOS/Windows/Linux | `codex exec resume --last "<继续说明>"` | 继续最近非交互会话 | 沿用上次上下文 | 继续错项目；ephemeral 无法恢复 | 中 | Non-interactive mode、本机帮助 | 帮助已实测 |
| 18 | macOS/Windows/Linux | `codex resume --last` | 恢复最近交互会话 | 进入原会话 | 多项目时选错最近项 | 中 | 命令参考、本机帮助 | 帮助已实测 |
| 19 | macOS/Windows/Linux | `codex fork --last "<新路线>"` | 分叉最近会话 | 复制上下文并开新路线 | 误以为等于 Git 分支 | 中 | 命令参考、本机帮助 | 帮助已实测 |
| 20 | macOS/Windows/Linux | `codex archive "<会话ID或名称>"` | 归档会话 | 从常用列表移开，可恢复 | 目标写错 | 中；改变会话状态 | 命令参考、本机帮助 | 帮助已实测，未执行 |
| 21 | macOS/Windows/Linux | `codex unarchive "<会话ID或名称>"` | 恢复归档会话 | 会话重新可见 | 名称重复或目标不清 | 中 | 命令参考、本机帮助 | 帮助已实测，未执行 |
| 22 | macOS/Windows/Linux | `codex delete "<会话ID或名称>"` | 永久删除会话 | 目标记录被删除 | 把归档需求误写成删除 | 高；不可恢复 | 命令参考、本机帮助 | 仅核帮助，禁止示范执行 |
| 23 | macOS/Windows/Linux | `codex doctor --summary` | 汇总检查安装、配置、认证和运行时 | 分组检查行与总计 | 只看失败总数，不读具体项 | 低；分享前脱敏 | 命令参考、本机帮助 | 已实测 |
| 24 | macOS/Windows/Linux | `codex doctor --json` | 输出脱敏的机器可读诊断 | JSON 报告 | 未复查路径和环境信息就外发 | 中；可能暴露环境结构 | 本机帮助 | 帮助已实测 |
| 25 | macOS/Windows/Linux | `codex app "<项目目录>"` | 用桌面应用打开工作区 | 应用启动并定位目录 | 内置 CLI 与独立安装混淆 | 低至中 | 命令参考、本机帮助 | 帮助已实测 |
| 26 | macOS/Windows/Linux | `codex mcp list` | 列出 MCP 配置 | 服务名、状态等清单 | 原样分享连接地址或路径 | 中；必须脱敏 | MCP 文档、本机帮助 | 已实测 |
| 27 | macOS/Windows/Linux | `codex mcp get "<服务名>"` | 查看一个 MCP 服务 | 单项配置摘要 | 服务名错误 | 中；必须脱敏 | MCP 文档、本机帮助 | 帮助已实测 |
| 28 | macOS/Windows/Linux | `codex plugin list` | 列出市场与插件状态 | 插件名、版本、状态 | 把可见误当已安装 | 中；暴露安装结构 | Plugin 文档、本机帮助 | 已实测 |
| 29 | macOS/Windows/Linux | `codex features list` | 列出功能阶段与有效状态 | stable/experimental 等清单 | 把开发中功能当稳定承诺 | 中 | 命令参考、本机帮助 | 已实测 |
| 30 | macOS/Windows/Linux | `codex update` | 更新 CLI | 安装渠道支持时更新 | 对桌面内置 CLI 盲目执行 | 高；可能改变环境 | 命令参考、本机帮助 | 仅核帮助，待安装渠道确认 |

## 只作风险说明的选项

| 命令/选项 | 为什么危险 | 更安全做法 |
|---|---|---|
| `--sandbox danger-full-access` | 显著扩大文件与系统范围 | 从 `read-only` 开始，只给任务必需范围 |
| `--dangerously-bypass-approvals-and-sandbox` / `--yolo` | 同时绕过审批和沙箱 | 使用明确沙箱与审批，保留人工确认点 |
| `codex delete --force "<UUID>"` | 跳过询问并永久删除会话 | 先归档；需要删除时人工核对 UUID |
| `codex mcp add/remove/login/logout` | 改配置或持续授权 | 在测试项目审查来源、权限和撤销流程 |
| `codex plugin add/remove` | 改变后续会话可用能力 | 第 16 章按可信市场与依赖清单操作 |
| `codex features enable/disable` | 修改配置，可能启用不稳定能力 | 保持默认；仅按官方排错或团队基线调整 |

## 第 1 章操作系统验收命令

| 系统 | 命令 | 作用 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---|---|---|---|---|---|---|
| macOS/Linux | `find . -type f \| wc -l` | 递归统计文件数 | P01 输出 `13` | 当前目录选错 | 只读；可能统计大量无关文件 | 系统命令；2026-07-28 已实测 |
| Windows PowerShell | `(Get-ChildItem -Recurse -File).Count` | 递归统计文件数 | P01 应输出 `13` | 未先看 `Get-Location` | 只读 | PowerShell 语法已审校，待 Windows 实机 |

## 第 19 章研究核验命令

| # | 系统 | 命令/配置示例 | 作用与关键参数 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 31 | macOS/Linux | `rg -l -i '<研究词>' <语料目录>` | 只返回命中文件路径，作为继续核验的线索 | 路径清单 | 把命中数量当市场规模 | 低；输出可能含私人路径 | ripgrep 本机帮助；P14 已实测 |
| 32 | macOS/Windows/Linux | `codex --sandbox read-only --ask-for-approval never exec --ephemeral -o <临时文件> "<只读审计任务>"` | 只读分析输入，把最终消息写到临时文件 | 退出状态 0、输入未变 | 全局参数位置错误；把 Agent 输出当最终事实 | 中；输出仍需脱敏与红队 | 本机帮助、P14 两轮实测 |
| 33 | macOS | `shasum -a 256 input/*.md` | 计算研究输入内容指纹 | 每个文件一行哈希 | 只保存运行后哈希，无法比较 | 低；只读 | macOS 系统命令；P14 三次复算一致 |

## 第 3 章项目与 Diff 验收命令

| # | 系统 | 命令/配置示例 | 作用与关键参数 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 34 | macOS/Windows/Linux | `git status --short -- "<案例目录>"` | 只查看指定案例目录状态 | 两列状态与路径 | 忘记限定目录，混入其他改动 | 低；只读 | Git；M03 已实测 |
| 35 | macOS/Windows/Linux | `git diff --no-index "<基线文件>" "<工作副本>"` | 比较两个文件，不要求先纳入 Git | 逐块 Diff；有差异时退出状态为 `1` | 把 `1` 误判为崩溃 | 低；只读 | Git；M03 已实测 |
| 36 | macOS/Windows/Linux | `git diff --check --no-index "<基线文件>" "<工作副本>"` | 检查差异中的空白格式错误 | 无错误文本；文件不同时仍可能返回 `1` | 只看退出状态，不看诊断文本 | 低；只读 | Git；M03 已实测 |
| 37 | macOS | `shasum -a 256 "<基线文件>" "<工作副本>"` | 计算两个文件的内容指纹 | 两行 SHA-256 | 把不同指纹当作内容正确证明 | 低；只读 | macOS 系统命令；M03 已实测 |

## 第 4 章 Goal 交互入口

以下是输入区内的交互命令或控件，不是 Shell 命令。当前桌面、CLI 和 IDE 的可用项不完全相同，先在当前输入区键入 `/` 查看。

| # | 表面 | 命令/控件 | 作用 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 38 | 桌面 | `/plan` | 切换多步骤规划，先采访和形成可验收 Goal | 先得到计划或问题，不立即修改 | 把通用步骤目录当成可执行计划 | 低 | Desktop Slash commands、Prompting；2026-07-29 文档核验 |
| 39 | 桌面/CLI/IDE | `/goal` | 启动持续目标 | 目标成为首条提示和完成标准 | 误以为会扩大权限或自动批准外部动作 | 中 | Long-running work；2026-07-29 文档核验 |
| 40 | 桌面 | `/status` | 显示聊天 ID、上下文用量和速率限制 | 当前聊天状态摘要 | 把状态或百分比当成交付证据 | 低；分享前脱敏 ID | Desktop Slash commands；2026-07-29 文档核验 |
| 41 | CLI | `/permissions` | 查看或切换当前权限 | 显示权限选择 | 在桌面寻找同名命令；混淆沙箱范围和审批人 | 中高；改变权限前看任务边界 | Permissions；2026-07-29 文档核验，表面实测待补 |

桌面 Goal 的暂停、恢复、编辑和清除由输入区上方进度行按钮完成。当前 Desktop Slash commands 不把 `/goal pause` 等旧写法列为通用命令。

## 第 5 章文件项目验收命令

| # | 系统 | 命令/配置示例 | 作用 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 42 | macOS/Linux | `find input/raw -type f \| wc -l` | 统计输入文件 | P03 为 100 | 目录选错 | 低；只读 | P03 已实测 |
| 43 | 通用 Python | `python3 organize.py --dry-run` | 写预览，不创建工作归档 | 98 可执行、2 冲突 | 把 dry-run 当批准 | 低 | P03 已实测 |
| 44 | macOS/Linux | `test ! -e work` | 确认预览未创建工作目录 | 退出 0 | 只看输出不看状态 | 低 | P03 已实测 |
| 45 | 通用 Python | `python3 organize.py --apply` | 经批准后复制归档 | 98 归档、2 待确认 | 在旧输出上重跑 | 中；脚本拒绝覆盖 | P03 已实测 |
| 46 | macOS/Linux | `wc -l outputs/index.tsv evidence/rename-preview.tsv` | 核对索引和预览行数 | 各 101 行（含表头） | 忘记扣表头 | 低 | P03 已实测 |
| 47 | macOS | `file renamed-as-report.pdf` | 识别内部格式 | UTF-8 text | 把扩展名当格式 | 低；只读 | M05-1 已实测 |

## 第 6 章 AGENTS.md 验收入口

| # | 系统/表面 | 命令/配置示例 | 作用 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 48 | 桌面/CLI/IDE | `/init` | 为当前项目生成起始 `AGENTS.md` | 得到可编辑脚手架 | 不审校就当成真实制度 | 中；会创建或修改文件 | Best practices；2026-07-29 文档核验，未在本项目执行 |
| 49 | CLI | `codex --ask-for-approval never "Summarize current instructions"` | 总结当前目录生效规则 | 列出规则与边界 | 在旧会话验证新规则 | 低；只读任务 | AGENTS.md；2026-07-29 官方核验 |
| 50 | CLI | `codex --cd channels/tutorials --ask-for-approval never "Show active instruction files"` | 从子目录验证更近规则 | 同时看到根与栏目规则 | 当前版本参数位置不同 | 低；只读任务 | AGENTS.md；P04 用等价 `-C ... exec` 实测 |
| 51 | TOML | `project_doc_max_bytes = 32768` | 显式设置项目说明合并上限 | 后续新一轮按配置发现规则 | 误以为越大越好；改全局配置未重启 | 中；改变后续上下文 | AGENTS.md；当前默认值已核验，未修改用户配置 |

## 第 7 章命令行基础

| # | 系统 | 命令/配置示例 | 作用 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 52 | macOS/Linux | `pwd` | 显示当前目录 | 一条路径 | 在写操作后才检查 | 低；只读 | Apple/系统手册；M07-1 已实测 |
| 53 | Windows PowerShell | `Get-Location` | 显示当前 PowerShell 位置 | `Path` 对象 | 与进程目录混同 | 低；只读 | Microsoft Learn；待 Windows 实机 |
| 54 | macOS/Linux | `cd "<项目目录>"` | 进入目标目录 | 下一次 `pwd` 指向目标 | 路径空格未引用 | 中；改变后续命令出发点 | zsh；M07-1 已实测 |
| 55 | Windows PowerShell | `Set-Location "<项目目录>"` | 改变当前 PowerShell 位置 | `Get-Location` 指向目标 | 盘符或 Provider 选错 | 中 | Microsoft Learn；待 Windows 实机 |
| 56 | macOS/Linux | `ls -la input` | 列出输入及隐藏项 | 三个 M07 输入 | 把隐藏项当可删除缓存 | 低；只读 | Apple/系统手册；M07-1 已实测 |
| 57 | Windows PowerShell | `Get-ChildItem -Force .\input` | 列出输入及隐藏项 | 包含 `.hidden-note` | 误把 `ls` 的选项照搬 | 低；只读 | Microsoft Learn；待 Windows 实机 |
| 58 | macOS/Linux | `mkdir -p "work/01-文档"` | 创建工作目录 | 目录存在 | 在错误父目录创建 | 中；新增目录 | 系统手册；M07-1 已实测 |
| 59 | Windows PowerShell | `New-Item -ItemType Directory -Path ".\work\01-文档" -Force` | 创建工作目录 | 返回目录对象 | 把 `-Force` 理解为所有平台同义 | 中 | Microsoft Learn；待 Windows 实机 |
| 60 | macOS | `cp -n "<源>" "<新目标>"` | 不覆盖地复制文件 | 目标不存在时生成副本 | 不核对目标已存在提示 | 中；写文件 | BSD cp；M07-1 已实测 |
| 61 | Windows PowerShell | `if (Test-Path -LiteralPath "<新目标>") { throw "拒绝覆盖" }; Copy-Item -LiteralPath "<源>" -Destination "<新目标>"` | 先检查目标，再按字面路径复制 | 目标存在则复制前停止 | 把其他 cmdlet 的 `-NoClobber` 误套给 Copy-Item；检查与复制间仍有竞态 | 中；写文件 | Microsoft Learn；当前语法已核验，待 Windows 实机 |
| 62 | macOS | `mv -n "<工作副本>" "<工作区新名>"` | 不覆盖地移动工作副本 | 旧工作路径消失、新路径出现 | 对输入原件执行 | 中高；改变位置 | BSD mv；M07-1 已实测 |
| 63 | Windows PowerShell | `Move-Item -LiteralPath "<工作副本>" -Destination "<工作区新名>"` | 移动工作副本 | 新路径出现 | 目标冲突处理未验证 | 中高 | Microsoft Learn；待 Windows 实机 |
| 64 | macOS/Linux | `printenv M07_DEMO_LABEL` | 读取一个无秘密临时变量 | `terminal-basics` | 打印整个环境并外发 | 低；输出仍需脱敏 | zsh/系统命令；M07-1 已实测 |
| 65 | Windows PowerShell | `$env:M07_DEMO_LABEL` | 读取一个无秘密临时变量 | `terminal-basics` | 持久变量与会话变量混同 | 低；输出仍需脱敏 | Microsoft Learn；待 Windows 实机 |

## 第 9 章权限与数据安全

| # | 系统/表面 | 命令/配置示例 | 作用与关键参数 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 66 | CLI | `codex --sandbox read-only --ask-for-approval never exec "<只读审计>"` | 只读且不弹升级审批 | 越界动作直接失败 | 把 `never` 误解为取消沙箱 | 低至中；输出仍可能敏感 | Agent approvals；M08 已实测 |
| 67 | CLI | `codex --sandbox workspace-write --ask-for-approval on-request -C "<项目目录>"` | 工作区内写入，越界时申请审批 | 日常项目修改保持在工作区 | 未核对实际工作区 | 中；会改项目文件 | Sandbox；帮助已实测 |
| 68 | CLI/macOS | `codex sandbox -P :read-only -C "<目录>" /usr/bin/touch probe.txt` | 直接测试 Beta 内置只读配置文件 | 状态非 0，文件不存在 | 把预期拒绝当故障 | 低；只在合成目录测试 | Permissions；M09 已实测 |
| 69 | CLI/macOS | `codex sandbox -P :workspace -C "<目录>" /usr/bin/touch probe.txt` | 测试工作区内写入 | 状态 0，文件存在 | 在真实项目留下探针 | 中；创建文件 | Permissions；M09 已实测 |
| 70 | TOML/Beta | `default_permissions = "project-edit"` + `[permissions.project-edit]` | 选择自定义权限配置文件 | 文件、网络按 profile 约束 | 与旧 `sandbox_mode` 混用 | 中高；改变会话边界 | Permissions；示例已审校 |
| 71 | TOML/旧设置 | `sandbox_mode = "workspace-write"` + `approval_policy = "on-request"` | 配置旧沙箱与审批组合 | 工作区自动执行、越界询问 | 与 Beta profile 同栈 | 中高；改变会话边界 | Agent approvals；示例已审校 |
| 72 | CLI | `codex login status` | 只查看当前认证方式 | 显示 ChatGPT 或 API Key 登录状态 | 读取或分享认证缓存 | 低；输出需脱敏 | Authentication；第 2 章已实测 |
| 73 | Git | `git status --short` | 修改前查看已有工作区状态 | 两列状态与路径 | 把用户改动当任务改动 | 低；只读 | Git；多章已实测 |
| 74 | Git | `git diff --check` | 检查当前差异的空白错误 | 无诊断即未发现该类问题 | 当作内容正确证明 | 低；只读 | Git；多章已实测 |
| 75 | Git | `git check-ignore -v .env` | 查明 `.env` 命中的忽略规则 | 规则来源和路径 | 以为能清除已跟踪历史 | 低；只读 | Git；命令语法已核验 |
| 76 | macOS | `shasum -a 256 input/* work/*` | 比较动作前后内容指纹 | 来源与副本可配对 | 路径外发、把哈希当业务验收 | 低；只读 | 系统命令；M09 已实测 |
| 77 | 通用 ripgrep | `rg -n 'sk-\|BEGIN .*PRIVATE KEY\|@' "<待分享目录>"` | 分享前查明显敏感模式 | 命中行进入人工复核 | 误报、漏报或回显秘密 | 中；输出必须受控 | ripgrep；M09 合成分支已实测 |

## 第 10 章文档、报告与办公材料

| # | 系统/表面 | 命令/配置示例 | 作用与关键参数 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 78 | macOS/Linux | `find input -maxdepth 1 -type f \| sort` | 只读列出输入包顶层文件 | P05 七类输入按路径排序 | 漏掉子目录仍声称“全部” | 低；只读，路径仍需脱敏 | 系统命令；P05 已实测 |
| 79 | macOS | `shasum -a 256 input/*` | 冻结输入内容指纹 | 七个 SHA-256 与基线一致 | 把哈希当真实性或批准证明 | 低；只读，输出路径需受控 | 系统命令；P05 前后已实测 |
| 80 | 通用 Python | `python3 scripts/verify_package.py` | 验证来源、缺失值、DOCX 容器、样式、表格、页面和元数据 | `RESULT \| 31/31` | 缺依赖就改输入；把结构通过当视觉通过 | 低；读取项目文件 | P05 验证器已实测 |
| 81 | macOS/Linux | `unzip -t "outputs/星桥园区-AI办公培训试点复盘.docx"` | 检查 DOCX ZIP 部件完整性 | `No errors detected` | 只检查扩展名；在唯一原件上改后缀 | 低；只读 | 系统 unzip；P05 已实测 |

## 第 11 章 Excel、数据分析与可视化

| # | 系统/表面 | 命令/配置示例 | 作用与关键参数 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 82 | macOS/Linux | `find input -maxdepth 1 -type f \| sort` | 只读列出 P06 顶层输入 | 6 个文件 | 把顶层清单写成递归全部 | 低；路径需脱敏 | 系统命令；P06 已实测 |
| 83 | macOS | `shasum -a 256 input/*` | 冻结 6 个输入指纹 | 与基线逐文件一致 | 把哈希当真实性或批准 | 低；只读 | 系统命令；P06 前后已实测 |
| 84 | macOS/Linux | `wc -l input/02-raw-sales.csv input/04-row-decisions.csv` | 核对物理行数 | 各 31 行（30 记录 + 表头） | 忘记表头；忽视引号内换行 | 低；只读 | 系统命令；P06 已实测 |
| 85 | macOS/Linux | `unzip -t "outputs/<线程目录>/星河零售-2026Q1销售经营看板.xlsx"` | 检查 XLSX ZIP 容器 | 无压缩错误 | 只看扩展名；把容器通过当公式正确 | 低；只读 | 系统 unzip；P06 已实测 |
| 86 | macOS | `shasum -a 256 "outputs/<线程目录>/星河零售-2026Q1销售经营看板.xlsx"` | 固定审阅成品版本 | SHA-256 与运行报告一致 | 指纹与业务验收混同 | 低；只读 | 系统命令；P06 已实测 |

## 第 12 章 PPT、课程与可视化表达

| # | 系统/表面 | 命令/配置示例 | 作用与关键参数 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 87 | macOS/Linux | `find input -maxdepth 1 -type f \| sort` | 只读列出 P07 顶层输入 | 4 个 Markdown | 把顶层盘点写成递归全部 | 低；路径需脱敏 | 系统命令；P07 已实测 |
| 88 | macOS/Linux | `unzip -t "outputs/<线程目录>/把AI办公产物交给下一位审阅者-培训课件.pptx"` | 检查 PPTX ZIP 容器 | `No errors detected` | 把容器通过当内容或视觉通过 | 低；只读 | 系统 unzip；P07 已实测 |
| 89 | macOS | `shasum -a 256 "outputs/<线程目录>/把AI办公产物交给下一位审阅者-培训课件.pptx"` | 固定最终审阅版本 | SHA-256 与运行报告一致 | 文件经目标软件保存后仍拿旧指纹比较 | 低；只读 | 系统命令；P07 已实测 |

## 第 13 章内容创作与自媒体工作流

| # | 系统/表面 | 命令/配置示例 | 作用与关键参数 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 90 | macOS/Linux | `find input -maxdepth 1 -type f \| sort` | 只读列出 P08 输入包 | 5 个 Markdown + 1 个 CSV | 漏文件仍开始写作 | 低；路径需脱敏 | 系统命令；P08 已实测 |
| 91 | macOS | `shasum -a 256 input/*` | 冻结 6 个输入指纹 | 与证据文件逐项一致 | 把指纹当来源真实性或版权 | 低；只读 | 系统命令；P08 已实测 |
| 92 | 通用 Python | `python3 scripts/verify_package.py` | 检查选题、字数、来源、版本不变量与草稿门 | `RESULT \| 16/16` | 把机械通过当编辑或发布批准 | 低；本地读写证据 | P08 验证器已实测 |

## 第 14 章 Browser 与 Computer

| # | 系统/表面 | 命令/配置示例 | 作用与关键参数 | 预期结果 | 常见错误 | 风险 | 来源与状态 |
|---:|---|---|---|---|---|---|---|
| 93 | 通用 Python | `python3 -c 'import csv; r=list(csv.DictReader(open("outputs/source-table.csv"))); print(len(r), [x["source_id"] for x in r])'` | 只读检查来源表行数与 ID | 5 行，S01—S04、L01 | 把行数当来源可信度 | 低；只读 | P09 已实测 |
| 94 | macOS | `shasum -a 256 input/*` | 冻结 5 个输入指纹 | 与 `evidence/input-sha256.txt` 一致 | 把指纹当内容真实或安全 | 低；只读 | P09 已实测 |
| 95 | 通用 Python | `python3 scripts/verify_package.py` | 检查来源分级、边界、注入处置与禁止动作 | `RESULT \| 12/12` | 把通过写成 Chrome 已测试 | 低；只在 evidence 写报告 | P09 已实测 |
| 96 | macOS/Linux | `find . -maxdepth 2 -type f \| sort` | 只读盘点 P09 最终交付 | 输入、输出、脚本、证据和 README 可定位 | 忽略最大深度或外发私人路径 | 低；只读 | P09 已实测 |

详细证据见 `../07-参考资料/command-verification.md`。所有价格、模型、版本和实验功能在出版前重新核验。
