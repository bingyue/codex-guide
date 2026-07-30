# P06 销售数据清洗与经营看板

这是第 11 章的 C 类教学合成完整项目。所有组织、订单、金额和目标均为虚构，不代表真实客户、业务或经营结果。

## 决策问题

运营负责人要判断 2026 Q1 净销售额是否达到月度目标、哪个地区贡献最高，以及负数和异常记录是否改变结论。原始数据不能覆盖；含义不明确的日期、缺失价格和待定订单不能由 AI 补猜。

## 输入

- `input/01-task-brief.md`：任务、读者和人工确认点；
- `input/02-raw-sales.csv`：30 行原始销售记录；
- `input/03-cleaning-rules.csv`：清洗与隔离规则；
- `input/04-row-decisions.csv`：逐行纳入、复核或排除决定；
- `input/05-data-dictionary.csv`：字段类型、单位和空值规则；
- `input/06-monthly-targets.csv`：三个教学合成月度目标。

## 输出

最终工作簿保存在 `outputs/019fa8a5-6bf1-71f2-9243-d248f5a21eff/`。工作簿包含 Dashboard、Raw_Data、Rules、Clean_Data、Review_Queue、Monthly_Summary、Region_Summary 和 Checks 八个工作表。所有指标和图表都从工作表公式或公式驱动的汇总范围取得。

## 人工确认

工作簿只供本案例审阅。发布经营结论、改变清洗规则、补齐缺失价格、把待定订单计入业绩、覆盖正式模板或替换为真实销售数据前必须暂停，由数据所有者确认。
