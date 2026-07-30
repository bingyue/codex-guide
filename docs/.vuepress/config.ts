import { existsSync, readFileSync, writeFileSync } from "node:fs";

import { viteBundler } from "@vuepress/bundler-vite";
import { defineUserConfig } from "vuepress";

import { getPageDescription, siteDescription, toSiteUrl } from "./seo.js";
import theme from "./theme.js";

const rewriteSitemapCleanUrlsPlugin = {
  name: "codex-baobaoshu-clean-sitemap-urls",
  onGenerated: (app) => {
    const sitemapPath = app.dir.dest("sitemap.xml");

    if (!existsSync(sitemapPath)) return;

    const sitemap = readFileSync(sitemapPath, "utf-8");
    const cleanedSitemap = sitemap.replace(
      /<loc>(https:\/\/codexguide\.ai[^<]*)<\/loc>/gu,
      (_, url: string) => {
        const { pathname, search, hash } = new URL(url);

        return `<loc>${toSiteUrl(`${pathname}${search}${hash}`)}</loc>`;
      },
    );

    writeFileSync(sitemapPath, cleanedSitemap);
  },
};

export default defineUserConfig({
  base: "/",
  dest: "docs/.vuepress/dist",
  lang: "zh-CN",
  title: "Codex 百宝书",
  description: siteDescription,

  head: [
    ["meta", { name: "robots", content: "index,follow,max-image-preview:large" }],
    ["meta", { name: "author", content: "越哥" }],
    [
      "meta",
      {
        name: "keywords",
        content:
          "Codex百宝书,Codex 教程,Codex教程,OpenAI Codex 中文教程,Codex CLI,AGENTS.md,Skills,MCP,AI Agent,AI数字员工,WorkBuddy,实战指南",
      },
    ],
    ["meta", { name: "theme-color", content: "#0f766e" }],
    ["meta", { name: "format-detection", content: "telephone=no" }],
    ["link", { rel: "icon", href: "/logo.svg", type: "image/svg+xml" }],
  ],

  plugins: [
    {
      name: "codexguide-seo-defaults",
      extendsPage: (page) => {
        page.frontmatter.description = getPageDescription(page.path);
      },
    },
    rewriteSitemapCleanUrlsPlugin,
  ],

  bundler: viteBundler(),

  theme,

  pagePatterns: [
    "index.md",
    "project-rules.md",
    "book/**/*.md",
    "cases/index.md",
    "cases/*/index.md",
    "cases/*/AGENTS.md",
    "cases/*/channels/**/AGENTS.md",
    "cases/*/input/*.md",
    "cases/*/outputs/*.md",
    "cases/*/evidence/*.md",
    "cases/*/tests/*.md",
    "cases/*/.agents/**/*.md",
    "cases/mini/index.md",
    "cases/mini/*/index.md",
    "cases/mini/*/input/*.md",
    "cases/mini/*/outputs/*.md",
    "cases/mini/*/evidence/*.md",
    "cases/mini/*/tests/*.md",
    "toolbox/**/*.md",
    "appendix/**/*.md",
  ],

  shouldPrefetch: false,
  shouldPreload: false,
});
