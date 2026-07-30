# M05-1：改扩展名不等于转换格式

`renamed-as-report.pdf` 的内容是教学合成纯文本，故意使用 `.pdf` 扩展名。运行 `file renamed-as-report.pdf` 会识别为 Unicode text，而不是真正的 PDF。

本案例只用于说明：扩展名是名称的一部分，不能改变文件内部结构。真实 Word、Excel、PPT 和 PDF 应使用兼容工具另存或转换，并在目标应用中检查版式。
