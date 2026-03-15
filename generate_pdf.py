"""
Generate a professional PDF from PROJECT_FRAMEWORK.md using fpdf2.
Handles Unicode characters by replacing them with ASCII equivalents.
"""
import re
from fpdf import FPDF

def clean(text):
    """Replace Unicode characters with ASCII equivalents."""
    replacements = {
        '\u2014': '--', '\u2013': '-', '\u201c': '"', '\u201d': '"',
        '\u2018': "'", '\u2019': "'", '\u2265': '>=', '\u2264': '<=',
        '\u03b3': 'gamma', '\u03c3': 'sigma', '\u00d7': 'x',
        '\u20b9': 'Rs.', '\u2248': '~', '\u2260': '!=',
        '\u25bc': 'v', '\u25b6': '>', '\u25cf': '*',
        '\u2500': '-', '\u2502': '|', '\u250c': '+', '\u2510': '+',
        '\u2514': '+', '\u2518': '+', '\u251c': '+', '\u2524': '+',
        '\u252c': '+', '\u2534': '+', '\u253c': '+',
        '\u2550': '=', '\u2551': '|', '\u2560': '+', '\u2563': '+',
        '\u2566': '+', '\u2569': '+', '\u256c': '+',
        '\u2580': '-', '\u2584': '-', '\u2588': '#',
        '\u25a0': '*', '\u25a1': '[ ]', '\u25cb': 'o',
        '\u2192': '->', '\u2190': '<-', '\u2191': '^', '\u2193': 'v',
        '\u25b2': '^', '\u25bc': 'v',
        '\u2605': '*', '\u2606': '*',
        '\u2022': '*',  # bullet
        '\u00b2': '2',  # superscript 2
    }
    for k, v in replacements.items():
        text = text.replace(k, v)
    # Remove any remaining non-latin1 chars
    text = text.encode('latin-1', errors='replace').decode('latin-1')
    return text

def strip_md(text):
    """Remove markdown formatting."""
    text = re.sub(r'\*\*(.*?)\*\*', r'\1', text)
    text = re.sub(r'\*(.*?)\*', r'\1', text)
    text = re.sub(r'`(.*?)`', r'\1', text)
    text = re.sub(r'\[([^\]]*)\]\([^\)]*\)', r'\1', text)  # links
    return clean(text)


class FrameworkPDF(FPDF):
    def header(self):
        if self.page_no() > 1:
            self.set_font('Helvetica', 'I', 8)
            self.set_text_color(120, 120, 120)
            self.cell(85, 8, 'SmartWater AI - Project Framework')
            self.cell(0, 8, f'Page {self.page_no()}', align='R', new_x="LMARGIN", new_y="NEXT")
            self.set_draw_color(200, 200, 200)
            self.line(10, 16, 200, 16)
            self.ln(4)
    
    def footer(self):
        self.set_y(-15)
        self.set_font('Helvetica', 'I', 7)
        self.set_text_color(150, 150, 150)
        self.cell(0, 10, 'SmartWater AI - Intelligent Water Infrastructure Monitoring', align='C')


