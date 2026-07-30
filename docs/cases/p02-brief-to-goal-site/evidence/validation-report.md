# P02 验证报告

核验日期：2026-07-29
环境：macOS；Python 3；教学合成文件

## 自动检查

在 P02 根目录运行：

```sh
python3 tests/verify_goal.py
```

实际结果：

```text
goal-v1-vague.md: 失败；符合预期
  - 缺少字段：背景
  - 缺少字段：限制
  - 缺少字段：执行方式
  - 缺少字段：完成标准
  - 缺少字段：输出
  - 存在不可直接验收的形容词
goal-v2-conflicted.md: 失败；符合预期
  - 标准冲突：不得部署 / 发布上线
  - 标准冲突：不得联网 / 远程字体
  - 标准冲突：完全离线 / 在线分析脚本
goal-v3-accepted.md: 通过；符合预期
总结果：三版演进符合预期
```

退出状态为 `0`。这里的零表示“三版分别得到预设结果”，不是三份文件都合格。

## 独立人工检查

- V1 只有一句目标，缺少五块，失败；
- V2 虽有六块，但“不得部署/今天发布上线”和“不得联网/远程字体”冲突，失败；
- V3 六块齐全，当前只授权验证 Goal，网站实现与发布没有被偷渡；
- V3 的未来实现标准包含文件、离线、375 像素、外部请求和人工可读性检查；
- `tests/goal-rubric.md` 的八项检查全部通过。

## 文件指纹

以下值在本地执行 `shasum -a 256 outputs/goal-*.md` 后写入：

```text
dce538943e59ce6542cbe2b7029f727122c016e0e75a133870881fdfcab0aa31  outputs/goal-v1-vague.md
2d0ee36ba0b7ee32764fb14c480b618274b8f02ae73121ce19ea903f79c10627  outputs/goal-v2-conflicted.md
803987cdf5bff013c45aa6cc3d321fed5e05b96f4d064ebec42c53bc71663bce  outputs/goal-v3-accepted.md
```

## Computer 核验

2026-07-29 使用 Computer 在 Finder 中打开 P02。顶层实际显示 `evidence/`、`input/`、`outputs/`、`tests/` 和 `README.md`；进入 `outputs/` 后显示三版 Goal。`goal-v3-accepted.md` 为约 2 KB 的 Markdown 文件，路径与本报告一致。

Finder 核验只证明目录和文件类型可见，不证明内容合格。产品内 Goal 状态栏因 ChatGPT/Codex 应用安全限制保留为作者/编辑人工截图项，不用仿真界面冒充实测。
