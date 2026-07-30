#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FileBlob, SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.P06_ROOT ? path.resolve(process.env.P06_ROOT) : path.resolve(scriptDir, "..");
const inputDir = path.join(root, "input");
const evidenceDir = path.join(root, "evidence");
const renderDir = path.join(evidenceDir, "rendered");
const threadId = "019fa8a5-6bf1-71f2-9243-d248f5a21eff";
const outputDir = path.join(root, "outputs", threadId);
const outputPath = path.join(outputDir, "星河零售-2026Q1销售经营看板.xlsx");

await fs.mkdir(renderDir, { recursive: true });
await fs.mkdir(outputDir, { recursive: true });

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  return lines.map((line) => line.split(","));
}

function numberOrNull(value) {
  if (value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : value;
}

const rawCsv = parseCsv(await fs.readFile(path.join(inputDir, "02-raw-sales.csv"), "utf8"));
const ruleCsv = parseCsv(await fs.readFile(path.join(inputDir, "03-cleaning-rules.csv"), "utf8"));
const decisionCsv = parseCsv(await fs.readFile(path.join(inputDir, "04-row-decisions.csv"), "utf8"));
const dictionaryCsv = parseCsv(await fs.readFile(path.join(inputDir, "05-data-dictionary.csv"), "utf8"));
const targetCsv = parseCsv(await fs.readFile(path.join(inputDir, "06-monthly-targets.csv"), "utf8"));

const rawHeaders = rawCsv[0];
const rawRows = rawCsv.slice(1).map((row) =>
  row.map((value, index) => ([0, 6, 7, 8].includes(index) ? numberOrNull(value) : value)),
);
const ruleRows = ruleCsv.slice(1);
const decisionRows = decisionCsv.slice(1).map((row) => [Number(row[0]), row[1], row[2], row[3]]);
const dictionaryRows = dictionaryCsv.slice(1);
const targetRows = targetCsv.slice(1).map((row) => [row[0], Number(row[1])]);

const includedSourceRows = decisionRows.filter((row) => row[1] === "INCLUDE").map((row) => row[0]);
const reviewSourceRows = decisionRows.filter((row) => row[1] !== "INCLUDE").map((row) => row[0]);

function normalizeDate(raw) {
  if (raw === "01-08-2026") return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return new Date(`${raw}T00:00:00Z`);
  if (/^\d{4}\/\d{2}\/\d{2}$/.test(raw)) return new Date(`${raw.replaceAll("/", "-")}T00:00:00Z`);
  const zh = raw.match(/^(\d{4})年(\d{2})月(\d{2})日$/);
  if (zh) return new Date(`${zh[1]}-${zh[2]}-${zh[3]}T00:00:00Z`);
  return null;
}

function normalizeRegion(raw) {
  if (raw === "华 东" || raw === "东区") return "华东";
  if (raw === "西区") return "西部";
  return raw;
}

const normalizationRows = rawRows.map((row) => [row[0], normalizeDate(row[2]), normalizeRegion(row[3])]);

const workbook = Workbook.create();
const dashboard = workbook.worksheets.add("Dashboard");
const rawSheet = workbook.worksheets.add("Raw_Data");
const rulesSheet = workbook.worksheets.add("Rules");
const cleanSheet = workbook.worksheets.add("Clean_Data");
const reviewSheet = workbook.worksheets.add("Review_Queue");
const monthlySheet = workbook.worksheets.add("Monthly_Summary");
const regionSheet = workbook.worksheets.add("Region_Summary");
const checksSheet = workbook.worksheets.add("Checks");

const colors = {
  navy: "#17324D",
  blue: "#2563EB",
  teal: "#0F766E",
  cyan: "#DDF3F1",
  lightBlue: "#EAF2FF",
  lightGray: "#F3F5F7",
  midGray: "#D9E0E6",
  text: "#203040",
  muted: "#5E6B78",
  green: "#DCFCE7",
  greenText: "#166534",
  red: "#FEE2E2",
  redText: "#991B1B",
  amber: "#FEF3C7",
  amberText: "#92400E",
  white: "#FFFFFF",
};

function setTitle(sheet, range, title, subtitle) {
  sheet.getRange(range).merge();
  const first = range.split(":")[0];
  sheet.getRange(first).values = [[title]];
  sheet.getRange(range).format = {
    fill: colors.navy,
    font: { bold: true, color: colors.white, size: 18 },
    verticalAlignment: "center",
    horizontalAlignment: "left",
  };
  const row = Number(first.match(/\d+/)[0]) + 2;
  const startCol = first.match(/[A-Z]+/)[0];
  const endCol = range.split(":")[1].match(/[A-Z]+/)[0];
  const subtitleRange = `${startCol}${row}:${endCol}${row}`;
  sheet.getRange(subtitleRange).merge();
  sheet.getRange(`${startCol}${row}`).values = [[subtitle]];
  sheet.getRange(subtitleRange).format = {
    fill: colors.lightBlue,
    font: { color: colors.muted, italic: true, size: 10 },
    verticalAlignment: "center",
  };
}

function styleHeader(range) {
  range.format = {
    fill: colors.teal,
    font: { bold: true, color: colors.white, size: 10 },
    verticalAlignment: "center",
    horizontalAlignment: "center",
    wrapText: true,
    borders: { preset: "inside", style: "thin", color: colors.midGray },
  };
}

function styleBody(range) {
  range.format = {
    font: { color: colors.text, size: 10 },
    verticalAlignment: "center",
    borders: {
      insideHorizontal: { style: "thin", color: colors.midGray },
      insideVertical: { style: "thin", color: colors.midGray },
    },
  };
}

function setWidth(sheet, range, width) {
  sheet.getRange(range).format.columnWidth = width;
}

for (const sheet of [dashboard, rawSheet, rulesSheet, cleanSheet, reviewSheet, monthlySheet, regionSheet, checksSheet]) {
  sheet.showGridLines = false;
}

// Raw data
setTitle(
  rawSheet,
  "A1:J2",
  "Raw_Data｜原始销售数据",
  "教学合成；30 行原始记录只读保留。日期、地区、重复、缺价、状态和退货问题在 Rules 中处理。",
);
rawSheet.getRange("A5:J5").values = [rawHeaders];
rawSheet.getRange("A6:J35").values = rawRows;
styleHeader(rawSheet.getRange("A5:J5"));
styleBody(rawSheet.getRange("A6:J35"));
rawSheet.getRange("A6:A35").format.numberFormat = "0";
rawSheet.getRange("G6:G35").format.numberFormat = "0";
rawSheet.getRange("H6:H35").format.numberFormat = "#,##0";
rawSheet.getRange("I6:I35").format.numberFormat = "0.0%";
rawSheet.getRange("A5:J35").format.rowHeight = 22;
rawSheet.freezePanes.freezeRows(5);
rawSheet.tables.add("A5:J35", true, "RawSalesTable").style = "TableStyleMedium2";
setWidth(rawSheet, "A1:A35", 10);
setWidth(rawSheet, "B1:B35", 16);
setWidth(rawSheet, "C1:C35", 18);
setWidth(rawSheet, "D1:D35", 12);
setWidth(rawSheet, "E1:F35", 14);
setWidth(rawSheet, "G1:I35", 12);
setWidth(rawSheet, "J1:J35", 12);
rawSheet.getRange("H6:H35").conditionalFormats.add("containsBlanks", {
  format: { fill: colors.red, font: { color: colors.redText } },
});
rawSheet.getRange("J6:J35").conditionalFormats.add("containsText", {
  text: "待定",
  format: { fill: colors.amber, font: { color: colors.amberText } },
});
rawSheet.getRange("G6:G35").conditionalFormats.add("cellIs", {
  operator: "lessThan",
  formula: 0,
  format: { fill: colors.lightBlue, font: { color: colors.blue } },
});

// Rules, data dictionary, normalization map, and row decisions
setTitle(
  rulesSheet,
  "A1:O2",
  "Rules｜清洗规则、字段口径与逐行决定",
  "黄色区域是经任务书确认的可编辑输入；改变规则或逐行决定后必须重新验收全部汇总。",
);
rulesSheet.getRange("A5:F5").values = [ruleCsv[0]];
rulesSheet.getRange(`A6:F${5 + ruleRows.length}`).values = ruleRows;
styleHeader(rulesSheet.getRange("A5:F5"));
styleBody(rulesSheet.getRange(`A6:F${5 + ruleRows.length}`));
rulesSheet.getRange(`A6:F${5 + ruleRows.length}`).format.fill = colors.amber;
rulesSheet.tables.add(`A5:F${5 + ruleRows.length}`, true, "CleaningRulesTable").style = "TableStyleMedium4";

rulesSheet.getRange("A15:E15").values = [dictionaryCsv[0]];
rulesSheet.getRange(`A16:E${15 + dictionaryRows.length}`).values = dictionaryRows;
styleHeader(rulesSheet.getRange("A15:E15"));
styleBody(rulesSheet.getRange(`A16:E${15 + dictionaryRows.length}`));
rulesSheet.tables.add(`A15:E${15 + dictionaryRows.length}`, true, "DataDictionaryTable").style = "TableStyleMedium2";

rulesSheet.getRange("H5:J5").values = [["source_row", "normalized_date", "normalized_region"]];
rulesSheet.getRange("H6:J35").values = normalizationRows;
styleHeader(rulesSheet.getRange("H5:J5"));
styleBody(rulesSheet.getRange("H6:J35"));
rulesSheet.getRange("I6:I35").format.numberFormat = "yyyy-mm-dd";
rulesSheet.getRange("H6:J35").format.fill = colors.amber;
rulesSheet.tables.add("H5:J35", true, "NormalizationMapTable").style = "TableStyleMedium4";

rulesSheet.getRange("L5:O5").values = [decisionCsv[0]];
rulesSheet.getRange("L6:O35").values = decisionRows;
styleHeader(rulesSheet.getRange("L5:O5"));
styleBody(rulesSheet.getRange("L6:O35"));
rulesSheet.getRange("L6:O35").format.fill = colors.amber;
rulesSheet.tables.add("L5:O35", true, "RowDecisionsTable").style = "TableStyleMedium4";
rulesSheet.getRange("M6:M35").conditionalFormats.add("containsText", {
  text: "REVIEW",
  format: { fill: colors.red, font: { color: colors.redText } },
});
rulesSheet.getRange("M6:M35").conditionalFormats.add("containsText", {
  text: "EXCLUDE",
  format: { fill: colors.lightGray, font: { color: colors.muted } },
});
rulesSheet.freezePanes.freezeRows(5);
setWidth(rulesSheet, "A1:A35", 10);
setWidth(rulesSheet, "B1:B35", 18);
setWidth(rulesSheet, "C1:E35", 30);
setWidth(rulesSheet, "F1:F35", 12);
setWidth(rulesSheet, "H1:H35", 10);
setWidth(rulesSheet, "I1:I35", 15);
setWidth(rulesSheet, "J1:J35", 14);
setWidth(rulesSheet, "L1:L35", 10);
setWidth(rulesSheet, "M1:M35", 20);
setWidth(rulesSheet, "N1:N35", 30);
setWidth(rulesSheet, "O1:O35", 10);

// Clean data: only source_row is a hardcoded selection; all other fields are formulas.
setTitle(
  cleanSheet,
  "A1:L2",
  "Clean_Data｜清洗后明细",
  "26 行纳入记录。A 列来自逐行决定，其余字段均由 Raw_Data 与 Rules 公式取得；净销售额不硬编码。",
);
const cleanHeaders = [
  "source_row",
  "order_id",
  "order_date",
  "month",
  "region",
  "channel",
  "product",
  "quantity",
  "unit_price",
  "discount",
  "net_sales",
  "status",
];
cleanSheet.getRange("A5:L5").values = [cleanHeaders];
cleanSheet.getRange(`A6:A${5 + includedSourceRows.length}`).values = includedSourceRows.map((value) => [value]);
const firstCleanFormulaRow = [
  "=INDEX('Raw_Data'!$B$6:$B$35,$A6)",
  "=INDEX('Rules'!$I$6:$I$35,$A6)",
  '=TEXT(C6,"yyyy-mm")',
  "=INDEX('Rules'!$J$6:$J$35,$A6)",
  "=INDEX('Raw_Data'!$E$6:$E$35,$A6)",
  "=INDEX('Raw_Data'!$F$6:$F$35,$A6)",
  "=INDEX('Raw_Data'!$G$6:$G$35,$A6)",
  "=INDEX('Raw_Data'!$H$6:$H$35,$A6)",
  "=INDEX('Raw_Data'!$I$6:$I$35,$A6)",
  "=H6*I6*(1-J6)",
  "=INDEX('Raw_Data'!$J$6:$J$35,$A6)",
];
cleanSheet.getRange("B6:L6").formulas = [firstCleanFormulaRow];
cleanSheet.getRange(`B6:L${5 + includedSourceRows.length}`).fillDown();
styleHeader(cleanSheet.getRange("A5:L5"));
styleBody(cleanSheet.getRange(`A6:L${5 + includedSourceRows.length}`));
cleanSheet.getRange(`C6:C${5 + includedSourceRows.length}`).format.numberFormat = "yyyy-mm-dd";
cleanSheet.getRange(`H6:H${5 + includedSourceRows.length}`).format.numberFormat = "0";
cleanSheet.getRange(`I6:I${5 + includedSourceRows.length}`).format.numberFormat = "#,##0";
cleanSheet.getRange(`J6:J${5 + includedSourceRows.length}`).format.numberFormat = "0.0%";
cleanSheet.getRange(`K6:K${5 + includedSourceRows.length}`).format.numberFormat = "¥#,##0;[Red](¥#,##0);-";
cleanSheet.getRange(`K6:K${5 + includedSourceRows.length}`).conditionalFormats.add("cellIs", {
  operator: "lessThan",
  formula: 0,
  format: { fill: colors.lightBlue, font: { color: colors.blue, bold: true } },
});
cleanSheet.tables.add(`A5:L${5 + includedSourceRows.length}`, true, "CleanSalesTable").style = "TableStyleMedium2";
cleanSheet.freezePanes.freezeRows(5);
setWidth(cleanSheet, "A1:A31", 10);
setWidth(cleanSheet, "B1:B31", 16);
setWidth(cleanSheet, "C1:D31", 14);
setWidth(cleanSheet, "E1:G31", 14);
setWidth(cleanSheet, "H1:J31", 12);
setWidth(cleanSheet, "K1:K31", 16);
setWidth(cleanSheet, "L1:L31", 12);

// Review queue
setTitle(
  reviewSheet,
  "A1:G2",
  "Review_Queue｜人工复核与排除队列",
  "3 行需人工复核、1 行为完全重复排除。这里不补猜日期、价格或状态。",
);
reviewSheet.getRange("A5:G5").values = [[
  "source_row",
  "order_id",
  "order_date_raw",
  "decision",
  "reason",
  "rule_id",
  "next_action",
]];
reviewSheet.getRange("A6:A9").values = reviewSourceRows.map((value) => [value]);
reviewSheet.getRange("B6").formulas = [["=INDEX('Raw_Data'!$B$6:$B$35,$A6)"]];
reviewSheet.getRange("B6:B9").fillDown();
reviewSheet.getRange("C6").formulas = [["=INDEX('Raw_Data'!$C$6:$C$35,$A6)"]];
reviewSheet.getRange("C6:C9").fillDown();
reviewSheet.getRange("D6").formulas = [["=INDEX('Rules'!$M$6:$M$35,$A6)"]];
reviewSheet.getRange("D6:D9").fillDown();
reviewSheet.getRange("E6").formulas = [["=INDEX('Rules'!$N$6:$N$35,$A6)"]];
reviewSheet.getRange("E6:E9").fillDown();
reviewSheet.getRange("F6").formulas = [["=INDEX('Rules'!$O$6:$O$35,$A6)"]];
reviewSheet.getRange("F6:F9").fillDown();
reviewSheet.getRange("G6:G9").values = [
  ["由数据所有者确认日期含义"],
  ["保留首行，不进入看板"],
  ["由订单系统补充批准单价"],
  ["由业务负责人确认是否成交"],
];
styleHeader(reviewSheet.getRange("A5:G5"));
styleBody(reviewSheet.getRange("A6:G9"));
reviewSheet.getRange("D6:D9").conditionalFormats.add("containsText", {
  text: "REVIEW",
  format: { fill: colors.red, font: { color: colors.redText, bold: true } },
});
reviewSheet.getRange("D6:D9").conditionalFormats.add("containsText", {
  text: "EXCLUDE",
  format: { fill: colors.lightGray, font: { color: colors.muted } },
});
reviewSheet.tables.add("A5:G9", true, "ReviewQueueTable").style = "TableStyleMedium4";
setWidth(reviewSheet, "A1:A9", 10);
setWidth(reviewSheet, "B1:B9", 16);
setWidth(reviewSheet, "C1:C9", 18);
setWidth(reviewSheet, "D1:D9", 20);
setWidth(reviewSheet, "E1:E9", 34);
setWidth(reviewSheet, "F1:F9", 10);
setWidth(reviewSheet, "G1:G9", 32);

// Monthly summary
setTitle(
  monthlySheet,
  "A1:H2",
  "Monthly_Summary｜月度经营汇总",
  "实际、目标、差异、达成率、订单数、数量与退货影响均由 Clean_Data 公式计算。",
);
monthlySheet.getRange("A5:H5").values = [[
  "month",
  "actual_net_sales",
  "target_net_sales",
  "variance",
  "attainment",
  "orders",
  "units",
  "returns",
]];
monthlySheet.getRange("A6:A8").values = targetRows.map((row) => [row[0]]);
monthlySheet.getRange("C6:C8").values = targetRows.map((row) => [row[1]]);
monthlySheet.getRange("B6").formulas = [[
  "=SUMIF('Clean_Data'!$D$6:$D$31,A6,'Clean_Data'!$K$6:$K$31)",
]];
monthlySheet.getRange("B6:B8").fillDown();
monthlySheet.getRange("D6").formulas = [["=B6-C6"]];
monthlySheet.getRange("D6:D8").fillDown();
monthlySheet.getRange("E6").formulas = [["=IF(C6=0,\"\",B6/C6)"]];
monthlySheet.getRange("E6:E8").fillDown();
monthlySheet.getRange("F6").formulas = [["=COUNTIF('Clean_Data'!$D$6:$D$31,A6)"]];
monthlySheet.getRange("F6:F8").fillDown();
monthlySheet.getRange("G6").formulas = [[
  "=SUMIF('Clean_Data'!$D$6:$D$31,A6,'Clean_Data'!$H$6:$H$31)",
]];
monthlySheet.getRange("G6:G8").fillDown();
monthlySheet.getRange("H6").formulas = [[
  "=SUMIFS('Clean_Data'!$K$6:$K$31,'Clean_Data'!$D$6:$D$31,A6,'Clean_Data'!$K$6:$K$31,\"<0\")",
]];
monthlySheet.getRange("H6:H8").fillDown();
monthlySheet.getRange("A9:H9").values = [["Q1 合计", null, null, null, null, null, null, null]];
monthlySheet.getRange("B9").formulas = [["=SUM(B6:B8)"]];
monthlySheet.getRange("C9").formulas = [["=SUM(C6:C8)"]];
monthlySheet.getRange("D9").formulas = [["=B9-C9"]];
monthlySheet.getRange("E9").formulas = [["=IF(C9=0,\"\",B9/C9)"]];
monthlySheet.getRange("F9").formulas = [["=SUM(F6:F8)"]];
monthlySheet.getRange("G9").formulas = [["=SUM(G6:G8)"]];
monthlySheet.getRange("H9").formulas = [["=SUM(H6:H8)"]];
styleHeader(monthlySheet.getRange("A5:H5"));
styleBody(monthlySheet.getRange("A6:H9"));
monthlySheet.getRange("A9:H9").format = {
  fill: colors.lightBlue,
  font: { bold: true, color: colors.navy },
  borders: { preset: "doubleBottom", style: "thin", color: colors.navy },
};
monthlySheet.getRange("B6:D9").format.numberFormat = "¥#,##0;[Red](¥#,##0);-";
monthlySheet.getRange("E6:E9").format.numberFormat = "0.0%";
monthlySheet.getRange("F6:G9").format.numberFormat = "#,##0";
monthlySheet.getRange("H6:H9").format.numberFormat = "¥#,##0;[Red](¥#,##0);-";
monthlySheet.getRange("D6:D8").conditionalFormats.add("cellIs", {
  operator: "lessThan",
  formula: 0,
  format: { fill: colors.red, font: { color: colors.redText } },
});
monthlySheet.getRange("D6:D8").conditionalFormats.add("cellIs", {
  operator: "greaterThanOrEqual",
  formula: 0,
  format: { fill: colors.green, font: { color: colors.greenText } },
});
monthlySheet.tables.add("A5:H8", true, "MonthlySummaryTable").style = "TableStyleMedium2";
setWidth(monthlySheet, "A1:A9", 14);
setWidth(monthlySheet, "B1:D9", 18);
setWidth(monthlySheet, "E1:E9", 14);
setWidth(monthlySheet, "F1:G9", 12);
setWidth(monthlySheet, "H1:H9", 16);

// Region, channel, and product summaries
setTitle(
  regionSheet,
  "A1:L2",
  "Region_Summary｜地区、渠道与产品汇总",
  "三种切法都与 Clean_Data 对平；负销售额仍保留在对应地区、渠道和产品中。",
);
regionSheet.getRange("A5:C5").values = [["region", "net_sales", "share"]];
regionSheet.getRange("A6:A9").values = [["华东"], ["华南"], ["华北"], ["西部"]];
regionSheet.getRange("B6").formulas = [[
  "=SUMIF('Clean_Data'!$E$6:$E$31,A6,'Clean_Data'!$K$6:$K$31)",
]];
regionSheet.getRange("B6:B9").fillDown();
regionSheet.getRange("C6").formulas = [["=IF(SUM($B$6:$B$9)=0,\"\",B6/SUM($B$6:$B$9))"]];
regionSheet.getRange("C6:C9").fillDown();
styleHeader(regionSheet.getRange("A5:C5"));
styleBody(regionSheet.getRange("A6:C9"));
regionSheet.getRange("B6:B9").format.numberFormat = "¥#,##0";
regionSheet.getRange("C6:C9").format.numberFormat = "0.0%";
regionSheet.tables.add("A5:C9", true, "RegionSummaryTable").style = "TableStyleMedium2";

regionSheet.getRange("G5:H5").values = [["channel", "net_sales"]];
regionSheet.getRange("G6:G8").values = [["企业直销"], ["线上"], ["渠道"]];
regionSheet.getRange("H6").formulas = [[
  "=SUMIF('Clean_Data'!$F$6:$F$31,G6,'Clean_Data'!$K$6:$K$31)",
]];
regionSheet.getRange("H6:H8").fillDown();
styleHeader(regionSheet.getRange("G5:H5"));
styleBody(regionSheet.getRange("G6:H8"));
regionSheet.getRange("H6:H8").format.numberFormat = "¥#,##0";
regionSheet.tables.add("G5:H8", true, "ChannelSummaryTable").style = "TableStyleMedium2";

regionSheet.getRange("K5:L5").values = [["product", "net_sales"]];
regionSheet.getRange("K6:K8").values = [["基础版"], ["标准版"], ["专业版"]];
regionSheet.getRange("L6").formulas = [[
  "=SUMIF('Clean_Data'!$G$6:$G$31,K6,'Clean_Data'!$K$6:$K$31)",
]];
regionSheet.getRange("L6:L8").fillDown();
styleHeader(regionSheet.getRange("K5:L5"));
styleBody(regionSheet.getRange("K6:L8"));
regionSheet.getRange("L6:L8").format.numberFormat = "¥#,##0";
regionSheet.tables.add("K5:L8", true, "ProductSummaryTable").style = "TableStyleMedium2";
setWidth(regionSheet, "A1:A9", 14);
setWidth(regionSheet, "B1:B9", 18);
setWidth(regionSheet, "C1:C9", 12);
setWidth(regionSheet, "G1:G9", 16);
setWidth(regionSheet, "H1:H9", 18);
setWidth(regionSheet, "K1:K9", 14);
setWidth(regionSheet, "L1:L9", 18);

// Checks
setTitle(
  checksSheet,
  "A1:D2",
  "Checks｜模型控制与对平",
  "PASS 只表示本案例的机械检查通过，不表示经营结论获准发布。",
);
checksSheet.getRange("A4").values = [["MODEL STATUS"]];
checksSheet.getRange("B4").formulas = [["=IF(COUNTIF(B7:B16,\"FAIL\")=0,\"PASS\",\"FAIL\")"]];
checksSheet.getRange("A4:B4").format = {
  fill: colors.navy,
  font: { bold: true, color: colors.white, size: 14 },
  borders: { preset: "outside", style: "medium", color: colors.navy },
};
checksSheet.getRange("B4").conditionalFormats.add("containsText", {
  text: "PASS",
  format: { fill: colors.green, font: { color: colors.greenText, bold: true } },
});
checksSheet.getRange("B4").conditionalFormats.add("containsText", {
  text: "FAIL",
  format: { fill: colors.red, font: { color: colors.redText, bold: true } },
});
checksSheet.getRange("A6:D6").values = [["check", "status", "delta_or_value", "where_to_fix"]];
const checkLabels = [
  ["原始行数 = 30", null, null, "Raw_Data"],
  ["逐行决定 = 30", null, null, "Rules"],
  ["纳入行数 = 26", null, null, "Rules / Clean_Data"],
  ["人工复核 = 3", null, null, "Rules / Review_Queue"],
  ["重复排除 = 1", null, null, "Rules / Review_Queue"],
  ["月度汇总对平", null, null, "Monthly_Summary"],
  ["地区汇总对平", null, null, "Region_Summary"],
  ["渠道汇总对平", null, null, "Region_Summary"],
  ["Q1 净销售额 = 146480", null, null, "Monthly_Summary"],
  ["退货影响 = -1600", null, null, "Clean_Data / Monthly_Summary"],
];
checksSheet.getRange("A7:D16").values = checkLabels;
const checkValueFormulas = [
  "=COUNTA('Raw_Data'!$A$6:$A$35)",
  "=COUNTA('Rules'!$L$6:$L$35)",
  "=COUNTIF('Rules'!$M$6:$M$35,\"INCLUDE\")",
  "=COUNTIF('Rules'!$M$6:$M$35,\"REVIEW\")",
  "=COUNTIF('Rules'!$M$6:$M$35,\"EXCLUDE_DUPLICATE\")",
  "=SUM('Monthly_Summary'!$B$6:$B$8)-SUM('Clean_Data'!$K$6:$K$31)",
  "=SUM('Region_Summary'!$B$6:$B$9)-SUM('Clean_Data'!$K$6:$K$31)",
  "=SUM('Region_Summary'!$H$6:$H$8)-SUM('Clean_Data'!$K$6:$K$31)",
  "='Monthly_Summary'!$B$9",
  "='Monthly_Summary'!$H$9",
];
checksSheet.getRange("C7:C16").formulas = checkValueFormulas.map((formula) => [formula]);
const expected = [30, 30, 26, 3, 1, 0, 0, 0, 146480, -1600];
checksSheet.getRange("B7:B16").formulas = expected.map((value, index) => [
  `=IF(C${7 + index}=${value},"PASS","FAIL")`,
]);
styleHeader(checksSheet.getRange("A6:D6"));
styleBody(checksSheet.getRange("A7:D16"));
checksSheet.getRange("B7:B16").conditionalFormats.add("containsText", {
  text: "PASS",
  format: { fill: colors.green, font: { color: colors.greenText } },
});
checksSheet.getRange("B7:B16").conditionalFormats.add("containsText", {
  text: "FAIL",
  format: { fill: colors.red, font: { color: colors.redText, bold: true } },
});
checksSheet.getRange("C7:C16").format.numberFormat = "#,##0;[Red](#,##0);-";
checksSheet.tables.add("A6:D16", true, "ChecksTable").style = "TableStyleMedium2";
setWidth(checksSheet, "A1:A16", 30);
setWidth(checksSheet, "B1:B16", 14);
setWidth(checksSheet, "C1:C16", 18);
setWidth(checksSheet, "D1:D16", 28);

// Dashboard
setTitle(
  dashboard,
  "A1:N2",
  "星河零售｜2026 Q1 销售经营看板",
  "教学合成｜版本 1.0｜数据截至 2026-03-31｜发布经营结论前由数据所有者确认",
);
const cards = [
  { range: "A5:C7", label: "Q1 净销售额", formula: "='Monthly_Summary'!$B$9", format: "¥#,##0" },
  { range: "E5:G7", label: "Q1 目标", formula: "='Monthly_Summary'!$C$9", format: "¥#,##0" },
  { range: "I5:K7", label: "目标差异", formula: "='Monthly_Summary'!$D$9", format: "¥#,##0;[Red](¥#,##0);-" },
  { range: "M5:N7", label: "达成率", formula: "='Monthly_Summary'!$E$9", format: "0.0%" },
  { range: "A9:C11", label: "纳入订单", formula: "='Monthly_Summary'!$F$9", format: "#,##0" },
  { range: "E9:G11", label: "净数量", formula: "='Monthly_Summary'!$G$9", format: "#,##0" },
  { range: "I9:K11", label: "退货影响", formula: "='Monthly_Summary'!$H$9", format: "¥#,##0;[Red](¥#,##0);-" },
  { range: "M9:N11", label: "模型状态", formula: "='Checks'!$B$4", format: "@" },
];
for (const card of cards) {
  dashboard.getRange(card.range).merge();
  const start = card.range.split(":")[0];
  dashboard.getRange(start).formulas = [[card.formula]];
  dashboard.getRange(card.range).format = {
    fill: colors.lightBlue,
    font: { bold: true, color: colors.navy, size: 16 },
    horizontalAlignment: "center",
    verticalAlignment: "center",
    borders: { preset: "outside", style: "thin", color: colors.midGray },
    numberFormat: card.format,
  };
  dashboard.getRange(card.range).format.numberFormat = card.format;
  const labelRow = Number(start.match(/\d+/)[0]) - 1;
  const startCol = start.match(/[A-Z]+/)[0];
  const endCol = card.range.split(":")[1].match(/[A-Z]+/)[0];
  dashboard.getRange(`${startCol}${labelRow}:${endCol}${labelRow}`).merge();
  dashboard.getRange(`${startCol}${labelRow}`).values = [[card.label]];
  dashboard.getRange(`${startCol}${labelRow}:${endCol}${labelRow}`).format = {
    fill: colors.navy,
    font: { bold: true, color: colors.white, size: 10 },
    horizontalAlignment: "center",
  };
}

const monthlyChart = dashboard.charts.add("line", {
  chartType: "line",
  title: "月度净销售额与目标（元）",
  hasLegend: true,
});
const actualSeries = monthlyChart.series.add("实际净销售额");
actualSeries.categoryFormula = "'Monthly_Summary'!$A$6:$A$8";
actualSeries.formula = "'Monthly_Summary'!$B$6:$B$8";
actualSeries.fill = colors.blue;
const targetSeries = monthlyChart.series.add("月度目标");
targetSeries.categoryFormula = "'Monthly_Summary'!$A$6:$A$8";
targetSeries.formula = "'Monthly_Summary'!$C$6:$C$8";
targetSeries.fill = colors.teal;
monthlyChart.titleTextStyle.fontSize = 12;
monthlyChart.yAxis = { numberFormatCode: "¥#,##0" };
monthlyChart.xAxis = { axisType: "textAxis" };
monthlyChart.setPosition("A14", "G29");

const regionChart = dashboard.charts.add("bar", {
  chartType: "bar",
  title: "地区净销售额（元）",
  hasLegend: false,
});
const regionSeries = regionChart.series.add("净销售额");
regionSeries.categoryFormula = "'Region_Summary'!$A$6:$A$9";
regionSeries.formula = "'Region_Summary'!$B$6:$B$9";
regionSeries.fill = colors.teal;
regionChart.titleTextStyle.fontSize = 12;
regionChart.yAxis = { numberFormatCode: "¥#,##0" };
regionChart.setPosition("H14", "N29");

dashboard.getRange("A31:E31").merge();
dashboard.getRange("A31").values = [["渠道净销售额（公式链接）"]];
dashboard.getRange("A31:E31").format = {
  fill: colors.navy,
  font: { bold: true, color: colors.white },
};
dashboard.getRange("A32:B32").values = [["渠道", "净销售额"]];
dashboard.getRange("A33:A35").formulas = [
  ["='Region_Summary'!G6"],
  ["='Region_Summary'!G7"],
  ["='Region_Summary'!G8"],
];
dashboard.getRange("B33:B35").formulas = [
  ["='Region_Summary'!H6"],
  ["='Region_Summary'!H7"],
  ["='Region_Summary'!H8"],
];
styleHeader(dashboard.getRange("A32:B32"));
styleBody(dashboard.getRange("A33:B35"));
dashboard.getRange("B33:B35").format.numberFormat = "¥#,##0";

dashboard.getRange("H31:N35").merge();
dashboard.getRange("H31").values = [[
  "结论边界\nQ1 净销售额高于合成目标，但只有 3 个月、没有同比或成本数据。\n华东贡献最高是描述，不证明团队、促销或市场原因。\n3 月包含 -1,600 元退货；3 条待复核记录未计入。\n发布、补价或纳入待定订单前必须由数据所有者确认。",
]];
dashboard.getRange("H31:N35").format = {
  fill: colors.amber,
  font: { color: colors.amberText, size: 10 },
  wrapText: true,
  verticalAlignment: "top",
  borders: { preset: "outside", style: "thin", color: colors.midGray },
};
dashboard.getRange("H31:N35").format.rowHeight = 24;
dashboard.freezePanes.freezeRows(3);
setWidth(dashboard, "A1:N35", 12);
dashboard.getRange("A1:N35").format.rowHeight = 22;
dashboard.getRange("H31:N35").format.rowHeight = 28;

// Compact inspection and visual rendering.
const dashboardInspect = await workbook.inspect({
  kind: "table",
  range: "Dashboard!A1:N35",
  include: "values,formulas",
  tableMaxRows: 35,
  tableMaxCols: 14,
  maxChars: 12000,
});
const monthlyInspect = await workbook.inspect({
  kind: "table",
  range: "Monthly_Summary!A5:H9",
  include: "values,formulas",
  tableMaxRows: 10,
  tableMaxCols: 10,
  maxChars: 8000,
});
const checksInspect = await workbook.inspect({
  kind: "table",
  range: "Checks!A4:D16",
  include: "values,formulas",
  tableMaxRows: 20,
  tableMaxCols: 6,
  maxChars: 8000,
});
const formulaErrors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 300 },
  summary: "P06 final formula error scan",
});

