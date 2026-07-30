import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const docsRoot = join(projectRoot, "docs");
const sourceRoot = resolve(
  process.env.CODEX_BOOK_SOURCE ?? "/Users/admin/Documents/Books/Codex实战/百宝书",
);

if (!existsSync(join(sourceRoot, "02-章节草稿", "ch01.md"))) {
  throw new Error(`没有找到《Codex 百宝书》源文件：${sourceRoot}`);
}

const chapterGroups = [
  ["第一篇 先让 Codex 真正干一次活", 1, 3],
  ["第二篇 从会聊天到会交付", 4, 6],
  ["第三篇 CLI 与安全基础", 7, 9],
  ["第四篇 用 Codex 完成非编程知识工作", 10, 14],
  ["第五篇 从单次任务到可复用系统", 15, 18],
  ["第六篇 完整项目实战", 19, 22],
  ["第七篇 国内工具与任务选型", 23, 25],
  ["第八篇 故障排查与长期进阶", 26, 27],
];

const generatedDirectories = ["book", "appendix", "toolbox", "cases"];

for (const directory of generatedDirectories) {
  mkdirSync(join(docsRoot, directory), { recursive: true });
}

const readTitle = (markdown) =>
  markdown.match(/^#\s+(.+)$/mu)?.[1]?.trim() ?? "Codex 百宝书";

const groupForChapter = (chapterNumber) =>
  chapterGroups.find(([, start, end]) => chapterNumber >= start && chapterNumber <= end)?.[0] ??
  "Codex 百宝书";

const rewriteSourceLinks = (markdown) =>
  markdown
    .replaceAll(
      "/Users/admin/Documents/Books/Codex实战/百宝书/04-案例库/完整项目/",
      "/cases/",
    )
    .replaceAll(
      "/Users/admin/Documents/Books/Codex实战/百宝书/04-案例库/小案例/",
      "/cases/mini/",
    )
    .replaceAll(
      "/Users/admin/Documents/Books/Codex实战/百宝书/AGENTS.md",
      "/project-rules.md",
    )
    .replaceAll("../04-案例库/完整项目/", "/cases/")
    .replaceAll("../04-案例库/小案例/", "/cases/mini/")
    .replaceAll("04-案例库/完整项目/", "/cases/")
    .replaceAll("04-案例库/小案例/", "/cases/mini/")
    .replaceAll("../05-术语与工具库/提示词/", "/toolbox/prompts/")
    .replaceAll("../05-术语与工具库/命令速查/", "/toolbox/commands/")
    .replaceAll("05-术语与工具库/提示词/", "/toolbox/prompts/")
    .replaceAll("05-术语与工具库/命令速查/", "/toolbox/commands/")
    .replaceAll("../09-发布版本/附录/", "/appendix/")
    .replace(/(\/cases\/[^)\s]+)\/README\.md/gu, "$1/");

const addFrontmatter = (markdown, frontmatter) => {
  const yaml = Object.entries(frontmatter)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join("\n");

  return `---\n${yaml}\n---\n\n${markdown.trim()}\n`;
};

for (let chapterNumber = 1; chapterNumber <= 27; chapterNumber += 1) {
  const chapterName = `ch${String(chapterNumber).padStart(2, "0")}.md`;
  const sourcePath = join(sourceRoot, "02-章节草稿", chapterName);
  const markdown = rewriteSourceLinks(readFileSync(sourcePath, "utf8"));
  const title = readTitle(markdown);

  writeFileSync(
    join(docsRoot, "book", chapterName),
    addFrontmatter(markdown, {
      title,
      description: `${title}｜《Codex 百宝书》案例驱动教程`,
      category: groupForChapter(chapterNumber),
      tag: ["Codex 百宝书", "AI Agent 实战"],
      order: chapterNumber,
      date: "2026-07-29",
    }),
  );
}

const appendixSources = [
  ["appendix-a-commands.md", "commands.md"],
  ["appendix-c-troubleshooting.md", "troubleshooting.md"],
  ["appendix-d-comparison.md", "comparison.md"],
];

