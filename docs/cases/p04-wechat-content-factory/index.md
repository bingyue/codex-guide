# P04：公众号内容工厂规则项目

这是一个完全合成、只生成本地草稿的 AGENTS.md 教学项目。它验证三件事：

1. 根目录规则为整个项目提供事实、安全和完成标准；
2. `channels/tutorials/AGENTS.md` 把默认正文长度从 1,200—1,600 汉字替换为 900—1,100 汉字，并增加教程结构；
3. `channels/override-demo/AGENTS.override.md` 在同目录优先于普通 `AGENTS.md`。

## 复现

使用当前机器的 Codex CLI，在 P04 根目录和两个子目录分别执行只读规则摘要，再在教程目录生成草稿。实际脱敏命令和退出状态见 `evidence/run-report.md`。

最后运行：

```sh
python3 scripts/verify_content.py
```

通过时输出 `failed=0`，并生成 `outputs/validation-report.md`。

## 边界

- `input/` 全部为教学合成内容；
- 不登录公众号、不上传、不发送、不发布；
- 不处理真实用户、客户或活动资料；
- 自动验证只能证明结构和已编码规则满足，事实含义仍需人工对照来源卡。
