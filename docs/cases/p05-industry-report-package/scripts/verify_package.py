#!/usr/bin/env python3
"""Deterministic content and OOXML checks for P05."""

import csv
import hashlib
import re
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / "input"
OUTPUT = ROOT / "outputs"
EVIDENCE = ROOT / "evidence"
DOCX = OUTPUT / "星桥园区-AI办公培训试点复盘.docx"
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def sha256(path):
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def check(condition, label, results):
    results.append((bool(condition), label))


def text(path):
    return path.read_text(encoding="utf-8")


def main():
    results = []
    inputs = sorted(p for p in INPUT.iterdir() if p.is_file())
    check(len(inputs) == 7, "七类输入文件齐全", results)

    manifest = {}
    for line in text(EVIDENCE / "input-sha256.txt").splitlines():
        if not line.strip():
            continue
        digest, name = line.split("  ", 1)
        manifest[name] = digest
    check(len(manifest) == 7, "输入指纹清单含 7 项", results)
    check(
        all(manifest.get(p.name) == sha256(p) for p in inputs),
        "七类输入 SHA-256 与冻结基线一致",
        results,
    )

    register_rows = list(csv.DictReader((INPUT / "02-source-register.csv").open(encoding="utf-8")))
    check([r["source_id"] for r in register_rows] == [f"S0{i}" for i in range(1, 8)], "来源 ID S01—S07 连续", results)
    check(all(r["status"] == "已确认" for r in register_rows), "来源登记状态完整", results)

    required_outputs = [
        "source-matrix.md",
        "executive-summary.md",
        "action-register.csv",
        "training-handout.md",
        "document-production-sop.md",
        "report-source.md",
        "星桥园区-AI办公培训试点复盘.docx",
    ]
    check(all((OUTPUT / name).is_file() for name in required_outputs), "七项正式输出齐全", results)

    summary = text(OUTPUT / "executive-summary.md")
    check(all(token in summary for token in ["3 场", "42 人", "36 人", "30 份", "24 份", "[S03]", "[S04]", "[S05]"]), "摘要保留规模与来源", results)
    check("不能证明效率变化" in summary and "不支持全面推广" in summary, "摘要保留限制与决策边界", results)

    matrix = text(OUTPUT / "source-matrix.md")
    check(all(f"C{i:02d}" in matrix for i in range(1, 9)), "来源矩阵含 C01—C08", results)
    check("不补猜缺失字段" in matrix, "来源矩阵记录缺失值边界", results)

    actions = list(csv.DictReader((OUTPUT / "action-register.csv").open(encoding="utf-8")))
    check(len(actions) == 3, "行动登记表含 3 项", results)
    a03 = next((row for row in actions if row["action_id"] == "A-03"), None)
    check(a03 and a03["owner"] == "待确认" and a03["due"] == "待确认", "A-03 未补猜负责人和日期", results)

    all_text = "\n".join(text(OUTPUT / name) for name in required_outputs if name.endswith((".md", ".csv")))
    forbidden = ["效率提升了", "全面推广已批准", "真实园区数据", "负责人：赵"]
    check(not any(term in all_text for term in forbidden), "文本输出无禁止外推", results)
    check("教学合成" in text(OUTPUT / "report-source.md"), "报告源稿声明教学合成", results)

    check(DOCX.exists() and DOCX.stat().st_size > 25000, "DOCX 存在且大小合理", results)
    if DOCX.exists():
        check(zipfile.is_zipfile(DOCX), "DOCX 是有效 ZIP 容器", results)
        with zipfile.ZipFile(DOCX) as zf:
            names = set(zf.namelist())
            check("[Content_Types].xml" in names and "word/document.xml" in names, "DOCX 核心部件齐全", results)
            check("docProps/custom.xml" not in names, "DOCX 无自定义属性", results)

            doc_xml = zf.read("word/document.xml")
            root = ET.fromstring(doc_xml)
            all_doc_text = "".join(t.text or "" for t in root.findall(".//w:t", NS))
            check("教学合成" in all_doc_text and "采用结论前必须人工确认" in all_doc_text, "DOCX 含合成与人工确认声明", results)
            check(all(token in all_doc_text for token in ["S03", "S04", "S05", "A-03", "待确认"]), "DOCX 保留关键来源和缺失值", results)
            check(not any(term in all_doc_text for term in forbidden), "DOCX 无禁止外推", results)

            headings = root.findall(".//w:pStyle", NS)
            heading_values = {h.get(f"{{{NS['w']}}}val") for h in headings}
            check({"Heading1", "Heading2"}.issubset(heading_values), "DOCX 使用真实 Heading 1/2 样式", results)
            check(len(root.findall(".//w:tbl", NS)) >= 6, "DOCX 含 6 个以上结构化表格", results)
            check(len(root.findall(".//w:tblHeader", NS)) >= 6, "所有主要表格首行标记为表头", results)
            widths = [
                int(e.get(f"{{{NS['w']}}}w"))
                for e in root.findall(".//w:tbl/w:tblPr/w:tblW", NS)
                if e.get(f"{{{NS['w']}}}type") == "dxa"
            ]
            check(widths and all(w == 9360 for w in widths), "正文表格宽度固定为 9360 DXA", results)
            indents = [
                int(e.get(f"{{{NS['w']}}}w"))
                for e in root.findall(".//w:tbl/w:tblPr/w:tblInd", NS)
            ]
            check(indents and all(i == 120 for i in indents), "正文表格缩进为 120 DXA", results)

            sect = root.find(".//w:sectPr", NS)
            pg_sz = sect.find("w:pgSz", NS) if sect is not None else None
            pg_mar = sect.find("w:pgMar", NS) if sect is not None else None
            check(
                pg_sz is not None
                and pg_sz.get(f"{{{NS['w']}}}w") == "12240"
                and pg_sz.get(f"{{{NS['w']}}}h") == "15840",
                "页面为 US Letter 纵向",
                results,
            )
            check(
                pg_mar is not None
                and all(pg_mar.get(f"{{{NS['w']}}}{side}") == "1440" for side in ("top", "right", "bottom", "left")),
                "四边页距均为 1440 DXA",
                results,
            )

            styles_root = ET.fromstring(zf.read("word/styles.xml"))
            normal = styles_root.find(".//w:style[@w:styleId='Normal']/w:pPr/w:spacing", NS)
            h1 = styles_root.find(".//w:style[@w:styleId='Heading1']/w:pPr/w:spacing", NS)
            check(normal is not None and normal.get(f"{{{NS['w']}}}after") == "120", "Normal 段后 6pt 已编码", results)
            check(h1 is not None and h1.get(f"{{{NS['w']}}}before") == "320" and h1.get(f"{{{NS['w']}}}after") == "160", "Heading 1 间距符合预设", results)

            core = ET.fromstring(zf.read("docProps/core.xml"))
            core_text = "".join(core.itertext())
            check("admin" not in core_text.lower() and "Users/" not in core_text, "核心元数据无用户名或本机路径", results)

    for ok, label in results:
        print(f"{'PASS' if ok else 'FAIL'} | {label}")
    passed = sum(1 for ok, _ in results if ok)
    print(f"\nRESULT | {passed}/{len(results)}")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
