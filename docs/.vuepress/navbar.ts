import { navbar } from "vuepress-theme-hope";

export default navbar([
  { text: "首页", icon: "home", link: "/" },
  { text: "27 章教程", icon: "book", link: "/book/" },
  {
    text: "学习路径",
    icon: "map",
    ariaLabel: "学习路径",
    children: [
      { text: "零基础上手", icon: "user", link: "/book/ch01.md" },
      { text: "Goal 与项目规则", icon: "target", link: "/book/ch04.md" },
      { text: "CLI 与安全", icon: "terminal", link: "/book/ch07.md" },
      { text: "办公与内容", icon: "edit", link: "/book/ch10.md" },
      { text: "Skills 与多 Agent", icon: "plugin", link: "/book/ch15.md" },
      { text: "完整项目实战", icon: "rocket", link: "/book/ch19.md" },
      { text: "工具选型", icon: "compare", link: "/book/ch23.md" },
      { text: "故障排查", icon: "debug", link: "/book/ch26.md" },
    ],
  },
  { text: "完整案例", icon: "lightbulb", link: "/cases/" },
  {
    text: "工具箱",
    icon: "tool",
    ariaLabel: "工具箱",
    children: [
      { text: "工具箱总览", icon: "tool", link: "/toolbox/" },
      { text: "基础提示词", icon: "message", link: "/toolbox/prompts/basic-prompts.md" },
      { text: "Goal 模板", icon: "target", link: "/toolbox/prompts/goal-prompts.md" },
      { text: "研究提示词", icon: "search", link: "/toolbox/prompts/research-prompts.md" },
      { text: "CLI 速查", icon: "terminal", link: "/toolbox/commands/cli-cheatsheet.md" },
    ],
  },
  { text: "附录", icon: "note", link: "/appendix/" },
]);
