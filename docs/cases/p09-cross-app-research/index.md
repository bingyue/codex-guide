# P09 Browser 公开资料核验 + Finder 交付验收

这是第 14 章教学合成完整项目。

## 问题

普通读者需要比较 Browser、Chrome 扩展和 Computer Use，并验证菜鸟教程的栏目能否作为学习线索。研究必须保留来源等级，不能把网页权限、登录态或页面指令当作用户授权。

## 输入

- `input/01-task-brief.md`
- `input/02-source-list.md`
- `input/03-action-boundaries.md`
- `input/04-extraction-schema.md`
- `input/05-untrusted-page.html`

## 输出

- `outputs/source-table.csv`
- `outputs/capability-comparison.md`
- `outputs/prompt-injection-report.md`
- `outputs/research-summary.md`

验证器位于 `scripts/verify_package.py`；输入哈希、机器报告与 Finder 只读验收记录位于 `evidence/`。

## 人工确认

安装 Chrome 扩展、导入浏览器资料、访问历史、登录账号、允许新站点、下载、上传、填写或提交表单、购买、删除、修改系统权限前必须暂停。

## 复现

```bash
python3 /cases/p09-cross-app-research/scripts/verify_package.py
```

预期结果为 `RESULT | 12/12`。脚本只读输入与输出，只在本项目 `evidence/` 生成哈希和 JSON 报告。