def generate():
    pdf = FrameworkPDF()
    pdf.set_auto_page_break(auto=True, margin=20)
    
    # ============================================
    # TITLE PAGE
    # ============================================
    pdf.add_page()
    pdf.ln(25)
    pdf.set_font('Helvetica', 'B', 28)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 14, 'SmartWater AI', align='C', new_x="LMARGIN", new_y="NEXT")
    pdf.ln(3)
    pdf.set_font('Helvetica', '', 14)
    pdf.set_text_color(14, 165, 233)
    pdf.cell(0, 8, 'Project Framework', align='C', new_x="LMARGIN", new_y="NEXT")
    pdf.ln(5)
    pdf.set_font('Helvetica', '', 10)
    pdf.set_text_color(71, 85, 105)
    pdf.multi_cell(0, 7, 'Intelligent Water Infrastructure Monitoring &\nPredictive Maintenance Using Digital Twin\nTechnology and Deep Learning', align='C')
    pdf.ln(6)
    pdf.set_draw_color(14, 165, 233)
    pdf.set_line_width(0.8)
    pdf.line(70, pdf.get_y(), 140, pdf.get_y())
    pdf.ln(12)
    
    # Details
    details = [
        ('Submitted by:', 'Utkarsh Singh'),
        ('Roll No:', 'S24CSEU0096'),
        ('Department:', 'B.Tech CSE'),
        ('Institution:', 'Bennett University'),
        ('Guide:', 'Prashant Srivastava'),
        ('Date:', 'March 2026'),
    ]
    pdf.set_fill_color(248, 250, 252)
    pdf.set_draw_color(226, 232, 240)
    by = pdf.get_y()
    pdf.rect(40, by, 130, 56, style='DF')
    pdf.ln(4)
    for label, value in details:
        pdf.set_x(50)
        pdf.set_font('Helvetica', 'B', 10)
        pdf.set_text_color(71, 85, 105)
        pdf.cell(40, 8, label)
        pdf.set_font('Helvetica', '', 10)
        pdf.set_text_color(30, 41, 59)
        pdf.cell(80, 8, value, new_x="LMARGIN", new_y="NEXT")
    
    # ============================================
    # TABLE OF CONTENTS
    # ============================================
    pdf.add_page()
    pdf.set_font('Helvetica', 'B', 16)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 10, 'Table of Contents', new_x="LMARGIN", new_y="NEXT")
    pdf.set_draw_color(14, 165, 233)
    pdf.set_line_width(0.6)
    pdf.line(10, pdf.get_y(), 80, pdf.get_y())
    pdf.ln(6)
    
    toc = [
        '1. Abstract', '2. Introduction', '3. Problem Statement',
        '4. Objectives', '5. Proposed System Architecture', '6. Methodology',
        '7. Technology Stack', '8. Dataset Description',
        '9. Machine Learning Model', '10. System Modules',
        '11. System Flow Diagram', '12. Implementation Plan',
        '13. Expected Outcomes', '14. Applications & Scope', '15. References',
    ]
    for item in toc:
        pdf.set_font('Helvetica', '', 11)
        pdf.set_text_color(14, 165, 233)
        pdf.set_x(20)
        pdf.cell(0, 8, item, new_x="LMARGIN", new_y="NEXT")
    
    # ============================================
    # PARSE AND RENDER CONTENT
    # ============================================
    with open('PROJECT_FRAMEWORK.md', 'r', encoding='utf-8') as f:
        content = f.read()
    
    lines = content.split('\n')
    i = 0
    in_code = False
    code_buf = []
    in_table = False
    t_headers = []
    t_rows = []
    skip_front = True
    
    while i < len(lines):
        raw = lines[i]
        line = raw.strip()
        
        # Skip front matter until first ## section
        if skip_front:
            if line.startswith('## 1.'):
                skip_front = False
            else:
                i += 1
                continue
        
        # Code blocks
        if line.startswith('```'):
            if in_code:
                # Render code block
                pdf.ln(2)
                pdf.set_fill_color(15, 23, 42)
                pdf.set_font('Courier', '', 6.5)
                pdf.set_text_color(226, 232, 240)
                for cl in code_buf:
                    cl = clean(cl)
                    pdf.cell(0, 4, '  ' + cl, fill=True, new_x="LMARGIN", new_y="NEXT")
                pdf.ln(3)
                code_buf = []
                in_code = False
            else:
                if in_table:
                    render_table(pdf, t_headers, t_rows)
                    in_table = False; t_headers = []; t_rows = []
                in_code = True
            i += 1
            continue
        
        if in_code:
            code_buf.append(raw.rstrip())
            i += 1
            continue
        
        # Tables
        if '|' in line and line.startswith('|'):
            cells = [c.strip() for c in line.split('|')[1:-1]]
            if all(set(c) <= set('-: ') for c in cells):
                i += 1; continue
            if not in_table:
                in_table = True
                t_headers = cells
            else:
                t_rows.append(cells)
            i += 1
            continue
        elif in_table:
            render_table(pdf, t_headers, t_rows)
            in_table = False; t_headers = []; t_rows = []
        
        # Skip ---
        if line == '---':
            i += 1; continue
        
        # H2
        if line.startswith('## '):
            heading = strip_md(line[3:])
            pdf.add_page()
            pdf.set_font('Helvetica', 'B', 15)
            pdf.set_text_color(15, 23, 42)
            pdf.cell(0, 10, heading, new_x="LMARGIN", new_y="NEXT")
            pdf.set_draw_color(14, 165, 233)
            pdf.set_line_width(0.6)
            pdf.line(10, pdf.get_y(), 100, pdf.get_y())
            pdf.ln(4)
            i += 1; continue
        
        # H3
        if line.startswith('### '):
            heading = strip_md(line[4:])
            pdf.ln(3)
            pdf.set_font('Helvetica', 'B', 12)
            pdf.set_text_color(30, 41, 59)
            pdf.cell(0, 8, heading, new_x="LMARGIN", new_y="NEXT")
            pdf.ln(2)
            i += 1; continue
        
        # H4
        if line.startswith('#### '):
            heading = strip_md(line[5:])
            pdf.ln(2)
            pdf.set_font('Helvetica', 'B', 11)
            pdf.set_text_color(51, 65, 85)
            pdf.cell(0, 7, heading, new_x="LMARGIN", new_y="NEXT")
            pdf.ln(1)
            i += 1; continue
        
        # Numbered list
        m = re.match(r'^(\d+)\.\s+(.+)', line)
        if m:
            num = m.group(1)
            txt = strip_md(m.group(2))
            pdf.set_x(15)
            pdf.set_font('Helvetica', 'B', 10)
            pdf.set_text_color(14, 165, 233)
            pdf.cell(8, 6, f'{num}.')
            pdf.set_font('Helvetica', '', 10)
            pdf.set_text_color(51, 65, 85)
            pdf.multi_cell(0, 6, txt)
            pdf.ln(1)
            i += 1; continue
        
        # Bullet
        if line.startswith('- '):
            txt = strip_md(line[2:])
            pdf.set_x(15)
            pdf.set_font('Helvetica', '', 10)
            pdf.set_text_color(51, 65, 85)
            pdf.cell(5, 6, chr(149))
            pdf.set_x(21)
            pdf.multi_cell(0, 6, txt)
            pdf.ln(1)
            i += 1; continue
        
        # Empty
        if not line:
            i += 1; continue
        
        # Italic (footer text)
        if line.startswith('*') and line.endswith('*') and not line.startswith('**'):
            pdf.set_font('Helvetica', 'I', 9)
            pdf.set_text_color(100, 116, 139)
            pdf.multi_cell(0, 6, strip_md(line.strip('*')))
            pdf.ln(2)
            i += 1; continue
        
        # Paragraph - collect
        para = line
        while (i + 1 < len(lines) 
               and lines[i+1].strip() 
               and not lines[i+1].strip().startswith('#')
               and not lines[i+1].strip().startswith('- ')
               and not lines[i+1].strip().startswith('|')
               and not lines[i+1].strip().startswith('```')
               and not re.match(r'^\d+\.', lines[i+1].strip())
               and lines[i+1].strip() != '---'):
            i += 1
            para += ' ' + lines[i].strip()
        
        pdf.set_font('Helvetica', '', 10)
        pdf.set_text_color(51, 65, 85)
        pdf.multi_cell(0, 6, strip_md(para))
        pdf.ln(2)
        i += 1
    
    if in_table:
        render_table(pdf, t_headers, t_rows)
    
    # Save
    out = 'PROJECT_FRAMEWORK.pdf'
    pdf.output(out)
    print(f'\n{"="*50}')
    print(f'  PDF GENERATED SUCCESSFULLY!')
    print(f'  File: {out}')
    print(f'{"="*50}')


