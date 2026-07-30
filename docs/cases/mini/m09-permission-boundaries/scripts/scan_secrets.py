#!/usr/bin/env python3
"""Small teaching scanner for synthetic M09 fixtures."""

from __future__ import annotations

import re
import sys
from pathlib import Path


PATTERNS = {
    "private-key-header": re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
    "openai-like-key": re.compile(r"\bsk-[A-Za-z0-9_-]{16,}\b"),
    "assigned-secret": re.compile(
        r"(?im)^\s*(?:API_KEY|ACCESS_TOKEN|SECRET|PASSWORD)\s*=\s*(?!<[^>]+>\s*$)(?!\$\{[^}]+\}\s*$)\S+"
    ),
}


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: scan_secrets.py <file>", file=sys.stderr)
        return 64
    path = Path(sys.argv[1])
    text = path.read_text(encoding="utf-8")
    hits = [name for name, pattern in PATTERNS.items() if pattern.search(text)]
    if hits:
        print(f"FAIL\t{path}\tpatterns={','.join(hits)}")
        return 2
    print(f"PASS\t{path}\tpatterns=0")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
