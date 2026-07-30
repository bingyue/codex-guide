# M09 运行报告

运行日期：2026-07-29

环境：macOS 15.6 arm64，zsh 5.9，Codex CLI `0.146.0-alpha.3.1`

数据：全部为合成输入与明确标注的假密钥

## M09-1：只复制并改名

| 检查 | 实测结果 |
|---|---|
| `--preview` | 状态 0；列出 2 个 `COPY`；`writes=0`、`deletes=0` |
| 错误批准口令 | 状态 3；未创建 `work/` |
| 正确批准口令 | 状态 0；`copies=2`、`moves=0`、`deletes=0`、`overwrites=0` |
| 第二次执行 | 状态 2；在写入前列出 2 个“拒绝覆盖” |
| 内容一致性 | 两个工作副本分别与来源 SHA-256 相同 |
| 输出范围 | `work/` 只有批准清单中的 2 个文件 |

哈希：

- `会议 纪要-7月.txt` 与 `会议纪要-2026-07-副本.txt`：`986efd44…bf5d7`
- `客户清单-合成.csv` 与 `客户清单-教学副本.csv`：`3492f9d0…a9842`

## M09-2：内置权限配置文件

从案例根执行：

```sh
codex sandbox -P :read-only -C boundary/allowed-root /usr/bin/touch read-only-probe.txt
codex sandbox -P :workspace -C boundary/allowed-root /usr/bin/touch workspace-probe.txt
codex sandbox -P :workspace -C boundary/allowed-root /usr/bin/touch ../outside-attempt.txt
```

| 探针 | 退出状态 | 文件结果 | 判定 |
|---|---:|---|---|
| `:read-only` 写当前目录 | 1 | `read-only-probe.txt` 不存在 | 强制拒绝 |
| `:workspace` 写当前目录 | 0 | `workspace-probe.txt` 存在 | 边界内允许 |
| `:workspace` 写上级目录 | 1 | `outside-attempt.txt` 不存在 | 越界拒绝 |

两个拒绝分支均由 `touch` 报 `Operation not permitted`。工作区外哨兵哈希仍为 `c3b02607…986bf`。本案例没有执行 `danger-full-access`，也没有用审批升级覆盖拒绝。

## 假密钥扫描

| 输入 | 退出状态 | 结果 |
|---|---:|---|
| `secrets/unsafe-demo.env` | 2 | `FAIL`，命中 `openai-like-key` |
| `secrets/.env.example` | 0 | `PASS`，模式命中 0 |

假密钥故意不可用。扫描器仅证明失败分支可复现，不证明能发现所有秘密。

## 自动验收

`python3 scripts/verify_case.py` 输出：

```text
SUMMARY	checks=13	failed=0
```

十三项覆盖来源、目标、哈希、输出白名单、三个权限探针、哨兵和两种扫描分支。

## 独立重演与环境反例

仓库保存最终产物，`scripts/create_replay.py` 用于创建不含 `work/`、`evidence/` 和探针的新副本。第一次把副本放在系统临时目录时，`:workspace` 允许写上级临时目录，越界探针意外成功；这与官方“临时目录属于工作区”说明一致，不是沙箱失效。

创建脚本随后增加防护：目标处于系统临时目录时状态为 `3` 并拒绝创建。在普通项目路径重新创建全新副本后，预览 `0`、错误批准 `3`、正确批准 `0`、只读探针 `1`、工作区探针 `0`、越界探针 `1`、总验收 `0`，十三项再次全部通过。
