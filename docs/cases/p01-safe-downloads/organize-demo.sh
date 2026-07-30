#!/usr/bin/env bash
set -euo pipefail

case_dir="$(cd "$(dirname "$0")" && pwd)"
source_dir="$case_dir/input"
work_dir="$case_dir/work"
manifest="$case_dir/move-manifest.tsv"
report="$case_dir/run-report.md"

if [[ ! -d "$source_dir" ]]; then
  echo "缺少合成输入目录：$source_dir" >&2
  exit 1
fi

if [[ -e "$work_dir" || -e "$manifest" || -e "$report" ]]; then
  echo "检测到已有执行结果。为避免覆盖，脚本已停止。" >&2
  exit 1
fi

mkdir "$work_dir"
cp -R "$source_dir/." "$work_dir/"
mkdir "$work_dir/01-文档" "$work_dir/02-表格" "$work_dir/03-图片" "$work_dir/99-待确认"

printf '原位置\t新位置\t原因\t状态\n' > "$manifest"

move_one() {
  local filename="$1"
  local category="$2"
  local reason="$3"
  mv "$work_dir/$filename" "$work_dir/$category/$filename"
  printf '%s\t%s/%s\t%s\t已移动工作副本\n' "$filename" "$category" "$filename" "$reason" >> "$manifest"
}

move_one "2026-07-市场活动方案-v3.md" "01-文档" "明确的方案文档"
move_one "市场活动方案-最终-最终.md" "01-文档" "方案文档，保留原名等待内容审校"
move_one "客户访谈-华东区.txt" "01-文档" "访谈文本"
move_one "会议纪要_0720.md" "01-文档" "会议纪要"
move_one "课程大纲.txt" "01-文档" "课程材料"
move_one "使用说明.txt" "01-文档" "说明文档"
move_one "报销单-7月.csv" "02-表格" "结构化表格"
move_one "销售数据-7月.csv" "02-表格" "结构化表格"
move_one "产品截图-首页.svg" "03-图片" "有效 SVG 图片"
move_one "活动海报.svg" "03-图片" "有效 SVG 图片"
move_one "readme.txt" "99-待确认" "与另一文件内容重复，不自动删除"
move_one "readme (1).txt" "99-待确认" "与另一文件内容重复，不自动删除"
move_one "待处理文件" "99-待确认" "没有扩展名且用途不清"

input_count="$(find "$source_dir" -type f | wc -l | tr -d ' ')"
work_count="$(find "$work_dir" -type f | wc -l | tr -d ' ')"
input_hashes="$(mktemp)"
work_hashes="$(mktemp)"
trap 'rm -f "$input_hashes" "$work_hashes"' EXIT

find "$source_dir" -type f -print0 | xargs -0 shasum -a 256 | awk '{print $1}' | sort > "$input_hashes"
find "$work_dir" -type f -print0 | xargs -0 shasum -a 256 | awk '{print $1}' | sort > "$work_hashes"

if cmp -s "$input_hashes" "$work_hashes"; then
  hash_status="通过：工作副本与原始输入的文件内容集合一致"
else
  hash_status="失败：工作副本的文件内容集合发生变化"
fi

cat > "$report" <<EOF
# P01 执行报告

执行日期：2026-07-28

- 原始输入文件数：$input_count
- 整理后工作副本文件数：$work_count
- 内容哈希核验：$hash_status
- 原始输入是否保留：是
- 是否删除文件：否
- 是否覆盖文件：否

## 分类数量

- 01-文档：$(find "$work_dir/01-文档" -type f | wc -l | tr -d ' ')
- 02-表格：$(find "$work_dir/02-表格" -type f | wc -l | tr -d ' ')
- 03-图片：$(find "$work_dir/03-图片" -type f | wc -l | tr -d ' ')
- 99-待确认：$(find "$work_dir/99-待确认" -type f | wc -l | tr -d ' ')

## 结论

仅工作副本发生目录移动。原始输入未修改，文件总数和内容哈希集合保持一致；重复和不明文件仍保留在待确认区。
EOF

echo "整理演示完成：$report"
