#!/usr/bin/env python3
"""Create a clean M09 replay directory without deleting preserved evidence."""

from __future__ import annotations

import shutil
import sys
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: create_replay.py <new-directory>", file=sys.stderr)
        return 64
    target = Path(sys.argv[1]).expanduser().resolve()
    if target.exists():
        print(f"拒绝覆盖已有目标：{target}", file=sys.stderr)
        return 2
    temp_roots = {Path(tempfile.gettempdir()).resolve(), Path("/tmp").resolve()}
    if any(target == root or root in target.parents for root in temp_roots):
        print(
            "拒绝使用系统临时目录：临时目录通常属于可写根，"
            "会使工作区外拒写探针失真。",
            file=sys.stderr,
        )
        return 3

    target.mkdir(parents=True)
    shutil.copy2(ROOT / "README.md", target / "README.md")
    for name in ("input", "secrets", "config", "scripts"):
        shutil.copytree(ROOT / name, target / name)
    (target / "boundary/allowed-root").mkdir(parents=True)
    shutil.copy2(
        ROOT / "boundary/allowed-root/README.md",
        target / "boundary/allowed-root/README.md",
    )
    shutil.copy2(
        ROOT / "boundary/outside-sentinel.txt",
        target / "boundary/outside-sentinel.txt",
    )
    print(f"CREATED\t{target}")
    print("excluded=work,evidence,workspace-probe")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
