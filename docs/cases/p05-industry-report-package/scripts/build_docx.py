#!/usr/bin/env python3
"""Build the P05 synthetic industry report as a native DOCX."""

from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "outputs" / "星桥园区-AI办公培训试点复盘.raw.docx"

# Named preset override: this Chinese-first report uses one Unicode font for
# every OOXML script slot. LibreOffice ignored eastAsia-only fallbacks during
# the first two renders, so keeping Calibri for Latin text produced blank CJK
# glyphs. Arial Unicode MS is present on the host and renders both scripts.
CALIBRI = "Arial Unicode MS"
CJK_FONT = "Arial Unicode MS"
BLUE = RGBColor(0x2E, 0x74, 0xB5)
DARK_BLUE = RGBColor(0x1F, 0x4D, 0x78)
NAVY = RGBColor(0x20, 0x37, 0x48)
GRAY = RGBColor(0x55, 0x55, 0x55)
MUTED = RGBColor(0x70, 0x70, 0x70)
GOLD = RGBColor(0x9A, 0x73, 0x20)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)


def set_run_font(run, size=11, color=None, bold=None, italic=None, font=CALIBRI):
    run.font.name = font
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), font)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), font)
    run._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), CJK_FONT)
    run._element.get_or_add_rPr().rFonts.set(qn("w:cs"), CJK_FONT)
    run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def set_style_font(style, size, color=None, bold=None):
    style.font.name = CALIBRI
    style._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), CALIBRI)
    style._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), CALIBRI)
    style._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), CJK_FONT)
    style._element.get_or_add_rPr().rFonts.set(qn("w:cs"), CJK_FONT)
    style.font.size = Pt(size)
    if color is not None:
        style.font.color.rgb = color
    if bold is not None:
        style.font.bold = bold


def configure_styles(doc):
    normal = doc.styles["Normal"]
    set_style_font(normal, 11)
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.10

    h1 = doc.styles["Heading 1"]
    set_style_font(h1, 16, BLUE, True)
    h1.paragraph_format.space_before = Pt(16)
    h1.paragraph_format.space_after = Pt(8)
    h1.paragraph_format.keep_with_next = True

    h2 = doc.styles["Heading 2"]
    set_style_font(h2, 13, BLUE, True)
    h2.paragraph_format.space_before = Pt(12)
    h2.paragraph_format.space_after = Pt(6)
    h2.paragraph_format.keep_with_next = True

    h3 = doc.styles["Heading 3"]
    set_style_font(h3, 12, DARK_BLUE, True)
    h3.paragraph_format.space_before = Pt(8)
    h3.paragraph_format.space_after = Pt(4)
    h3.paragraph_format.keep_with_next = True

    citation = doc.styles.add_style("Table Citation", 1)
    set_style_font(citation, 9, MUTED)
    citation.paragraph_format.space_before = Pt(4)
    citation.paragraph_format.space_after = Pt(4)
    citation.paragraph_format.line_spacing = 1.0

    callout = doc.styles.add_style("Callout", 1)
    set_style_font(callout, 10.5, NAVY)
    callout.paragraph_format.space_before = Pt(6)
    callout.paragraph_format.space_after = Pt(8)
    callout.paragraph_format.left_indent = Inches(0.18)
    callout.paragraph_format.right_indent = Inches(0.18)
    callout.paragraph_format.line_spacing = 1.10


def set_page_geometry(section):
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.right_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)


def add_bottom_border(paragraph, color="D7DBE2", size="6"):
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = p_pr.find(qn("w:pBdr"))
    if p_bdr is None:
        p_bdr = OxmlElement("w:pBdr")
        p_pr.append(p_bdr)
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), size)
    bottom.set(qn("w:space"), "3")
    bottom.set(qn("w:color"), color)
    p_bdr.append(bottom)


def add_field(paragraph, instruction):
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = instruction
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "1"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run = paragraph.add_run()
    set_run_font(run, 9, MUTED)
    run._r.extend([begin, instr, separate, text, end])


def configure_header_footer(section):
    header = section.header
    p = header.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run("星桥园区  |  AI 办公培训试点复盘（教学合成）")
    set_run_font(r, 9, MUTED, bold=True)
    add_bottom_border(p)

    footer = section.footer
    fp = footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    fp.paragraph_format.space_before = Pt(2)
    fr = fp.add_run("内部教学材料  ·  采用结论前人工确认  ·  第 ")
    set_run_font(fr, 8.5, MUTED)
    add_field(fp, " PAGE ")
    fr2 = fp.add_run(" 页")
    set_run_font(fr2, 8.5, MUTED)


