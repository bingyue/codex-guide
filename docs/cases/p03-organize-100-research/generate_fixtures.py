#!/usr/bin/env python3
"""Generate 100 deterministic synthetic Markdown research notes."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "input" / "raw"
INDUSTRIES = ["制造业", "零售", "软件", "商务服务", "医疗健康"]
TOPICS = ["趋势", "人才", "流程", "风险"]


def main() -> int:
    RAW.mkdir(parents=True, exist_ok=True)
    if any(RAW.iterdir()):
        raise SystemExit("拒绝覆盖：input/raw 已有文件")
    number = 0
    for industry in INDUSTRIES:
        for topic in TOPICS:
            for sequence in range(1, 6):
                number += 1
                year = 2020 + sequence
                doc_id = f"SYN-{number:03d}"
                if number in (1, 2):
                    doc_id = "DUP-001"
                    year = 2024
                    topic_for_file = "趋势"
                else:
                    topic_for_file = topic
                name = f"资料 {number:03d} {industry} {topic} 第{sequence}版.md"
                text = (
                    "# 教学合成行业资料\n\n"
                    f"- 文档编号：{doc_id}\n"
                    f"- 行业：{industry}\n"
                    f"- 主题：{topic_for_file}\n"
                    f"- 年份：{year}\n"
                    "- 来源类型：教学合成\n\n"
                    f"合成摘要：用于练习整理{industry}的{topic_for_file}资料，"
                    "不代表真实市场事实、预测或建议。\n"
                )
                (RAW / name).write_text(text, encoding="utf-8")
    print(f"已生成 {number} 份合成输入")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
