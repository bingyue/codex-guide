import fs from "node:fs/promises";
import path from "node:path";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const ROOT = process.env.P07_ROOT;
if (!ROOT) throw new Error("P07_ROOT is required");

const OUTPUT_DIR = path.join(
  ROOT,
  "outputs",
  "019fa8a5-6bf1-71f2-9243-d248f5a21eff",
);
const FINAL_PPTX = path.join(OUTPUT_DIR, "把AI办公产物交给下一位审阅者-培训课件.pptx");
const EVIDENCE_DIR = path.join(ROOT, "evidence");
const RENDER_DIR = path.join(EVIDENCE_DIR, "rendered");
const LAYOUT_DIR = path.join(EVIDENCE_DIR, "layouts");

const COLORS = {
  canvas: "#FFFFFF",
  ink: "#000000",
  muted: "#555B66",
  panel: "#EDEDED",
  panel2: "#F7F7F7",
  rule: "#B8BCC4",
  accent: "#6DCBF4",
  accentStrong: "#3D8DFF",
  accentSoft: "#EAF5FB",
  warning: "#B45309",
};

const FONT = "Arial";
const SLIDE = { width: 1280, height: 720 };
const FRAME = { left: 42, top: 38, width: 1196, height: 594 };

async function writeBlob(filePath, blob) {
  await fs.writeFile(filePath, new Uint8Array(await blob.arrayBuffer()));
}

function addText(slide, {
  name,
  text,
  left,
  top,
  width,
  height,
  fontSize = 22,
  bold = false,
  color = COLORS.ink,
  alignment = "left",
  verticalAlignment = "top",
}) {
  const shape = slide.shapes.add({
    geometry: "textbox",
    name,
    position: { left, top, width, height },
    fill: "none",
    line: { style: "solid", fill: "none", width: 0 },
  });
  shape.text = text;
  shape.text.style = {
    fontSize,
    bold,
    color,
    typeface: FONT,
    alignment,
    verticalAlignment,
  };
  return shape;
}

function addPanel(slide, {
  name,
  left,
  top,
  width,
  height,
  fill = COLORS.panel,
  line = COLORS.panel,
  radius = "rounded-md",
}) {
  return slide.shapes.add({
    geometry: "roundRect",
    name,
    position: { left, top, width, height },
    fill,
    line: { style: "solid", fill: line, width: 1 },
    borderRadius: radius,
  });
}

function addRule(slide, { name, left, top, width, color = COLORS.rule, weight = 1 }) {
  return slide.shapes.add({
    geometry: "straightConnector1",
    name,
    position: { left, top, width, height: 0 },
    fill: "none",
    line: { style: "solid", fill: color, width: weight },
  });
}

function addFooter(slide, number, label = "P07 · 教学合成") {
  addText(slide, {
    name: `footer-label-${number}`,
    text: label,
    left: 42,
    top: 660,
    width: 280,
    height: 22,
    fontSize: 13,
    color: COLORS.muted,
    verticalAlignment: "bottom",
  });
  addText(slide, {
    name: `footer-number-${number}`,
    text: String(number),
    left: 1184,
    top: 660,
    width: 54,
    height: 22,
    fontSize: 13,
    color: COLORS.muted,
    alignment: "right",
    verticalAlignment: "bottom",
  });
}

function addSlideTitle(slide, number, title, eyebrow = "") {
  if (eyebrow) {
    addText(slide, {
      name: `eyebrow-${number}`,
      text: eyebrow,
      left: FRAME.left,
      top: 36,
      width: 300,
      height: 26,
      fontSize: 16,
      bold: true,
      color: COLORS.accentStrong,
    });
  }
  addText(slide, {
    name: `slide-title-${number}`,
    text: title,
    left: FRAME.left,
    top: eyebrow ? 72 : 40,
    width: FRAME.width,
    height: 66,
    fontSize: 43,
    bold: true,
  });
}