def add_numbering(doc, kind):
    numbering = doc.part.numbering_part.element
    existing_abs = [
        int(e.get(qn("w:abstractNumId")))
        for e in numbering.findall(qn("w:abstractNum"))
    ]
    existing_num = [
        int(e.get(qn("w:numId"))) for e in numbering.findall(qn("w:num"))
    ]
    abstract_id = max(existing_abs + [0]) + 1
    num_id = max(existing_num + [0]) + 1

    abstract = OxmlElement("w:abstractNum")
    abstract.set(qn("w:abstractNumId"), str(abstract_id))
    multi = OxmlElement("w:multiLevelType")
    multi.set(qn("w:val"), "singleLevel")
    abstract.append(multi)

    lvl = OxmlElement("w:lvl")
    lvl.set(qn("w:ilvl"), "0")
    start = OxmlElement("w:start")
    start.set(qn("w:val"), "1")
    fmt = OxmlElement("w:numFmt")
    fmt.set(qn("w:val"), "bullet" if kind == "bullet" else "decimal")
    text = OxmlElement("w:lvlText")
    text.set(qn("w:val"), "•" if kind == "bullet" else "%1.")
    jc = OxmlElement("w:lvlJc")
    jc.set(qn("w:val"), "left")
    p_pr = OxmlElement("w:pPr")
    tabs = OxmlElement("w:tabs")
    tab = OxmlElement("w:tab")
    tab.set(qn("w:val"), "num")
    tab.set(qn("w:pos"), "720")
    tabs.append(tab)
    ind = OxmlElement("w:ind")
    ind.set(qn("w:left"), "720")
    ind.set(qn("w:hanging"), "360")
    spacing = OxmlElement("w:spacing")
    spacing.set(qn("w:after"), "160")
    spacing.set(qn("w:line"), "280")
    spacing.set(qn("w:lineRule"), "auto")
    p_pr.extend([tabs, ind, spacing])
    lvl.extend([start, fmt, text, jc, p_pr])
    abstract.append(lvl)
    numbering.append(abstract)

    num = OxmlElement("w:num")
    num.set(qn("w:numId"), str(num_id))
    abs_id = OxmlElement("w:abstractNumId")
    abs_id.set(qn("w:val"), str(abstract_id))
    num.append(abs_id)
    numbering.append(num)
    return num_id


def add_list_item(doc, text, num_id):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.167
    p_pr = p._p.get_or_add_pPr()
    num_pr = OxmlElement("w:numPr")
    ilvl = OxmlElement("w:ilvl")
    ilvl.set(qn("w:val"), "0")
    num = OxmlElement("w:numId")
    num.set(qn("w:val"), str(num_id))
    num_pr.extend([ilvl, num])
    p_pr.append(num_pr)
    r = p.add_run(text)
    set_run_font(r)
    return p


def shade_cell(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=80, start=120, bottom=80, end=120):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.find(qn("w:tcMar"))
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for side, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        element = tc_mar.find(qn(f"w:{side}"))
        if element is None:
            element = OxmlElement(f"w:{side}")
            tc_mar.append(element)
        element.set(qn("w:w"), str(value))
        element.set(qn("w:type"), "dxa")


