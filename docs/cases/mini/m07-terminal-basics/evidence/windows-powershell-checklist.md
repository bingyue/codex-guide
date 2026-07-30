# M07-2：Windows PowerShell 异机验收清单

状态：官方语法已审校，Windows 实机待复现。

```powershell
Get-Location
Set-Location "<项目目录>\04-案例库\小案例\m07-terminal-basics"
Get-ChildItem -Force .\input
New-Item -ItemType Directory -Path ".\work\01-文档" -Force
$dest = ".\work\01-文档\会议纪要-副本.txt"
if (Test-Path -LiteralPath $dest) { throw "拒绝覆盖：$dest" }
Copy-Item -LiteralPath ".\input\会议 纪要.txt" -Destination $dest
Move-Item -LiteralPath ".\work\01-文档\会议纪要-副本.txt" -Destination ".\work\01-文档\会议纪要-已检查.txt"
$env:M07_DEMO_LABEL = "terminal-basics"
$env:M07_DEMO_LABEL
Get-Command codex
codex --version
```

异机验收：

- [ ] `Get-Location` 指向合成案例目录；
- [ ] `Get-ChildItem -Force` 显示 `.hidden-note`；
- [ ] 输入文件仍为三个；
- [ ] `Test-Path` 在复制目标已存在时先停止，`Copy-Item` 不执行；
- [ ] 移动只发生在 `work/`；
- [ ] 临时环境变量不含凭据；
- [ ] Codex 命令和版本可见；
- [ ] 用 `Ctrl+C` 中止一个人工启动的等待命令并回到提示符；
- [ ] 不执行 `Remove-Item`；
- [ ] 关闭会话后临时变量按预期消失。

PowerShell 的当前位置属于当前 runspace；`pwd`、`cd`、`ls` 在 PowerShell 中是 cmdlet 的别名，正文优先写完整 cmdlet 便于学习。