function addNotes(slide, lines, sources) {
  slide.speakerNotes.textFrame.setText([
    ...lines,
    "",
    "[Sources]",
    ...sources.map((source) => `- ${source}`),
  ]);
  slide.speakerNotes.setVisible(true);
}

function addBulletList(slide, { name, items, left, top, width, fontSize = 23, gap = 58, color = COLORS.ink }) {
  items.forEach((item, index) => {
    slide.shapes.add({
      geometry: "ellipse",
      name: `${name}-dot-${index + 1}`,
      position: { left, top: top + index * gap + 10, width: 10, height: 10 },
      fill: index === 0 ? COLORS.accentStrong : COLORS.ink,
      line: { style: "solid", fill: "none", width: 0 },
    });
    addText(slide, {
      name: `${name}-item-${index + 1}`,
      text: item,
      left: left + 24,
      top: top + index * gap,
      width: width - 24,
      height: gap - 6,
      fontSize,
      color,
      verticalAlignment: "middle",
    });
  });
}

function createDeck() {
  const presentation = Presentation.create({ slideSize: SLIDE });

  // 1. Cover — Codex Grid sparse title hierarchy.
  {
    const slide = presentation.slides.add();
    slide.background.fill = COLORS.canvas;
    addText(slide, {
      name: "cover-eyebrow",
      text: "20 分钟内部训练 · 教学合成",
      left: 42,
      top: 42,
      width: 430,
      height: 32,
      fontSize: 18,
      bold: true,
      color: COLORS.accentStrong,
    });
    addText(slide, {
      name: "cover-title",
      text: "把 AI 办公产物\n交给下一位审阅者",
      left: 42,
      top: 166,
      width: 940,
      height: 210,
      fontSize: 66,
      bold: true,
      verticalAlignment: "middle",
    });
    addRule(slide, {
      name: "cover-accent-rule",
      left: 42,
      top: 438,
      width: 600,
      color: COLORS.accentStrong,
      weight: 4,
    });
    addText(slide, {
      name: "cover-subtitle",
      text: "内容先行 · 版式聚焦 · 视觉复核",
      left: 42,
      top: 472,
      width: 760,
      height: 58,
      fontSize: 28,
      color: COLORS.muted,
    });
    addFooter(slide, 1);
    addNotes(slide, [
      "开场提问：你收到过“文件已经生成，但不知道能不能用”的材料吗？",
      "今天不教动画和装饰，先解决交付可信度。",
    ], [
      "input/01-task-brief.md",
      "input/03-course-outline.md",
    ]);
  }

  // 2. Comparison — paired narrative.
  {
    const slide = presentation.slides.add();
    slide.background.fill = COLORS.canvas;
    addSlideTitle(slide, 2, "漂亮文件仍可能无法交付", "问题");
    addPanel(slide, {
      name: "appearance-panel",
      left: 42,
      top: 174,
      width: 560,
      height: 410,
      fill: COLORS.panel2,
      line: COLORS.rule,
    });
    addPanel(slide, {
      name: "handoff-panel",
      left: 638,
      top: 174,
      width: 600,
      height: 410,
      fill: COLORS.accentSoft,
      line: COLORS.accent,
    });
    addText(slide, {
      name: "appearance-title",
      text: "看起来完成",
      left: 76,
      top: 208,
      width: 470,
      height: 44,
      fontSize: 30,
      bold: true,
    });
    addBulletList(slide, {
      name: "appearance-list",
      items: ["页面齐全", "颜色统一", "数字很多", "文件能打开"],
      left: 78,
      top: 276,
      width: 470,
      fontSize: 23,
      gap: 62,
    });
    addText(slide, {
      name: "handoff-title",
      text: "可以交付",
      left: 674,
      top: 208,
      width: 500,
      height: 44,
      fontSize: 30,
      bold: true,
      color: COLORS.accentStrong,
    });
    addBulletList(slide, {
      name: "handoff-list",
      items: ["关键事实有来源", "待确认项没有补猜", "结构与视觉可复核", "下一位知道谁来决定"],
      left: 676,
      top: 276,
      width: 500,
      fontSize: 23,
      gap: 62,
    });
    addFooter(slide, 2);
    addNotes(slide, [
      "让学员先只看左列，再揭示右列。",
      "强调：外观是交付的一部分，不是全部。",
    ], ["input/02-source-article.md"]);
  }

  // 3. Timeline — connectors first, then nodes.
  {
    const slide = presentation.slides.add();
    slide.background.fill = COLORS.canvas;
    addSlideTitle(slide, 3, "三轮工作，把不同问题分开解决", "方法");
    addRule(slide, {
      name: "three-pass-line",
      left: 143,
      top: 342,
      width: 991,
      color: COLORS.ink,
      weight: 2,
    });
    const stages = [
      { x: 126, label: "第一轮", title: "内容", body: "受众、问题、结论、来源、边界" },
      { x: 484, label: "第二轮", title: "版式", body: "一页一件事、层级、对齐、留白" },
      { x: 842, label: "第三轮", title: "视觉", body: "数据、裁切、重叠、颜色、投影" },
    ];
    stages.forEach((stage, index) => {
      slide.shapes.add({
        geometry: "ellipse",
        name: `stage-node-${index + 1}`,
        position: { left: stage.x, top: 325, width: 34, height: 34 },
        fill: index === 0 ? COLORS.accentStrong : COLORS.ink,
        line: { style: "solid", fill: COLORS.canvas, width: 3 },
      });
      addText(slide, {
        name: `stage-label-${index + 1}`,
        text: stage.label,
        left: stage.x - 2,
        top: 270,
        width: 180,
        height: 32,
        fontSize: 18,
        bold: true,
        color: COLORS.muted,
      });
      addText(slide, {
        name: `stage-title-${index + 1}`,
        text: stage.title,
        left: stage.x - 2,
        top: 392,
        width: 250,
        height: 54,
        fontSize: 36,
        bold: true,
      });
      addText(slide, {
        name: `stage-body-${index + 1}`,
        text: stage.body,
        left: stage.x - 2,
        top: 458,
        width: 286,
        height: 90,
        fontSize: 21,
        color: COLORS.muted,
      });
    });
    addFooter(slide, 3);
    addNotes(slide, [
      "解释顺序：内容没定时不要先挑配图；版式没稳时不要先做动画。",
      "三轮可以循环，但每次只解决一类问题。",
    ], [
      "input/02-source-article.md",
      "input/03-course-outline.md",
    ]);
  }

  // 4. Content pass — evidence to bounded claim.
  {
    const slide = presentation.slides.add();
    slide.background.fill = COLORS.canvas;
    addSlideTitle(slide, 4, "内容轮只回答：这一页要让人相信什么", "第一轮");
    addPanel(slide, {
      name: "source-field",
      left: 42,
      top: 178,
      width: 350,
      height: 388,
      fill: COLORS.panel2,
      line: COLORS.rule,
    });
    addPanel(slide, {
      name: "claim-field",
      left: 452,
      top: 178,
      width: 350,
      height: 388,
      fill: COLORS.accentSoft,
      line: COLORS.accent,
    });
    addPanel(slide, {
      name: "boundary-field",
      left: 862,
      top: 178,
      width: 376,
      height: 388,
      fill: COLORS.panel2,
      line: COLORS.rule,
    });
    [
      ["来源", "原文、数据、决定\n先确认身份与状态", 42],
      ["主张", "事实与判断分开\n只写来源支持的强度", 452],
      ["边界", "待确认、不能外推\n谁来采用与批准", 862],
    ].forEach(([title, body, left], index) => {
      addText(slide, {
        name: `content-pass-title-${index + 1}`,
        text: title,
        left: left + 30,
        top: 220,
        width: 280,
        height: 50,
        fontSize: 32,
        bold: true,
        color: index === 1 ? COLORS.accentStrong : COLORS.ink,
      });
      addText(slide, {
        name: `content-pass-body-${index + 1}`,
        text: body,
        left: left + 30,
        top: 302,
        width: index === 2 ? 316 : 290,
        height: 132,
        fontSize: 23,
        color: COLORS.muted,
      });
    });
    addText(slide, {
      name: "content-pass-reminder",
      text: "缺来源的数字、因果、负责人或日期：删除、降级，或标记待确认。",
      left: 42,
      top: 590,
      width: 1080,
      height: 40,
      fontSize: 22,
      bold: true,
      color: COLORS.warning,
    });
    addFooter(slide, 4);
    addNotes(slide, [
      "举例：会议里说“可以由小李做”不等于已经指派给小李。",
      "请学员说出最近一次材料中最难确认的字段。",
    ], ["input/02-source-article.md"]);
  }

  // 5. Layout pass — crowded versus focused.
  {
    const slide = presentation.slides.add();
    slide.background.fill = COLORS.canvas;
    addSlideTitle(slide, 5, "版式轮的第一条规则：一页只做一件事", "第二轮");
    addText(slide, {
      name: "crowded-label",
      text: "拥挤页：把文章机械分段",
      left: 42,
      top: 150,
      width: 530,
      height: 36,
      fontSize: 24,
      bold: true,
      color: COLORS.warning,
    });
    addPanel(slide, {
      name: "crowded-page",
      left: 42,
      top: 202,
      width: 540,
      height: 390,
      fill: COLORS.panel2,
      line: COLORS.rule,
    });
    addText(slide, {
      name: "crowded-title",
      text: "AI 办公材料的背景、方法、数据、建议与行动",
      left: 70,
      top: 226,
      width: 478,
      height: 56,
      fontSize: 20,
      bold: true,
    });
    addText(slide, {
      name: "crowded-copy",
      text: "背景：为什么要做\n问题：材料很多但来源混乱\n数据：五个数字、三张表、四种口径\n方法：输入、内容、结构、视觉\n建议：统一模板、建立流程、加强培训\n行动：负责人、日期、预算、审批\n限制：样本、版权、权限、外发",
      left: 70,
      top: 302,
      width: 478,
      height: 250,
      fontSize: 17,
      color: COLORS.muted,
    });
    addText(slide, {
      name: "focused-label",
      text: "聚焦页：标题给判断，证据只保留三条",
      left: 638,
      top: 150,
      width: 600,
      height: 36,
      fontSize: 24,
      bold: true,
      color: COLORS.accentStrong,
    });
    addPanel(slide, {
      name: "focused-page",
      left: 638,
      top: 202,
      width: 600,
      height: 390,
      fill: COLORS.accentSoft,
      line: COLORS.accent,
    });
    addText(slide, {
      name: "focused-title",
      text: "先做能审的 PPT，\n再做漂亮的 PPT",
      left: 674,
      top: 236,
      width: 520,
      height: 112,
      fontSize: 38,
      bold: true,
    });
    addBulletList(slide, {
      name: "focused-support",
      items: ["关键事实能回到来源", "待确认项不被补猜", "逐页渲染后再交付"],
      left: 678,
      top: 388,
      width: 500,
      fontSize: 23,
      gap: 58,
    });
    addFooter(slide, 5);
    addNotes(slide, [
      "让学员比较两侧，先说自己会看哪里。",
      "删文字优先于缩字号；细节移到备注或附录。",
    ], [
      "input/02-source-article.md",
      "input/04-delivery-rules.md",
    ]);
  }

  // 6. Visual and structural checks — evidence table.
  {
    const slide = presentation.slides.add();
    slide.background.fill = COLORS.canvas;
    addSlideTitle(slide, 6, "第三轮用检查表，不用“我觉得挺好”", "第三轮");
    addText(slide, {
      name: "check-intro",
      text: "每项都要有观察对象、失败信号和通过标准。",
      left: 42,
      top: 132,
      width: 900,
      height: 40,
      fontSize: 23,
      color: COLORS.muted,
    });
    const table = slide.tables.add({
      rows: 6,
      columns: 4,
      left: 42,
      top: 200,
      width: 1196,
      height: 400,
      columnWidths: [180, 350, 330, 336],
      values: [
        ["检查", "看什么", "失败信号", "通过标准"],
        ["来源", "数字、图表、图片、引语", "找不到原页或字段", "备注可回到输入"],
        ["结论", "标题与证据强度", "把相关写成因果", "限定词与反证保留"],
        ["层级", "标题、正文、附录", "一页多个主任务", "30 秒能复述主张"],
        ["视觉", "裁切、重叠、颜色、投影", "结构通过但页面不可读", "8/8 逐页通过"],
        ["人工边界", "采用、发送、模板、版权", "生成即视为批准", "责任人明确确认"],
      ],
    });
    table.borders.assign({ style: "solid", fill: COLORS.rule, width: 1 });
    table.cells.block({ row: 0, column: 0, rowCount: 1, columnCount: 4 }).assign({
      fill: COLORS.ink,
      textStyle: { fontSize: 18, bold: true, color: COLORS.canvas, typeface: FONT },
      margins: { top: 9, right: 9, bottom: 9, left: 9 },
    });
    table.cells.block({ row: 1, column: 0, rowCount: 5, columnCount: 4 }).assign({
      textStyle: { fontSize: 17, color: COLORS.ink, typeface: FONT },
      margins: { top: 8, right: 9, bottom: 8, left: 9 },
    });
    table.cells.block({ row: 1, column: 0, rowCount: 5, columnCount: 1 }).assign({
      fill: COLORS.accentSoft,
      textStyle: { fontSize: 18, bold: true, color: COLORS.ink, typeface: FONT },
    });
    addFooter(slide, 6);
    addNotes(slide, [
      "逐行讲前两项，后三项让学员自己判断。",
      "提醒：视觉通过不替代版权、业务或外发批准。",
    ], [
      "input/02-source-article.md",
      "input/04-delivery-rules.md",
    ]);
  }

  // 7. Exercise — three-card sequence.
  {
    const slide = presentation.slides.add();
    slide.background.fill = COLORS.canvas;
    addSlideTitle(slide, 7, "练习：把拥挤页改成能审的一页", "应用");
    addRule(slide, {
      name: "exercise-line",
      left: 112,
      top: 566,
      width: 1040,
      color: COLORS.ink,
      weight: 1,
    });
    const exercises = [
      { x: 42, step: "01", title: "写唯一任务", body: "这页要让读者理解、相信或决定什么？" },
      { x: 452, step: "02", title: "保留三条", body: "只留支持主张的证据，细节移到备注。" },
      { x: 862, step: "03", title: "标出待确认", body: "无来源图表、负责人、日期和批准状态。" },
    ];
    exercises.forEach((item, index) => {
      addPanel(slide, {
        name: `exercise-panel-${index + 1}`,
        left: item.x,
        top: 180,
        width: 376,
        height: 342,
        fill: index === 1 ? COLORS.accentSoft : COLORS.panel2,
        line: index === 1 ? COLORS.accent : COLORS.rule,
      });
      addText(slide, {
        name: `exercise-step-${index + 1}`,
        text: item.step,
        left: item.x + 30,
        top: 214,
        width: 80,
        height: 48,
        fontSize: 30,
        bold: true,
        color: COLORS.accentStrong,
      });
      addText(slide, {
        name: `exercise-title-${index + 1}`,
        text: item.title,
        left: item.x + 30,
        top: 292,
        width: 310,
        height: 54,
        fontSize: 30,
        bold: true,
      });
      addText(slide, {
        name: `exercise-body-${index + 1}`,
        text: item.body,
        left: item.x + 30,
        top: 374,
        width: 310,
        height: 108,
        fontSize: 22,
        color: COLORS.muted,
      });
      slide.shapes.add({
        geometry: "ellipse",
        name: `exercise-node-${index + 1}`,
        position: { left: item.x + 2, top: 552, width: 28, height: 28 },
        fill: index === 1 ? COLORS.accentStrong : COLORS.ink,
        line: { style: "solid", fill: COLORS.canvas, width: 2 },
      });
    });
    addFooter(slide, 7);
    addNotes(slide, [
      "给学员 3 分钟。先改内容，不做美化。",
      "复盘问题：你删掉了什么？哪些仍需要人确认？",
    ], ["input/03-course-outline.md"]);
  }

  // 8. Close — resolves the opening.
  {
    const slide = presentation.slides.add();
    slide.background.fill = COLORS.canvas;
    addText(slide, {
      name: "close-eyebrow",
      text: "交付规则",
      left: 42,
      top: 44,
      width: 220,
      height: 30,
      fontSize: 18,
      bold: true,
      color: COLORS.accentStrong,
    });
    addText(slide, {
      name: "close-title",
      text: "先做能审的 PPT，\n再做漂亮的 PPT",
      left: 42,
      top: 178,
      width: 980,
      height: 210,
      fontSize: 64,
      bold: true,
      verticalAlignment: "middle",
    });
    addText(slide, {
      name: "close-actions",
      text: "内容：来源与边界\n版式：一页一件事\n视觉：逐页渲染再交付",
      left: 42,
      top: 486,
      width: 620,
      height: 132,
      fontSize: 27,
      color: COLORS.muted,
    });
    addFooter(slide, 8);
    addNotes(slide, [
      "请学员用一句话复述三轮方法。",
      "收尾：真正的完成，是下一位审阅者知道如何复核和由谁决定。",
    ], [
      "input/02-source-article.md",
      "input/03-course-outline.md",
    ]);
  }

  return presentation;
}

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  await fs.mkdir(RENDER_DIR, { recursive: true });
  await fs.mkdir(LAYOUT_DIR, { recursive: true });

  const presentation = createDeck();
  const slideSummaries = [];

  for (const [index, slide] of presentation.slides.items.entries()) {
    const stem = `slide-${String(index + 1).padStart(2, "0")}`;
    const png = await presentation.export({ slide, format: "png", scale: 1.5 });
    await writeBlob(path.join(RENDER_DIR, `${stem}.png`), png);

    const layout = await slide.export({ format: "layout" });
    await fs.writeFile(path.join(LAYOUT_DIR, `${stem}.layout.json`), await layout.text());

    slideSummaries.push({
      slide: index + 1,
      notesVisible: slide.speakerNotes.isVisible(),
    });
  }

  const montage = await presentation.export({
    format: "webp",
    montage: true,
    scale: 1,
  });
  await writeBlob(path.join(EVIDENCE_DIR, "montage.webp"), montage);

  const inspect = await presentation.inspect({
    kind: "slide,textbox,shape,table,notes",
    maxChars: 100000,
  });
  await fs.writeFile(path.join(EVIDENCE_DIR, "deck-inspect.ndjson"), inspect.ndjson);

  const notesInspect = await presentation.inspect({
    kind: "notes",
    search: "[Sources]",
    maxChars: 30000,
  });
  await fs.writeFile(path.join(EVIDENCE_DIR, "notes-inspect.ndjson"), notesInspect.ndjson);

  const pptx = await PresentationFile.exportPptx(presentation);
  await pptx.save(FINAL_PPTX);

  await fs.writeFile(
    path.join(EVIDENCE_DIR, "build-report.json"),
    JSON.stringify({
      generated_at: "2026-07-29",
      output: path.relative(ROOT, FINAL_PPTX),
      slide_count: presentation.slides.items.length,
      rendered_slides: slideSummaries.length,
      notes_with_sources_expected: slideSummaries.length,
      slide_summaries: slideSummaries,
      external_assets: 0,
      slide_size: SLIDE,
    }, null, 2),
  );

  console.log(`PPTX=${FINAL_PPTX}`);
  console.log(`SLIDES=${presentation.slides.items.length}`);
  console.log(`RENDERED=${slideSummaries.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