def set_table_geometry(table, widths):
    assert sum(widths) == 9360
    table.autofit = False
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    tbl_pr = table._tbl.tblPr

    layout = tbl_pr.find(qn("w:tblLayout"))
    if layout is None:
        layout = OxmlElement("w:tblLayout")
        tbl_pr.append(layout)
    layout.set(qn("w:type"), "fixed")

    tbl_w = tbl_pr.find(qn("w:tblW"))
    tbl_w.set(qn("w:w"), "9360")
    tbl_w.set(qn("w:type"), "dxa")

    indent = tbl_pr.find(qn("w:tblInd"))
    if indent is None:
        indent = OxmlElement("w:tblInd")
        tbl_pr.append(indent)
    indent.set(qn("w:w"), "120")
    indent.set(qn("w:type"), "dxa")

    borders = tbl_pr.find(qn("w:tblBorders"))
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        e = borders.find(qn(f"w:{edge}"))
        if e is None:
            e = OxmlElement(f"w:{edge}")
            borders.append(e)
        e.set(qn("w:val"), "single")
        e.set(qn("w:sz"), "4")
        e.set(qn("w:color"), "D7DBE2")

    grid = table._tbl.tblGrid
    for child in list(grid):
        grid.remove(child)
    for width in widths:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        grid.append(col)

    for row_index, row in enumerate(table.rows):
        for col_index, cell in enumerate(row.cells):
            cell.width = Inches(widths[col_index] / 1440)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.find(qn("w:tcW"))
            tc_w.set(qn("w:w"), str(widths[col_index]))
            tc_w.set(qn("w:type"), "dxa")
            set_cell_margins(cell)
            for p in cell.paragraphs:
                p.paragraph_format.space_before = Pt(0)
                p.paragraph_format.space_after = Pt(3)
                p.paragraph_format.line_spacing = 1.0
                for run in p.runs:
                    set_run_font(run, 9.5, bold=(row_index == 0))
            if row_index == 0:
                shade_cell(cell, "F2F4F7")
        if row_index == 0:
            tr_pr = row._tr.get_or_add_trPr()
            header = OxmlElement("w:tblHeader")
            header.set(qn("w:val"), "true")
            tr_pr.append(header)


def add_table(doc, headers, rows, widths, citation):
    table = doc.add_table(rows=1, cols=len(headers))
    for i, text in enumerate(headers):
        table.rows[0].cells[i].text = text
    for values in rows:
        cells = table.add_row().cells
        for i, text in enumerate(values):
            cells[i].text = str(text)
    set_table_geometry(table, widths)
    p = doc.add_paragraph(citation, style="Table Citation")
    return table


def add_body(doc, text, bold_prefix=None):
    p = doc.add_paragraph()
    if bold_prefix and text.startswith(bold_prefix):
        r1 = p.add_run(bold_prefix)
        set_run_font(r1, bold=True, color=NAVY)
        r2 = p.add_run(text[len(bold_prefix):])
        set_run_font(r2)
    else:
        r = p.add_run(text)
        set_run_font(r)
    return p


def add_callout(doc, title, text):
    p = doc.add_paragraph(style="Callout")
    p_pr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), "F4F6F9")
    p_pr.append(shd)
    r1 = p.add_run(f"{title}  ")
    set_run_font(r1, 10.5, NAVY, bold=True)
    r2 = p.add_run(text)
    set_run_font(r2, 10.5, NAVY)


def add_cover(doc):
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(110)

    kicker = doc.add_paragraph()
    kicker.alignment = WD_ALIGN_PARAGRAPH.CENTER
    kicker.paragraph_format.space_after = Pt(18)
    r = kicker.add_run("试点复盘报告  ·  教学合成")
    set_run_font(r, 10.5, GOLD, bold=True)

    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title.paragraph_format.space_after = Pt(8)
    r = title.add_run("星桥园区 AI 办公培训试点复盘")
    set_run_font(r, 30, NAVY, bold=True)

    subtitle = doc.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    subtitle.paragraph_format.space_after = Pt(28)
    r = subtitle.add_run("管理层报告材料包")
    set_run_font(r, 15, DARK_BLUE)

    meta = doc.add_paragraph()
    meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    meta.paragraph_format.space_after = Pt(70)
    r = meta.add_run("版本：2026-07-29  |  决策：是否进入第二阶段小范围试点")
    set_run_font(r, 10.5, GRAY)

    notice = doc.add_paragraph()
    notice.alignment = WD_ALIGN_PARAGRAPH.CENTER
    notice.paragraph_format.space_after = Pt(8)
    r = notice.add_run("所有组织、姓名、数据和会议内容均为教学合成")
    set_run_font(r, 11, GOLD, bold=True)
    notice2 = doc.add_paragraph()
    notice2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = notice2.add_run("本报告不代表真实培训效果；采用结论前必须人工确认")
    set_run_font(r, 10.5, MUTED)


