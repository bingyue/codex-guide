export const siteUrl = "https://codexguide.ai";

export const siteDescription =
  "《Codex 百宝书》是面向非技术人、创作者、产品经理与团队的 Codex 中文实战教程，用 27 章和完整项目讲清 Goal、CLI、AGENTS.md、Skills、MCP、AI Agent 与数字员工。";

export const siteOgImage = `${siteUrl}/og.svg`;

export const toCleanPath = (path: string): string => {
  const [pathname, suffix = ""] = path.split(/(?=[?#])/u);
  let cleanPath = pathname || "/";

  if (cleanPath === "/index.html") return `/${suffix}`;

  if (cleanPath.endsWith("/index.html")) {
    cleanPath = cleanPath.slice(0, -"index.html".length);
  } else if (cleanPath.endsWith(".html")) {
    cleanPath = cleanPath.slice(0, -".html".length);
  }

  if (cleanPath.length > 1 && cleanPath.endsWith("/")) {
    cleanPath = cleanPath.slice(0, -1);
  }

  return `${cleanPath}${suffix}`;
};

const sectionDescriptions: Record<string, string> = {
  "/": siteDescription,
  "/book": "《Codex 百宝书》8 篇 27 章完整教程，从第一次安全任务走向 AI 工作流设计与企业数字员工。",
  "/cases": "《Codex 百宝书》完整项目案例库，提供输入、过程证据、输出、人工确认点与验收材料。",
  "/toolbox": "Codex 提示词、Goal 模板、CLI 命令、安装检查与故障排查工具箱。",
  "/appendix": "《Codex 百宝书》常用命令、故障排查与 AI 办公 Agent 对比附录。",
};

export const getPageDescription = (path: string): string => {
  const cleanPath = toCleanPath(path);
  const section = Object.keys(sectionDescriptions)
    .filter((prefix) => prefix !== "/" && cleanPath.startsWith(prefix))
    .sort((a, b) => b.length - a.length)[0];

  return sectionDescriptions[cleanPath] ?? (section ? sectionDescriptions[section] : siteDescription);
};

export const toSiteUrl = (path: string): string => {
  const cleanPath = toCleanPath(path.startsWith("/") ? path : `/${path}`);

  return `${siteUrl}${cleanPath}`;
};
