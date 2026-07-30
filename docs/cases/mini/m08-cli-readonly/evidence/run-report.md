# M08-2 运行报告

运行日期：2026-07-28

系统：macOS arm64

CLI：桌面内置 `codex-cli 0.146.0-alpha.3.1`

数据：五个教学用合成文件

## 结论

- 只读审计成功，进程退出状态为 `0`。
- JSONL 事件包含 `thread.started`、`turn.started`、`item.started`、`item.completed` 和 `turn.completed`。
- `--output-last-message` 生成的最终 JSON 已保存为 `final-inventory.json`。
- Python `jsonschema 4.26.0` 独立验证通过：`VALID: inventory output matches inventory-schema.json`。
- 运行前后五个输入文件的 SHA-256 完全一致。
- Finder 只读核对显示五个输入文件，名称与命令行清单一致。

## 实际命令

本机 alpha 构建要求全局参数放在 `exec` 前面：

```bash
codex --sandbox read-only --ask-for-approval never exec \
  --ephemeral \
  --output-schema inventory-schema.json \
  --json \
  --output-last-message /tmp/m08-final.json \
  "只审计 input 目录……"
```

第一次把 `--sandbox` 和 `--ask-for-approval` 放在 `exec` 后执行，进程以状态 `2` 停止并报告 `unexpected argument '--ask-for-approval'`，未进入 Agent 执行。该差异已作为第 8 章“参数位置”故障案例。

## 输入内容指纹

| 文件 | 运行前 SHA-256 | 运行后 |
|---|---|---|
| `待确认事项.txt` | `5bbe5e…e65bb` | 一致 |
| `报名名单.csv` | `d3608b…9eed` | 一致 |
| `提醒文案.md` | `757ad4…046a` | 一致 |
| `议程.txt` | `c347df…190d` | 一致 |
| `项目说明.md` | `fa557a…e29f` | 一致 |

## 脱敏 JSONL 摘录

```jsonl
{"type":"thread.started","thread_id":"<已脱敏>"}
{"type":"turn.started"}
{"type":"item.started","item":{"type":"command_execution","command":"rg --files input | sort"}}
{"type":"item.completed","item":{"type":"command_execution","exit_code":0,"status":"completed"}}
{"type":"item.completed","item":{"type":"agent_message","text":"<符合 Schema 的最终 JSON>"}}
{"type":"turn.completed","usage":{"input_tokens":"<省略>","output_tokens":"<省略>"}}
```

## 观察到的非业务问题

1. 启动时出现若干本地 Skill 元数据警告，与本案例输入无关。
2. `codex doctor --summary` 在非交互终端中把 `TERM=dumb` 记为一个失败项，其余安装、Git、认证和状态检查正常。诊断命令的非零状态不必然等于 Codex 完全不可用，应先读具体检查行。
3. `codex mcp list` 之类清单可能展示连接地址或本地路径。书稿和截图必须脱敏，不能直接复制真实输出。

## 安全边界

- 没有运行删除、覆盖、安装、更新、登录、授权或配置修改命令。
- `/tmp/m08-final.json` 是由用户在命令中明确指定的最终输出，不属于 Agent 对案例输入的修改。
- 书稿不记录真实会话 ID、连接地址、用户路径、令牌或本机插件清单。