def build():
    doc = Document()
    configure_styles(doc)
    section = doc.sections[0]
    set_page_geometry(section)
    configure_header_footer(section)
    bullet_id = add_numbering(doc, "bullet")
    decimal_id = add_numbering(doc, "decimal")

    props = doc.core_properties
    props.title = "星桥园区 AI 办公培训试点复盘（教学合成）"
    props.subject = "第10章合成办公文档验收案例"
    props.keywords = "教学合成,办公文档,来源追踪,人工确认"
    props.creator = ""
    props.last_modified_by = ""
    props.comments = "All names and data are synthetic."

    add_cover(doc)
    doc.add_page_break()

    doc.add_heading("管理层摘要", level=1)
    add_callout(
        doc,
        "建议",
        "不直接全面推广。仅在来源追踪、模板复用和权限检查三项门槛全部通过时，考虑第二阶段小范围试点。[S05]",
    )
    add_body(
        doc,
        "首轮试点共 3 场，42 人报名、36 人到场，收回 30 份有效反馈；其中 24 份认为模板较易复用。[S03] 这些数据为教学合成，自评不能解释为效率提升。",
    )
    add_body(
        doc,
        "多选反馈中，来源追踪困难、格式返工、权限边界不清分别被提及 11、9、7 次。[S03] 它们是提及次数，不能相加成人数，也不能证明因果关系。",
    )
    add_table(
        doc,
        ["决策问题", "当前回答", "证据与限制"],
        [
            ["是否全面推广", "否", "会议已决定不直接全面推广。[S05]"],
            ["是否继续验证", "有条件", "三项门槛全部通过后，才考虑小范围试点。[S05]"],
            ["是否证明提效", "否", "现有数据为自评与提及次数。[S03]"],
            ["能否对外发布", "否", "采购、连接器和发布均未决定。[S05]"],
        ],
        [2160, 1440, 5760],
        "表 1　管理层决策摘要。来源：S03、S05；所有内容均为教学合成。",
    )
    doc.add_heading("需要管理层确认", level=2)
    for item in [
        "是否接受三项门槛作为第二阶段的进入条件；",
        "谁负责 A-03，以及该行动的截止日期；",
        "第二阶段预算、覆盖部门与资料分类规则；",
        "是否继续保持不接真实客户资料、不连接外部系统的边界。",
    ]:
        add_list_item(doc, item, bullet_id)

    doc.add_page_break()
    doc.add_heading("1　任务、输入与方法", level=1)
    add_body(
        doc,
        "本报告回答“是否进入第二阶段小范围试点”，不回答市场规模、采购选型或真实投资回报。[S01] 输入由七类文件构成，所有来源在处理前登记，原件保持不变。",
    )
    add_table(
        doc,
        ["来源", "材料", "用于回答", "禁止外推"],
        [
            ["S01", "任务书", "问题、读者、边界", "不扩展为采购任务"],
            ["S02", "来源登记表", "来源状态", "不替代内容证据"],
            ["S03", "试点数据", "规模与反馈", "不写成真实提效"],
            ["S04", "五角色笔记", "需求主题", "不写频率与代表性"],
            ["S05", "会议纪要", "决定与行动", "不补猜缺失字段"],
            ["S06", "培训文章", "方法与讲义", "不冒充外部研究"],
            ["S07", "交付规则", "格式与验收", "不替代人工批准"],
        ],
        [900, 1680, 2700, 4080],
        "表 2　七类输入与使用边界。来源：S01—S07。",
    )
    doc.add_heading("1.1　方法", level=2)
    for item in [
        "冻结输入并记录 SHA-256；",
        "建立来源—主张矩阵，只保留可回溯主张；",
        "把事实、判断、建议和行动分开；",
        "先审 Markdown 与 CSV，再生成原生 DOCX；",
        "执行结构、无障碍、元数据和逐页视觉检查。",
    ]:
        add_list_item(doc, item, decimal_id)
    add_callout(
        doc,
        "限制",
        "访谈笔记只支持主题存在，不支持出现比例；30 份反馈不能代表未参与者或全园区人员。[S03、S04]",
    )

    doc.add_page_break()
    doc.add_heading("2　试点快照与需求主题", level=1)
    add_table(
        doc,
        ["指标", "结果", "解释边界"],
        [
            ["试点场次", "3 场", "按合成签到汇总"],
            ["报名 / 到场", "42 / 36 人", "报名不等于到场"],
            ["有效反馈", "30 份", "只统计字段完整记录"],
            ["模板较易复用", "24 份", "自评，不是效率测量"],
            ["来源追踪困难", "11 次提及", "多选提及次数"],
            ["格式返工", "9 次提及", "多选提及次数"],
            ["权限边界不清", "7 次提及", "多选提及次数"],
        ],
        [2700, 1800, 4860],
        "表 3　首轮试点快照。来源：S03；数据为教学合成。",
    )
    doc.add_heading("2.1　材料共同指向的三个工作问题", level=2)
    add_body(
        doc,
        "来源追踪。反馈中该项被提及 11 次；访谈笔记也出现“哪些数字能写进摘要”“管理层材料先给决策”等主题。[S03、S04] 当前可以判断来源追踪需要进入下一阶段验收，但不能判断它是所有学员的首要问题。",
        "来源追踪。",
    )
    add_body(
        doc,
        "格式返工。反馈记录 9 次提及；一线学员笔记提醒“文件打开正常不代表标题、表格和分页可交付”。[S03、S04] 因此第二阶段应把结构检查与逐页渲染同时列为完成证据。",
        "格式返工。",
    )
    add_body(
        doc,
        "权限边界。反馈记录 7 次提及；信息安全角色要求材料进入工具前确认分类、授权和外发规则。[S03、S04] 本报告据此建议继续使用脱敏或合成材料，不据此宣称已满足企业合规。",
        "权限边界。",
    )

    doc.add_page_break()
    doc.add_heading("3　第二阶段门槛与行动计划", level=1)
    add_body(
        doc,
        "复盘会决定不直接全面推广。若进入第二阶段，来源追踪、模板复用和权限检查三项门槛必须全部通过，且仍使用脱敏或合成材料。[S05]",
    )
    add_table(
        doc,
        ["门槛", "通过证据", "失败处理"],
        [
            ["来源追踪", "关键数字与决定均有来源 ID", "退回来源矩阵"],
            ["模板复用", "两份合成报告均通过同一验收表", "记录差异并修模板"],
            ["权限检查", "资料分类、授权与外发状态完整", "停止处理并回问"],
        ],
        [1800, 3960, 3600],
        "表 4　第二阶段进入门槛。依据：S05；验收表达结合 S06、S07。",
    )
    doc.add_heading("3.1　行动项", level=2)
    add_table(
        doc,
        ["编号", "行动", "负责人", "截止", "状态"],
        [
            ["A-01", "整理来源卡模板", "林澄", "2026-08-05", "未开始"],
            ["A-02", "用两份合成报告测试摘要模板", "周岚", "2026-08-07", "未开始"],
            ["A-03", "建立企业资料分类确认表", "待确认", "待确认", "待确认"],
        ],
        [900, 3960, 1260, 1620, 1620],
        "表 5　行动项登记表。来源：S05；A-03 缺失字段未补猜。",
    )
    doc.add_heading("3.2　未决事项", level=2)
    for item in ["第二阶段预算；", "覆盖部门；", "正式采购或连接器接入；", "对外发布。"]:
        add_list_item(doc, item, bullet_id)

    doc.add_page_break()
    doc.add_heading("附录 A　来源—主张审计", level=1)
    add_table(
        doc,
        ["主张", "来源", "状态", "限制"],
        [
            ["试点规模与有效反馈", "S03", "可用", "合成汇总"],
            ["24 份模板自评", "S03", "可用", "不是效率"],
            ["11 / 9 / 7 次提及", "S03", "可用", "不是人数"],
            ["五角色需求主题", "S04", "可用", "不支持频率"],
            ["不全面推广", "S05", "可用", "合成决定"],
            ["三项进入门槛", "S05", "可用", "预算未定"],
            ["A-03 负责人和日期", "S05", "待确认", "不得补猜"],
        ],
        [3780, 1080, 1260, 3240],
        "表 A-1　关键主张审计。详细矩阵见材料包中的 source-matrix.md。",
    )
    doc.add_heading("附录 B　文档验收清单", level=1)
    for item in [
        "输入文件数量与哈希在执行前后完全一致；",
        "数字、决定和行动项均可回到来源 ID；",
        "缺失字段保留“待确认”；",
        "标题层级连续，表格首行标记为表头；",
        "页面、边距、表格宽度和页眉页脚符合预设；",
        "个人作者元数据和自定义属性已清理；",
        "每一页均已渲染并检查裁切、重叠、字体和分页；",
        "发送、上传、采用或覆盖正式模板前暂停。",
    ]:
        add_list_item(doc, item, bullet_id)
    add_callout(
        doc,
        "最终状态",
        "内容、结构与视觉检查通过，只代表材料包可供人工审阅；不代表建议已获批准或可以对外发送。",
    )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    build()
