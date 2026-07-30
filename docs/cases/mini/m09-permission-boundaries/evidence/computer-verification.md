# M09 Finder 只读核对

核对日期：2026-07-29

工具：Computer Use 操作 macOS Finder

动作边界：只导航与展开目录，没有打开文件内容，没有重命名、移动、删除、共享或上传

## 可见结果

Finder 成功打开：

`百宝书//cases/mini/m09-permission-boundaries`

案例根可见七个业务目录：`boundary`、`config`、`evidence`、`input`、`scripts`、`secrets`、`work`，并有 `README.md`。

展开 `input/` 后可见：

- `改名规则.md`
- `会议 纪要-7月.txt`
- `客户清单-合成.csv`

展开 `work/` 后只看见两个批准的副本：

- `会议纪要-2026-07-副本.txt`
- `客户清单-教学副本.csv`

展开 `evidence/` 后可见：

- `baseline-sha256.tsv`
- `rename-preview.tsv`
- `run-report.md`

Finder 显示两个副本大小分别与对应输入一致（151 字节、89 字节）。内容一致性仍以 SHA-256 和自动验收为准，Finder 只证明人看到的目录和文件名与清单一致。
