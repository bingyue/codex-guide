# M07-1 macOS 运行报告

日期：2026-07-29
系统：Darwin 24.6.0 arm64
Shell：zsh 5.9
Codex：桌面内置 `codex-cli 0.146.0-alpha.3.1`

## 首次运行

命令：

```sh
zsh run-demo.sh
```

退出状态：`0`

关键输出：

```text
当前目录：./cases/mini/m07-terminal-basics
输入：.hidden-note、会议 纪要.txt、报名数据.csv
输出：work/01-文档/会议纪要-已检查.txt
      work/02-表格/报名数据-副本.csv
临时变量：terminal-basics
Codex 路径：/Applications/ChatGPT.app/Contents/Resources/codex
Codex 版本：codex-cli 0.146.0-alpha.3.1
```

输入与工作副本逐对 SHA-256 一致：

```text
2013e4928882a6693f717f51aa64f60968305695f9314c43a22bbc11665c28d0  会议纪要
7cd4d7683e0b3d69de8a94816187214e7facb1a76ffc30388736435af2addced  报名数据
```

## 重复运行

第二次运行在任何复制和移动前退出：

```text
拒绝覆盖：work 已存在
```

退出状态：`2`。

## `Ctrl+C` 中止

在本案例目录用 PTY 启动 `sleep 60`，一秒后发送 `Ctrl+C`。终端显示 `^C` 并结束等待，没有创建或修改文件。工具封装返回非零状态；本例只用“进程停止并回到控制端”判断成功，不把某个固定退出码写成跨 Shell 承诺。

## 边界结论

- 三个合成输入仍存在；
- 创建两个工作文件和一个空待确认目录；
- 移动只发生在工作副本；
- 删除数为零；
- 重跑拒绝覆盖；
- 没有读取历史记录、用户环境文件或真实密钥；
- Windows PowerShell 当前机器无 `pwsh`，未伪装实测。

Finder 又只读确认案例根目录含 `input/`、`evidence/`、`work/`、README 和 Shell 脚本；`work/` 下实际显示“01-文档、02-表格、99-待确认”三类目录。Finder 证据不替代哈希与输入数量检查。
