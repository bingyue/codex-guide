# 中文字体渲染失败记录

日期：2026-07-29

## 现象

首轮 DOCX 结构校验为 31/31、无障碍审计为 0 问题，但 `render_docx.py` 生成的 6 页 PNG 中，中文显示为空框或完全缺失，只剩数字、拉丁字母和来源 ID。

## 排查

1. 首轮仅设置 `w:eastAsia="PingFang SC"`，失败；
2. 第二轮改为 `Arial Unicode MS` 并补齐 `w:cs`，仍失败；
3. 第三轮把所有 OOXML 字体槽统一为 `Arial Unicode MS`，结构仍正确，但默认渲染仍失败；
4. 检查 PDF 字体表，发现打包的 LibreOffice 把中文替换为不含 CJK 字形的内置字体；
5. 使用打包 LibreOffice 自带的 Fontconfig 配置，并把一次性用户配置目录中的 Unicode 字体加入扫描路径，PDF 字体表出现 `ArialUnicodeMS`，6 页中文恢复。

## 最终命令要点

```bash
HOME="<一次性 LibreOffice 配置目录>" \
FONTCONFIG_FILE="<LibreOffice Resources>/fontconfig/fonts.conf" \
FONTCONFIG_PATH="<LibreOffice Resources>/fontconfig" \
soffice --headless \
  -env:UserInstallation="file://<一次性 LibreOffice 配置目录>" \
  --convert-to pdf \
  --outdir "<渲染目录>" \
  "outputs/星桥园区-AI办公培训试点复盘.docx"
```

一次性配置目录只放本机已有字体的临时副本，没有修改系统字体或长期安装软件。临时渲染目录已移出项目，项目只保留最终 6 页与本记录。

## 结论

“DOCX 可解压、结构正确、无障碍检查通过”仍不足以证明中文可见。逐页渲染发现了机器结构检查无法覆盖的字体替换故障。本章因此把结构检查和视觉检查列为两个独立验收门。
