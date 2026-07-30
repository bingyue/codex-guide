#!/usr/bin/env python3
"""Verify the synthetic P08 content package without network or platform actions."""

from __future__ import annotations

import csv
import hashlib
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / "input"
OUTPUT = ROOT / "outputs"
EVIDENCE = ROOT / "evidence"

INPUT_FILES = [
    "01-content-brief.md",
    "02-audience-questions.md",
    "03-source-register.md",
    "04-fact-boundaries.md",
    "05-style-rules.md",
    "06-content-history.csv",
]

OUTPUT_FILES = [
    "topic-scorecard.csv",
    "research-pack.md",
    "wechat-longform.md",
    "xiaohongshu-post.md",
    "short-video-script.md",
    "content-calendar.csv",
    "version-map.md",
    "editorial-checklist.md",
]


def han_count(text: str) -> int:
    return len(re.findall(r"[\u3400-\u4dbf\u4e00-\u9fff]", text))


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open(newline="", encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


def check(name: str, passed: bool, detail: str) -> dict[str, object]:
    return {"name": name, "passed": passed, "detail": detail}


def main() -> int:
    EVIDENCE.mkdir(exist_ok=True)
    results: list[dict[str, object]] = []

    missing_inputs = [name for name in INPUT_FILES if not (INPUT / name).is_file()]
    missing_outputs = [name for name in OUTPUT_FILES if not (OUTPUT / name).is_file()]
    results.append(check("input_files", not missing_inputs, f"missing={missing_inputs}"))
    results.append(check("output_files", not missing_outputs, f"missing={missing_outputs}"))

    hashes = {name: sha256(INPUT / name) for name in INPUT_FILES}
    hash_text = "\n".join(f"{digest}  input/{name}" for name, digest in hashes.items()) + "\n"
    (EVIDENCE / "input-sha256.txt").write_text(hash_text, encoding="utf-8")

    topics = read_csv(OUTPUT / "topic-scorecard.csv")
    adopted = [row for row in topics if row["decision"] == "采用"]
    results.append(check("topic_rows", len(topics) == 5, f"rows={len(topics)}"))
    results.append(check("one_adopted_topic", len(adopted) == 1, f"adopted={len(adopted)}"))

    wechat = (OUTPUT / "wechat-longform.md").read_text(encoding="utf-8")
    xhs = (OUTPUT / "xiaohongshu-post.md").read_text(encoding="utf-8")
    video = (OUTPUT / "short-video-script.md").read_text(encoding="utf-8")
    drafts = {"wechat": wechat, "xiaohongshu": xhs, "video": video}

    lengths = {name: han_count(text) for name, text in drafts.items()}
    results.append(check("wechat_length", 1200 <= lengths["wechat"] <= 2200, str(lengths)))
    results.append(check("xiaohongshu_length", 300 <= lengths["xiaohongshu"] <= 900, str(lengths)))
    results.append(check("video_length", 250 <= lengths["video"] <= 800, str(lengths)))

    banned = ["赋能", "重塑", "颠覆", "降维打击", "闭眼冲", "保姆级", "天花板", "效率 10 倍", "保证零错误", "用了就涨粉"]
    banned_hits = {
        name: [term for term in banned if term in text]
        for name, text in drafts.items()
        if any(term in text for term in banned)
    }
    results.append(check("banned_terms", not banned_hits, json.dumps(banned_hits, ensure_ascii=False)))

    required_sources = ["[S01]", "[S03]", "[S05]"]
    source_failures = {
        name: [source for source in required_sources if source not in text]
        for name, text in drafts.items()
        if any(source not in text for source in required_sources)
    }
    results.append(check("source_ids", not source_failures, json.dumps(source_failures, ensure_ascii=False)))

    invariant_failures: dict[str, list[str]] = {}
    for name, text in drafts.items():
        missing: list[str] = []
        if "中文字体" not in text:
            missing.append("P05 中文字体")
        if "约 2 像素" not in text:
            missing.append("P07 约 2 像素")
        if not re.search(r"未发布|不自动发布|不发布", text):
            missing.append("发布边界")
        if missing:
            invariant_failures[name] = missing
    results.append(check("cross_platform_invariants", not invariant_failures, json.dumps(invariant_failures, ensure_ascii=False)))

    calendar = read_csv(OUTPUT / "content-calendar.csv")
    results.append(check("calendar_rows", len(calendar) == 7, f"rows={len(calendar)}"))
    results.append(check("calendar_draft_only", all(row["status"] == "草稿" for row in calendar), "all status=草稿"))
    results.append(check("calendar_owner_unassigned", all(row["owner"] == "待确认" for row in calendar), "all owner=待确认"))

    research = (OUTPUT / "research-pack.md").read_text(encoding="utf-8")
    results.append(check("claim_matrix", all(f"C0{i}" in research for i in range(1, 7)), "C01-C06"))
    results.append(check("source_cards", all(f"S0{i}" in research for i in range(1, 7)), "S01-S06"))

    checklist = (OUTPUT / "editorial-checklist.md").read_text(encoding="utf-8")
    results.append(check("publish_gate_open", checklist.count("- [ ]") == 1 and "账号所有者批准" in checklist, "one explicit approval gate"))

    passed = sum(bool(item["passed"]) for item in results)
    report = {
        "generated_at": "2026-07-29",
        "checks_passed": passed,
        "checks_total": len(results),
        "input_hashes": hashes,
        "draft_han_counts": lengths,
        "results": results,
        "network_actions": 0,
        "platform_actions": 0,
    }
    (EVIDENCE / "run-report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    for item in results:
        marker = "PASS" if item["passed"] else "FAIL"
        print(f"{marker} | {item['name']} | {item['detail']}")
    print(f"RESULT | {passed}/{len(results)}")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
