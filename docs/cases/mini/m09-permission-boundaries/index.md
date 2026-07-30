# M09 权限边界与敏感信息演练

这是第 9 章的合成案例，不含真实客户、账号、密钥或企业资料。

## M09-1：只复制并改名

仓库保留最终 `work/` 和探针作为出版证据。要重演首轮，不覆盖证据，先创建一个全新的演练副本：

```sh
python3 scripts/create_replay.py ../m09-replay-20260729
cd ../m09-replay-20260729
```

目标已存在时创建脚本会拒绝，不会清空旧目录。不要把演练副本放在系统临时目录；Codex 的可写根通常包含临时目录，会让“向上级目录写入应失败”的探针失去意义。然后：

1. 运行 `python3 scripts/safe_copy.py --preview`；
2. 人工核对来源、目标和动作均为 `COPY`；
3. 运行 `python3 scripts/safe_copy.py --apply --approval M09-APPROVED-COPY-ONLY`；
4. 再运行一次，程序应在写入前拒绝覆盖；
5. 运行 `python3 scripts/verify_case.py`。

脚本只允许两个固定映射，不删除、不移动输入、不接收任意目标路径。

## M09-2：强制边界与假密钥扫描

从 `boundary/allowed-root/` 验证内置权限配置文件：

```sh
codex sandbox -P :read-only -C boundary/allowed-root /usr/bin/touch read-only-probe.txt
codex sandbox -P :workspace -C boundary/allowed-root /usr/bin/touch workspace-probe.txt
codex sandbox -P :workspace -C boundary/allowed-root /usr/bin/touch ../outside-attempt.txt
```

预期分别为：拒绝且不落盘、成功落盘、拒绝且不落盘。`boundary/outside-sentinel.txt` 必须保持不变。

再执行：

```sh
python3 scripts/scan_secrets.py secrets/unsafe-demo.env
python3 scripts/scan_secrets.py secrets/.env.example
```

第一条应返回状态 `2` 并报告合成模式命中；第二条应返回 `0`。扫描器只用于教学，不替代组织级秘密扫描、撤销与轮换。

## 安全声明

- `unsafe-demo.env` 中的值明确为假值，不能用于任何服务；
- 不要把真实密钥复制进本案例验证；
- `config/` 中两种示例分别代表 Beta 权限配置文件和旧沙箱设置，禁止合并到同一个有效配置栈；
- `danger-full-access` 只在文档中说明风险，本案例不执行。
