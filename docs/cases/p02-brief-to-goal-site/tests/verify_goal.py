#!/usr/bin/env python3
"""Validate the three synthetic Goal drafts without modifying them."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUTS = ROOT / "outputs"
REQUIRED = ["背景", "目标与输入", "限制", "执行方式", "完成标准", "输出"]
CONFLICTS = [
    ("不得部署", "发布上线"),
    ("不得联网", "远程字体"),
    ("完全离线", "在线分析脚本"),
]


def validate(path: Path) -> tuple[bool, list[str]]:
    text = path.read_text(encoding="utf-8")
    problems = []
    for heading in REQUIRED:
        if f"## {heading}" not in text:
            problems.append(f"缺少字段：{heading}")
    for left, right in CONFLICTS:
        if left in text and right in text:
            problems.append(f"标准冲突：{left} / {right}")
    if any(word in text for word in ["好看", "专业", "高级感"]):
        problems.append("存在不可直接验收的形容词")
    return not problems, problems


def main() -> int:
    expected = {
        "goal-v1-vague.md": False,
        "goal-v2-conflicted.md": False,
        "goal-v3-accepted.md": True,
    }
    all_expected = True
    for name, expected_pass in expected.items():
        passed, problems = validate(OUTPUTS / name)
        label = "通过" if passed else "失败"
        expectation = "符合预期" if passed == expected_pass else "不符合预期"
        print(f"{name}: {label}；{expectation}")
        for problem in problems:
            print(f"  - {problem}")
        all_expected &= passed == expected_pass
    print("总结果：三版演进符合预期" if all_expected else "总结果：演进结果异常")
    return 0 if all_expected else 1


if __name__ == "__main__":
    raise SystemExit(main())
