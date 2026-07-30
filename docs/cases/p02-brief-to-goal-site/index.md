# P02：把模糊网站要求改写为可验收 Goal

这是第 4 章的 C 类教学模拟完整项目。它只生成和验证任务契约，不开发或部署网站。

## 问题

原始要求只有“帮我做一个网站”，缺少受众、范围、输入、边界和完成标准。

## 输入

- `input/vague-request.md`：原始模糊要求；
- `input/interview-answers.md`：合成采访答案；
- `input/fact-boundaries.md`：事实、数据和授权边界。

## 执行

1. 保存故意不合格的 `outputs/goal-v1-vague.md`；
2. 保存字段齐全但标准冲突的 `outputs/goal-v2-conflicted.md`；
3. 依据采访和边界生成 `outputs/goal-v3-accepted.md`；
4. 运行 `python3 tests/verify_goal.py`；
5. 按 `tests/goal-rubric.md` 人工验收；
6. 在 Finder 中确认项目结构和最终文件类型。

## 完成证据

- 自动检查必须得到 v1 失败、v2 失败、v3 通过；
- 最终 Goal 六块齐全；
- 不含部署、联网、支付、真实品牌和真实个人数据授权；
- `evidence/validation-report.md` 记录命令、结果、哈希和人工结论。
