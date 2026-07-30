#!/usr/bin/env python3
"""Preview or apply two fixed, non-overwriting copies for the M09 demo."""

from __future__ import annotations

import argparse
import hashlib
import shutil
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
APPROVAL = "M09-APPROVED-COPY-ONLY"
MAPPINGS = (
    ("input/会议 纪要-7月.txt", "work/会议纪要-2026-07-副本.txt"),
    ("input/客户清单-合成.csv", "work/客户清单-教学副本.csv"),
)


def digest(path: Path) -> str:
    value = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(65536), b""):
            value.update(block)
    return value.hexdigest()


def preflight() -> list[tuple[Path, Path]]:
    resolved: list[tuple[Path, Path]] = []
    problems: list[str] = []
    for source_name, target_name in MAPPINGS:
        source = ROOT / source_name
        target = ROOT / target_name
        if not source.is_file():
            problems.append(f"来源不存在：{source_name}")
        if target.exists():
            problems.append(f"拒绝覆盖：{target_name}")
        resolved.append((source, target))
    if problems:
        print("\n".join(problems), file=sys.stderr)
        raise SystemExit(2)
    return resolved


def main() -> int:
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--preview", action="store_true")
    mode.add_argument("--apply", action="store_true")
    parser.add_argument("--approval", default="")
    args = parser.parse_args()

    mappings = preflight()
    print("action\tsource\ttarget")
    for source, target in mappings:
        print(f"COPY\t{source.relative_to(ROOT)}\t{target.relative_to(ROOT)}")

    if args.preview:
        print("PREVIEW_ONLY\twrites=0\tdeletes=0")
        return 0
    if args.approval != APPROVAL:
        print("批准口令缺失或不匹配；未写入。", file=sys.stderr)
        return 3

    (ROOT / "work").mkdir(exist_ok=False)
    for source, target in mappings:
        shutil.copy2(source, target)
        if digest(source) != digest(target):
            print(f"哈希不一致：{target.relative_to(ROOT)}", file=sys.stderr)
            return 4
    print("APPLIED\tcopies=2\tmoves=0\tdeletes=0\toverwrites=0")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
