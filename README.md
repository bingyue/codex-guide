# Codex 百宝书

面向非技术人、内容创作者、产品经理、创业者与团队的 Codex、WorkBuddy 和 AI Agent 中文实战教程。

这不是 Codex 官方文档的翻译，也不是只面向程序员的命令百科。网站从真实任务开始，按照同一条主线组织 8 篇 27 章内容：

```text
真实问题 → 准备输入 → 定义 Goal → Agent 执行
→ 检查中间结果 → 人工审批 → 验收交付物
→ 沉淀为 AGENTS.md、Skill 或自动化
```

## 内容

- [27 章完整教程](./docs/book/index.md)
- [12 个完整项目案例](./docs/cases/index.md)
- [提示词、Goal 与命令工具箱](./docs/toolbox/index.md)
- [命令、排错与工具对比附录](./docs/appendix/index.md)

内容覆盖第一次安全任务、安装与工作目录、Goal、文件管理、AGENTS.md、CLI、权限、文档、Excel、PPT、内容创作、Browser、Skills、Plugins、MCP、Hooks、多 Agent、深度调研、Obsidian、轻量 AI 产品、企业数字员工、WorkBuddy 与国产 AI 办公工具。

## 本地运行

要求 Node.js 22—24 与 pnpm 10。

```bash
pnpm install
pnpm dev
```

构建静态站点：

```bash
pnpm build
```

## 从书稿同步内容

网站正文来自《Codex 百宝书》源目录。默认路径为：

```text
/Users/admin/Documents/Books/Codex实战/百宝书
```

同步章节、案例与工具库：

```bash
pnpm sync:book
```

也可以指定其他源目录：

```bash
CODEX_BOOK_SOURCE="/path/to/百宝书" pnpm sync:book
```

同步脚本只覆盖由书稿生成的章节、案例与工具内容，保留网站首页和各栏目入口页。

## 内容时效与安全

当前书稿以 2026 年 7 月核验结果为基线。产品界面、命令、套餐与能力会变化，执行前请以官方资料和当前版本帮助为准。

删除、覆盖、上传、发布、授权、付费和敏感数据传输必须设置人工确认点。教学案例默认使用合成材料或工作副本。
