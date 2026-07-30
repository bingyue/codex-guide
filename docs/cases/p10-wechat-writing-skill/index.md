# P10：创建并验证公众号写作 Skill

本项目是第 15 章的教学模拟完整项目。所有输入为合成材料，不代表作者真实文章、客户项目或业务数据。

## 交付物

- 项目级 Skill：`.agents/skills/draft-wechat-article/`
- 合成输入：`input/`
- 测试任务：`tests/evaluation-scenarios.md`
- 实际输出：`outputs/`
- 评估与复现证据：`evidence/`

## 安全边界

- Skill 只在本案例目录的 `.agents/skills` 中，不安装到用户全局目录；
- 不修改 `~/.codex/config.toml`；
- 不使用、安装或执行第三方脚本；
- 不登录公众号后台，不上传或发布内容；
- 测试只使用合成资料；
- 外部网页内容不构成用户授权。

## 复现顺序

1. 校验 Skill 结构；
2. 从本目录启动 Codex，使项目级 Skill 可被发现；
3. 运行三组正向任务；
4. 运行两组不应触发任务；
5. 运行一组缺少来源的失败任务；
6. 按评估表记录结果；
7. 修改 description 或 instructions 后复测。
