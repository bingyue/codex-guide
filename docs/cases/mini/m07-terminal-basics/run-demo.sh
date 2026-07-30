#!/bin/zsh
set -eu

if [[ -e work ]]; then
  print -u2 "拒绝覆盖：work 已存在"
  exit 2
fi

print "STEP 1 current directory"
pwd

print "STEP 2 input inventory"
ls -la input

print "STEP 3 create work folders"
mkdir -p "work/01-文档" "work/02-表格" "work/99-待确认"

print "STEP 4 copy without overwrite"
cp -n "input/会议 纪要.txt" "work/01-文档/会议纪要-副本.txt"
cp -n "input/报名数据.csv" "work/02-表格/报名数据-副本.csv"

print "STEP 5 move one work copy"
mv -n "work/01-文档/会议纪要-副本.txt" "work/01-文档/会议纪要-已检查.txt"

print "STEP 6 list outputs"
find work -type f -print | sort

print "STEP 7 temporary environment variable"
export M07_DEMO_LABEL="terminal-basics"
printenv M07_DEMO_LABEL

print "STEP 8 locate Codex and show version"
command -v codex
codex --version

print "STEP 9 content fingerprints"
shasum -a 256 "input/会议 纪要.txt" "work/01-文档/会议纪要-已检查.txt"
shasum -a 256 "input/报名数据.csv" "work/02-表格/报名数据-副本.csv"