for (const [sourceName, outputName] of appendixSources) {
  const sourcePath = join(sourceRoot, "09-发布版本", "附录", sourceName);
  const markdown = rewriteSourceLinks(readFileSync(sourcePath, "utf8"));

  writeFileSync(
    join(docsRoot, "appendix", outputName),
    addFrontmatter(markdown, {
      title: readTitle(markdown),
      category: "附录",
      tag: ["速查", "Codex 百宝书"],
    }),
  );
}

const toolboxGroups = [
  ["提示词", "prompts"],
  ["命令速查", "commands"],
];

for (const [sourceDirectory, outputDirectory] of toolboxGroups) {
  const from = join(sourceRoot, "05-术语与工具库", sourceDirectory);
  const to = join(docsRoot, "toolbox", outputDirectory);
  rmSync(to, { force: true, recursive: true });
  mkdirSync(to, { recursive: true });

  for (const entry of readdirSync(from, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) continue;

    const markdown = rewriteSourceLinks(readFileSync(join(from, entry.name), "utf8"));
    const outputName = entry.name === "README.md" ? "index.md" : entry.name;
    writeFileSync(join(to, outputName), markdown);
  }
}

const copyCaseTree = (fromRoot, toRoot, predicate) => {
  for (const entry of readdirSync(fromRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || !predicate(entry.name)) continue;
    const outputDirectory = join(toRoot, entry.name);
    rmSync(outputDirectory, { force: true, recursive: true });
    cpSync(join(fromRoot, entry.name), outputDirectory, {
      recursive: true,
    });
  }
};

copyCaseTree(join(sourceRoot, "04-案例库", "完整项目"), join(docsRoot, "cases"), (name) =>
  name.startsWith("p"),
);

const miniCasesRoot = join(docsRoot, "cases", "mini");
rmSync(miniCasesRoot, { force: true, recursive: true });
mkdirSync(miniCasesRoot, { recursive: true });
const miniCasesSource = join(sourceRoot, "04-案例库", "小案例");
copyCaseTree(miniCasesSource, miniCasesRoot, (name) => name.startsWith("m"));

const miniCaseNames = readdirSync(miniCasesRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name.startsWith("m"))
  .map((entry) => entry.name)
  .sort();

const miniIndexSource = join(miniCasesSource, "README.md");
const miniIndexBody = existsSync(miniIndexSource)
  ? rewriteSourceLinks(readFileSync(miniIndexSource, "utf8"))
  : "# 小案例\n";
const miniIndexLinks = miniCaseNames
  .map((name) => `- [${name}](./${name}/)`)
  .join("\n");

writeFileSync(
  join(miniCasesRoot, "index.md"),
  `${miniIndexBody.trim()}\n\n## 已同步目录\n\n${miniIndexLinks}\n`,
);

const copiedCaseReadmes = readdirSync(join(docsRoot, "cases"), {
  recursive: true,
  withFileTypes: true,
})
  .filter((entry) => entry.isFile() && entry.name === "README.md")
  .map((entry) => join(entry.parentPath, entry.name));

for (const readmePath of copiedCaseReadmes) {
  const indexPath = join(dirname(readmePath), "index.md");
  writeFileSync(indexPath, rewriteSourceLinks(readFileSync(readmePath, "utf8")));
  rmSync(readmePath);
}

const copiedCaseMarkdown = readdirSync(join(docsRoot, "cases"), {
  recursive: true,
  withFileTypes: true,
})
  .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
  .map((entry) => join(entry.parentPath, entry.name));

for (const markdownPath of copiedCaseMarkdown) {
  const markdown = readFileSync(markdownPath, "utf8")
    .replaceAll("(README.md)", "(index.md)")
    .replaceAll("../README.md", "../index.md");
  writeFileSync(markdownPath, rewriteSourceLinks(markdown));
}

const projectRules = readFileSync(join(sourceRoot, "AGENTS.md"), "utf8");
writeFileSync(
  join(docsRoot, "project-rules.md"),
  addFrontmatter(projectRules, {
    title: "《Codex 百宝书》项目规则",
    description: "《Codex 百宝书》的内容、案例、研究、命令与安全质量标准。",
    category: "关于本书",
  }),
);

console.log(
  `已同步 27 章、${appendixSources.length} 个附录、工具库与案例素材到 ${basename(docsRoot)}/。`,
);