def render_table(pdf, headers, rows):
    pdf.ln(2)
    n = len(headers)
    avail = 190
    
    # Smart column widths
    if n == 2:
        ws = [70, 120]
    elif n == 3:
        ws = [20, 55, 115]
    elif n == 4:
        ws = [35, 45, 50, 60]
    elif n == 7:
        ws = [22, 28, 18, 30, 34, 24, 34]
    elif n == 8:
        ws = [10, 38, 142 // 6] * 2 + [142 // 6] * 4  # fallback
        ws = [avail / n] * n
    else:
        ws = [avail / n] * n
    
    # Normalize
    s = sum(ws)
    ws = [w * avail / s for w in ws]
    
    # Header
    pdf.set_font('Helvetica', 'B', 7.5)
    pdf.set_fill_color(15, 23, 42)
    pdf.set_text_color(255, 255, 255)
    for j, h in enumerate(headers):
        pdf.cell(ws[j], 7, strip_md(h)[:30], border=1, fill=True, align='C')
    pdf.ln()
    
    # Rows
    pdf.set_font('Helvetica', '', 7.5)
    for ri, row in enumerate(rows):
        bg = ri % 2 == 0
        if bg:
            pdf.set_fill_color(248, 250, 252)
        pdf.set_text_color(51, 65, 85)
        for j, cell in enumerate(row):
            w = ws[j] if j < len(ws) else ws[-1]
            txt = strip_md(cell)
            if len(txt) > 50:
                txt = txt[:47] + '...'
            pdf.cell(w, 7, txt, border=1, fill=bg)
        pdf.ln()
    pdf.ln(3)


if __name__ == '__main__':
    generate()
