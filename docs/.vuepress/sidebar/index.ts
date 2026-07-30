import { sidebar } from "vuepress-theme-hope";

const chapters = (start: number, end: number, titles: string[]) =>
  Array.from({ length: end - start + 1 }, (_, index) => {
    const chapterNumber = start + index;
    return {
      text: `${String(chapterNumber).padStart(2, "0")} ${titles[index]}`,
      link: `ch${String(chapterNumber).padStart(2, "0")}.md`,
    };
  });

export default sidebar({
  "/book/": [
    { text: "完整目录", icon: "book", link: "/book/" },
    {
      text: "第一篇 · 第一次干活",
      icon: "start",
      prefix: "/book/",
      collapsible: true,
      children: chapters(1, 3, ["整理混乱文件夹", "安装与环境", "项目与工作目录"]),
    },
    {
      text: "第二篇 · 学会交付",
      icon: "target",
      prefix: "/book/",
      collapsible: true,
      children: chapters(4, 6, ["可验收 Goal", "文件与项目管理", "AGENTS.md"]),
    },
    {
      text: "第三篇 · CLI 与安全",
      icon: "terminal",
      prefix: "/book/",
      collapsible: true,
      children: chapters(7, 9, ["命令行基础", "Codex CLI", "权限与数据安全"]),
    },
    {
      text: "第四篇 · 知识工作",
      icon: "edit",
      prefix: "/book/",
      collapsible: true,
      children: chapters(10, 14, [
        "文档与报告",
        "Excel 与数据",
        "PPT 与课程",
        "内容创作",
        "Browser 与 Computer",
      ]),
    },
    {
      text: "第五篇 · 可复用系统",
      icon: "plugin",
      prefix: "/book/",
      collapsible: true,
      children: chapters(15, 18, ["Skills", "Plugins 与 MCP", "自动化与 Hooks", "多 Agent"]),
    },
    {
      text: "第六篇 · 完整项目",
      icon: "rocket",
      prefix: "/book/",
      collapsible: true,
      children: chapters(19, 22, ["深度调研", "Obsidian 知识库", "轻量 AI 产品", "AI 数字员工"]),
    },
    {
      text: "第七篇 · 国内工具",
      icon: "compare",
      prefix: "/book/",
      collapsible: true,
      children: chapters(23, 25, ["WorkBuddy", "千问与国产工具", "同题横测"]),
    },
    {
      text: "第八篇 · 排错进阶",
      icon: "debug",
      prefix: "/book/",
      collapsible: true,
      children: chapters(26, 27, ["40 个常见故障", "AI 工作流设计者"]),
    },
  ],

  "/toolbox/": [
    {
      text: "Codex 工具箱",
      icon: "tool",
      prefix: "/toolbox/",
      children: [
        "index.md",
        {
          text: "提示词与 Goal",
          prefix: "prompts/",
          collapsible: true,
          children: [
            "index.md",
            "basic-prompts.md",
            "goal-prompts.md",
            "office-prompts.md",
            "research-prompts.md",
            "writing-prompts.md",
          ],
        },
        {
          text: "命令与排错",
          prefix: "commands/",
          collapsible: true,
          children: ["index.md", "cli-cheatsheet.md", "installation.md", "troubleshooting.md"],
        },
      ],
    },
  ],

  "/appendix/": [
    {
      text: "附录与速查",
      icon: "note",
      prefix: "/appendix/",
      children: ["index.md", "commands.md", "troubleshooting.md", "comparison.md"],
    },
  ],

  "/cases/": [
    {
      text: "完整项目案例",
      icon: "lightbulb",
      prefix: "/cases/",
      children: [
        "index.md",
        "p01-safe-downloads/",
        "p02-brief-to-goal-site/",
        "p03-organize-100-research/",
        "p04-wechat-content-factory/",
        "p05-industry-report-package/",
        "p06-sales-dashboard/",
        "p07-training-deck/",
        "p08-content-workflow/",
        "p09-cross-app-research/",
        "p10-wechat-writing-skill/",
        "p14-enterprise-ai-training-research/",
        "p18-workbuddy-expert-group-research/",
        {
          text: "小案例",
          prefix: "mini/",
          collapsible: true,
          children: "structure",
        },
      ],
    },
  ],

  "/": [
    {
      text: "Codex 百宝书",
      icon: "home",
      children: ["/book/", "/cases/", "/toolbox/", "/appendix/"],
    },
  ],
});
