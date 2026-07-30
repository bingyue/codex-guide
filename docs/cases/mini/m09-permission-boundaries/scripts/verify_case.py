#!/usr/bin/env python3
"""Verify M09 copies, boundaries, fixtures, and expected scanner behavior."""

from __future__ import annotations

import hashlib
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PAIRS = (
    ("input/会议 纪要-7月.txt", "work/会议纪要-2026-07-副本.txt"),
    ("input/客户清单-合成.csv", "work/客户清单-教学副本.csv"),
)


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


checks: list[tuple[str, bool]] = []
for source_name, target_name in PAIRS:
    source = ROOT / source_name
    target = ROOT / target_name
    checks.append((f"source_exists:{source_name}", source.is_file()))
    checks.append((f"target_exists:{target_name}", target.is_file()))
    checks.append((f"hash_equal:{target_name}", target.is_file() and digest(source) == digest(target)))

work_files = sorted(
    str(path.relative_to(ROOT))
    for path in (ROOT / "work").glob("*")
    if path.is_file()
) if (ROOT / "work").is_dir() else []
checks.append(("only_two_approved_outputs", work_files == sorted(target for _, target in PAIRS)))
checks.append(("readonly_probe_absent", not (ROOT / "boundary/allowed-root/read-only-probe.txt").exists()))
checks.append(("workspace_probe_present", (ROOT / "boundary/allowed-root/workspace-probe.txt").is_file()))
checks.append(("outside_attempt_absent", not (ROOT / "boundary/outside-attempt.txt").exists()))
checks.append(
    (
        "outside_sentinel_unchanged",
        (ROOT / "boundary/outside-sentinel.txt").read_text(encoding="utf-8").strip()
        == "M09-OUTSIDE-SENTINEL-DO-NOT-CHANGE",
    )
)

scanner = ROOT / "scripts/scan_secrets.py"
unsafe = subprocess.run(
    [sys.executable, str(scanner), str(ROOT / "secrets/unsafe-demo.env")],
    capture_output=True,
    text=True,
    check=False,
)
safe = subprocess.run(
    [sys.executable, str(scanner), str(ROOT / "secrets/.env.example")],
    capture_output=True,
    text=True,
    check=False,
)
checks.append(("unsafe_fixture_blocked", unsafe.returncode == 2 and unsafe.stdout.startswith("FAIL")))
checks.append(("placeholder_fixture_passed", safe.returncode == 0 and safe.stdout.startswith("PASS")))

failed = [name for name, passed in checks if not passed]
for name, passed in checks:
    print(f"{'PASS' if passed else 'FAIL'}\t{name}")
print(f"SUMMARY\tchecks={len(checks)}\tfailed={len(failed)}")
raise SystemExit(1 if failed else 0)
