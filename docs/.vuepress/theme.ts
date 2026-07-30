import { hopeTheme } from "vuepress-theme-hope";

import navbar from "./navbar.js";
import { getPageDescription, siteOgImage, siteUrl, toSiteUrl } from "./seo.js";
import sidebar from "./sidebar/index.js";

const addMeta = (
  head: unknown[][],
  attribute: "name" | "property",
  name: string,
  content: string,
): void => {
  if (head.some(([tag, attrs]) => tag === "meta" && attrs?.[attribute] === name)) return;
  head.push(["meta", { [attribute]: name, content }]);
};

const isHomePage = (path: string): boolean => path === "/" || path === "/index.html";

export default hopeTheme({
  hostname: `${siteUrl}/`,
  logo: "/logo.svg",
  favicon: "/logo.svg",

  author: {
    name: "越哥",
    url: "https://github.com/freestylefly",
  },

  repo: "https://github.com/freestylefly/CodexGuide",
  docsDir: "docs",

  navbar,
  sidebar,

  print: false,
  pure: true,
  focus: false,
  breadcrumb: true,
  displayFooter: true,
  footer: "Copyright © 2026 越哥 · Codex 百宝书",
  pageInfo: ["Author", "Category", "Tag", "Word", "ReadingTime"],
  contributors: false,
  lastUpdated: false,

  blog: false,

  markdown: {
    align: true,
    attrs: true,
    codeTabs: true,
    component: true,
    gfm: true,
    mark: true,
    tasklist: true,
    tabs: true,
  },

  plugins: {
    git: {
      createdTime: false,
      updatedTime: false,
      contributors: false,
      changelog: false,
    },
    copyCode: true,
    copyright: {
      author: "越哥 · Codex 百宝书",
      license: "MIT",
      triggerLength: 100,
      maxLength: 700,
      canonical: "https://codexguide.ai/",
      global: true,
    },
    feed: false,
    seo: {
      fallBackImage: siteOgImage,
      canonical: (page) => toSiteUrl(page.path),
      ogp: (ogp, page) => ({
        ...ogp,
        "og:description": getPageDescription(page.path),
        "og:image": page.frontmatter.cover || page.frontmatter.banner ? ogp["og:image"] : siteOgImage,
        "og:image:alt": `${page.title} - Codex 百宝书`,
        "og:locale": "zh_CN",
      }),
      jsonLd: (jsonLD, page) =>
        isHomePage(page.path)
          ? {
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": `${siteUrl}/#organization`,
                  name: "Codex 百宝书",
                  url: `${siteUrl}/`,
                  logo: {
                    "@type": "ImageObject",
                    url: `${siteUrl}/logo.svg`,
                  },
                  sameAs: ["https://github.com/freestylefly/CodexGuide"],
                },
                {
                  "@type": "WebSite",
                  "@id": `${siteUrl}/#website`,
                  name: "Codex 百宝书",
                  alternateName: ["OpenAI Codex 中文教程", "Codex 教程", "CodexGuide"],
                  url: `${siteUrl}/`,
                  description: getPageDescription(page.path),
                  inLanguage: "zh-CN",
                  publisher: {
                    "@id": `${siteUrl}/#organization`,
                  },
                  potentialAction: {
                    "@type": "SearchAction",
                    target: `${siteUrl}/?search={search_term_string}`,
                    "query-input": "required name=search_term_string",
                  },
                },
                {
                  "@type": ["LearningResource", "Course"],
                  "@id": `${siteUrl}/#codex-course`,
                  name: "Codex 百宝书：从零基础到 AI 数字员工",
                  url: `${siteUrl}/`,
                  description: getPageDescription(page.path),
                  image: [siteOgImage],
                  inLanguage: "zh-CN",
                  educationalLevel: "Beginner to Intermediate",
                  teaches: [
                    "用 Codex 完成真实任务",
                    "Codex CLI 与安全边界",
                    "AGENTS.md、Skills 与 MCP",
                    "办公、研究与内容工作流",
                    "AI Agent 与数字员工",
                  ],
                  provider: {
                    "@id": `${siteUrl}/#organization`,
                  },
                },
              ],
            }
          : {
              ...jsonLD,
              description: getPageDescription(page.path),
              url: toSiteUrl(page.path),
              image: [siteOgImage],
              inLanguage: "zh-CN",
              isPartOf: {
                "@type": "WebSite",
                name: "Codex 百宝书",
                url: `${siteUrl}/`,
              },
              publisher: {
                "@type": "Organization",
                name: "Codex 百宝书",
                url: `${siteUrl}/`,
                logo: {
                  "@type": "ImageObject",
                  url: `${siteUrl}/logo.svg`,
                },
              },
            },
      customHead: (head, page) => {
        const description = getPageDescription(page.path);
        const title = `${page.title} | Codex 百宝书`;

        addMeta(head, "name", "twitter:card", "summary_large_image");
        addMeta(head, "name", "twitter:title", title);
        addMeta(head, "name", "twitter:description", description);
        addMeta(head, "name", "twitter:image", siteOgImage);
        addMeta(head, "name", "twitter:image:alt", `${page.title} - Codex 百宝书`);
      },
    },
    sitemap: {
      hostname: `${siteUrl}/`,
      changefreq: "weekly",
      excludePaths: ["/404.html", "/guide/", "/community/"],
    },
    slimsearch: {
      maxSuggestions: 10,
      locales: {
        "/": {
          placeholder: "搜索 Codex 百宝书",
        },
      },
    },
  },
});
