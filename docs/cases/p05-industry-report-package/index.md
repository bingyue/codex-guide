# P05 多资料行业报告材料包

这是第 10 章的 C 类教学合成完整项目。所有组织、人员、数字和会议内容均为虚构，不代表真实市场、客户或培训效果。

## 问题

七类办公材料混在一起。管理层需要一份可阅读的 Word 报告，同时还要摘要、来源表、行动项、讲义和 SOP。原始资料不能被修改，缺失的负责人、日期和结论不能补猜。

## 输入

- `input/01-task-brief.md`：任务书；
- `input/02-source-register.csv`：来源登记表；
- `input/03-pilot-data.csv`：试点汇总数据；
- `input/04-interview-notes.md`：访谈笔记；
- `input/05-meeting-notes.md`：会议纪要；
- `input/06-training-article.md`：培训文章；
- `input/07-delivery-rules.md`：交付与样式规则。

## 最小版本

先生成来源矩阵、管理层摘要和行动项；确认数字与责任边界后再生成 DOCX。

## 完整执行

```bash
python3 scripts/verify_package.py
```

生成 DOCX 需要本项目记录的文档运行环境：

```bash
<文档运行环境的 python3> scripts/build_docx.py
```

随后按 `evidence/render-review.md` 使用兼容渲染器逐页检查。

## 输出与人工确认

正式交付物位于 `outputs/`。`星桥园区-AI办公培训试点复盘.docx` 是可编辑 Word 版本；Markdown 和 CSV 是可审查的中间交付物。任何对外发送、替换为真实姓名、采用建议或上传企业材料的动作均未执行，需要资料所有者确认。

## 不适用

- 需要法律、医疗、投资或雇佣结论；
- 输入含扫描件但没有 OCR 质量检查；
- 必须保留复杂修订、宏、嵌入对象或专有模板；
- 没有权利处理或外发的企业资料。

## 复盘

文档项目的完成证据至少包括：输入指纹不变、主张能回到来源、缺失值不补猜、原生文件结构有效、逐页渲染正常、人工采用点明确。只检查扩展名不算验收。
