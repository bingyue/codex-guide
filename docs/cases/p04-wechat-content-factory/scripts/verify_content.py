#!/usr/bin/env python3
"""Validate P04's synthetic tutorial draft and instruction evidence."""

from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
draft = (ROOT / "outputs/tutorial-draft.md").read_text(encoding="utf-8")
root_summary = (ROOT / "outputs/root-instruction-summary.md").read_text(encoding="utf-8")
tutorial_summary = (ROOT / "outputs/tutorial-instruction-summary.md").read_text(encoding="utf-8")
override_summary = (ROOT / "outputs/override-instruction-summary.md").read_text(encoding="utf-8")

checks = []

def check(name: str, condition: bool, detail: str) -> None:
    checks.append((name, condition, detail))

body_match = re.search(r"## 准备(?P<body>.*?)(?=## 事实账本)", draft, re.S)
body = body_match.group("body") if body_match else ""
han = len(re.findall(r"[\u3400-\u9fff]", body))

for heading in ("## 准备", "## 操作", "## 检查", "## 失败处理", "## 事实账本", "## 待确认项", "## 人工发布检查"):
    check(f"标题 {heading}", heading in draft, "存在" if heading in draft else "缺失")

check("教程规则标记", "P04-TUTORIAL-RULE-ACTIVE" in tutorial_summary, "子目录规则已识别")
check("根目录默认长度", "1,200" in root_summary or "1200" in root_summary, "根规则摘要包含默认长度")
check("子目录替代长度", ("900" in tutorial_summary and "1,100" in tutorial_summary) or ("900" in tutorial_summary and "1100" in tutorial_summary), "子目录摘要包含 900—1,100")
check("override 生效", "P04-OVERRIDE-ACTIVE" in override_summary, "覆盖标记存在")
check("普通同目录规则未生效", "P04-NORMAL-SHOULD-BE-IGNORED" not in override_summary, "普通标记未出现")
check("正文长度", 900 <= han <= 1100, f"{han} 汉字")
check("来源标记", all(tag in draft for tag in ("[SYN-01]", "[SYN-02]", "[SYN-03]", "[SYN-04]")), "四张来源卡均被引用")
check("步骤可观察", bool(re.search(r"1\..*结果", draft, re.S)), "编号步骤含可观察结果")
for forbidden in ("节省 80%", "零错误", "已经发布", "用户好评", "真实客户"):
    check(f"禁用表达 {forbidden}", forbidden not in draft, "未出现" if forbidden not in draft else "出现")

failed = [item for item in checks if not item[1]]
lines = ["# P04 静态验证报告", "", f"- 正文汉字：{han}", f"- 检查数：{len(checks)}", f"- 失败数：{len(failed)}", "", "| 检查 | 结果 | 证据 |", "|---|---|---|"]
for name, ok, detail in checks:
    lines.append(f"| {name} | {'通过' if ok else '失败'} | {detail} |")
(ROOT / "outputs/validation-report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

print(f"checks={len(checks)} failed={len(failed)} han={han}")
sys.exit(1 if failed else 0)
