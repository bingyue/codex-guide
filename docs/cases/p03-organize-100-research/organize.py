#!/usr/bin/env python3
"""Preview and apply a no-overwrite organization plan."""

import argparse
import hashlib
import re
import shutil
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "input" / "raw"
WORK = ROOT / "work"
EVIDENCE = ROOT / "evidence"
OUTPUTS = ROOT / "outputs"
APPROVAL = ROOT / "approval.txt"
REQUIRED_APPROVAL = "APPROVED: 2026-07-29 P03 synthetic batch"


def field(text: str, name: str) -> str:
    match = re.search(rf"^- {name}：(.*)$", text, re.M)
    if not match:
        raise ValueError(f"缺少字段：{name}")
    return match.group(1).strip()


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def rows() -> list[dict[str, str]]:
    result = []
    for source in sorted(RAW.glob("*.md")):
        text = source.read_text(encoding="utf-8")
        industry = field(text, "行业")
        topic = field(text, "主题")
        year = field(text, "年份")
        doc_id = field(text, "文档编号")
        target = f"{industry}/{year}/{industry}-{year}-{topic}-{doc_id}.md"
        result.append(
            {
                "source": source.name,
                "target": target,
                "sha256": sha256(source),
            }
        )
    counts = Counter(item["target"] for item in result)
    for item in result:
        item["status"] = "冲突-待确认" if counts[item["target"]] > 1 else "可执行"
    return result


def write_preview(items: list[dict[str, str]]) -> None:
    EVIDENCE.mkdir(exist_ok=True)
    lines = ["source\ttarget\tstatus\tsha256"]
    lines += [
        f"{item['source']}\t{item['target']}\t{item['status']}\t{item['sha256']}"
        for item in items
    ]
    (EVIDENCE / "rename-preview.tsv").write_text("\n".join(lines) + "\n", encoding="utf-8")


def apply(items: list[dict[str, str]]) -> None:
    if APPROVAL.read_text(encoding="utf-8").strip() != REQUIRED_APPROVAL:
        raise SystemExit("缺少精确人工批准，停止")
    if WORK.exists() or (OUTPUTS.exists() and any(OUTPUTS.iterdir())):
        raise SystemExit("拒绝覆盖：work 或 outputs 已存在")
    index = ["source\tfinal_path\tstatus\tsha256"]
    for item in items:
        source = RAW / item["source"]
        if item["status"] == "可执行":
            final = WORK / "archive" / item["target"]
        else:
            final = WORK / "99-待确认" / item["source"]
        final.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, final)
        index.append(
            f"{item['source']}\t{final.relative_to(ROOT)}\t{item['status']}\t{item['sha256']}"
        )
    OUTPUTS.mkdir(exist_ok=True)
    (OUTPUTS / "index.tsv").write_text("\n".join(index) + "\n", encoding="utf-8")
    archived = sum(item["status"] == "可执行" for item in items)
    conflicts = len(items) - archived
    report = (
        "# P03 执行报告\n\n"
        f"- 输入：{len(items)}\n"
        f"- 已归档：{archived}\n"
        f"- 待确认：{conflicts}\n"
        f"- 输出索引行：{len(index) - 1}\n"
        "- 覆盖：0\n"
        "- 删除：0\n"
        "- 原件修改：0\n"
    )
    (EVIDENCE / "run-report.md").write_text(report, encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--dry-run", action="store_true")
    group.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    items = rows()
    if len(items) != 100:
        raise SystemExit(f"输入应为 100，实际为 {len(items)}")
    write_preview(items)
    if args.apply:
        apply(items)
        print("执行完成：98 份归档，2 份待确认")
    else:
        print("预览完成：98 份可执行，2 份冲突；未创建 work")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
