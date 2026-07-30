# P18：WorkBuddy 专家团市场调研

这是第 23 章的同题对照项目。研究题目、输入边界和验收标准与 P14 保持一致，但执行表面改为 WorkBuddy。

当前状态：预检完成，真实专家团运行待账号所有者登录。

## 教学假设

- 研究对象是一家虚构的小型培训服务商；
- 服务为“1 天场景工作坊 + 30 天岗位工作流试点”；
- 3 万—8 万元只是假设的访谈和报价测试区间；
- 不使用真实客户、联系人、报价、营收或企业内部材料；
- 不提供投资、法律、医疗或雇佣结论。

## 目录

- `input/task-brief.md`：可直接提交给 WorkBuddy 的公开任务书；
- `input/execution-contract.md`：团长、成员、依赖与审批门；
- `evidence/official-browser-verification.md`：官方网页核验；
- `evidence/environment-preflight.md`：Browser/Computer 实际预检；
- `outputs/run-status.md`：真实运行状态与后续补跑字段；
- `outputs/acceptance-matrix.md`：报告、证据和 PPT 验收表；
- `outputs/codex-workbuddy-comparison.md`：同题比较框架。

## 复现顺序

1. 阅读 `input/` 两个文件，确认主题和材料均可公开；
2. 在 WorkBuddy 中保持默认权限，新建独立工作空间；
3. 从“专家”进入专家团，先运行最小版本；
4. 发生登录、协议、付费、上传、连接器或外部发送时停在人工确认点；
5. 保存子任务、人工干预、积分和产物记录；
6. 用 `outputs/acceptance-matrix.md` 验收；
7. 未完成真实运行前，不得把配置示例标为产品实测。

## 当前可证实结论

- 2026-07-29 官方文档明确存在“专家”和“专家团”；
- 官方将专家团描述为团长拆解、成员并行执行并整合交付；
- 专家本身不主动取得系统权限，配备 Skill/MCP 后才在授权下间接访问文件或外部服务；
- 本机应用列表与 `/Applications` 未发现 WorkBuddy；
- 官网 Web 入口允许选择“深度研究”并填写任务书，但提交后进入登录页；
- 没有同意协议、扫码、输入账号、安装客户端或产生付费。

因此，本项目当前只证明“入口、规则和登录门”，不证明专家团已实际完成本题。