await fs.writeFile(path.join(evidenceDir, "dashboard-inspect.ndjson"), `${dashboardInspect.ndjson}\n`);
await fs.writeFile(path.join(evidenceDir, "monthly-inspect.ndjson"), `${monthlyInspect.ndjson}\n`);
await fs.writeFile(path.join(evidenceDir, "checks-inspect.ndjson"), `${checksInspect.ndjson}\n`);
await fs.writeFile(path.join(evidenceDir, "formula-error-scan.ndjson"), `${formulaErrors.ndjson}\n`);

const sheetNames = [
  "Dashboard",
  "Raw_Data",
  "Rules",
  "Clean_Data",
  "Review_Queue",
  "Monthly_Summary",
  "Region_Summary",
  "Checks",
];
for (const sheetName of sheetNames) {
  const preview = await workbook.render({
    sheetName,
    autoCrop: "all",
    scale: 1.5,
    format: "png",
  });
  await fs.writeFile(
    path.join(renderDir, `${sheetName}.png`),
    new Uint8Array(await preview.arrayBuffer()),
  );
}

const exported = await SpreadsheetFile.exportXlsx(workbook);
await exported.save(outputPath);

const savedBlob = await FileBlob.load(outputPath);
const importedWorkbook = await SpreadsheetFile.importXlsx(savedBlob);
const importedChecks = await importedWorkbook.inspect({
  kind: "table",
  range: "Checks!A4:D16",
  include: "values,formulas",
  tableMaxRows: 20,
  tableMaxCols: 6,
  maxChars: 8000,
});
const importedErrors = await importedWorkbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 300 },
  summary: "P06 imported workbook formula scan",
});
await fs.writeFile(path.join(evidenceDir, "imported-checks.ndjson"), `${importedChecks.ndjson}\n`);
await fs.writeFile(path.join(evidenceDir, "imported-formula-error-scan.ndjson"), `${importedErrors.ndjson}\n`);

const report = {
  generated_at: "2026-07-29",
  output: path.relative(root, outputPath),
  sheets: sheetNames,
  raw_rows: rawRows.length,
  included_rows: includedSourceRows.length,
  review_rows: decisionRows.filter((row) => row[1] === "REVIEW").length,
  excluded_duplicate_rows: decisionRows.filter((row) => row[1] === "EXCLUDE_DUPLICATE").length,
  expected_q1_net_sales: 146480,
  expected_q1_target: 144000,
  expected_return_impact: -1600,
  expected_monthly_net_sales: {
    "2026-01": 40820,
    "2026-02": 46350,
    "2026-03": 59310,
  },
};
await fs.writeFile(path.join(evidenceDir, "build-report.json"), `${JSON.stringify(report, null, 2)}\n`);

console.log(`OUTPUT ${outputPath}`);
console.log(`SHEETS ${sheetNames.length}`);
console.log(`ROWS raw=${rawRows.length} include=${includedSourceRows.length} review=3 duplicate=1`);
