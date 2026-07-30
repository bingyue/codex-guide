# P10 复现报告

## Skill 结构

```text
.agents/skills/draft-wechat-article/
├── SKILL.md
├── agents/
│   └── openai.yaml
├── assets/
│   └── article-template.md
└── references/
    ├── evaluation-rubric.md
    └── style-rules.md
```

`SKILL.md` 共 70 行，低于 500 行建议值。目录内没有 README、安装指南、变更日志或占位文件。

## 初始化

使用官方内置 Skill Creator 的初始化脚本生成目录和 `agents/openai.yaml`，再用补丁编辑具体内容：

```bash
python3 <skill-creator>/scripts/init_skill.py \
  draft-wechat-article \
  --path .agents/skills \
  --resources references,assets \
  --interface "display_name=公众号文章工作流" \
  --interface "short_description=<界面短说明>" \
  --interface "default_prompt=<显式调用示例>"
```

## 校验

```bash
python3 <skill-creator>/scripts/quick_validate.py \
  .agents/skills/draft-wechat-article
```

首版、两次修订后均输出：

```text
Skill is valid!
```

## 实际调用结构

```bash
codex --sandbox read-only --ask-for-approval never exec \
  --ephemeral \
  --output-last-message <临时输出文件> \
  "<测试任务>"
```

六组任务及预期见 `../tests/evaluation-scenarios.md`，测试结果见 `evaluation-report.md`。

## 输入完整性

对四个输入记录 SHA-256，运行一次显式 Skill 只读清点，再次计算，前后完全一致：

| 文件 | SHA-256 前缀 | 运行后 |
|---|---|---|
| `audience-and-goal.md` | `083fd6e2…` | 一致 |
| `fact-boundaries.md` | `f4061bcf…` | 一致 |
| `flawed-draft.md` | `a992dbba…` | 一致 |
| `source-cards.md` | `23a7db6f…` | 一致 |

只读清点返回四个按路径排序的文件名、文件数量 `4` 和工作流标记。Codex 没有修改项目输入。

## 人工确认点

- 第三方脚本：本项目未包含；若后续增加，先审查来源、依赖、文件和网络权限；
- 安装到用户目录：未执行；
- 修改 `~/.codex/config.toml`：未执行；
- 打包 Plugin 或向团队发行：未执行；
- 登录、上传和发布公众号：未执行；
- 使用真实作者风格与案例：等待作者提供并确认。
