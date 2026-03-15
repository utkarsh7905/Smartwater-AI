"""
Generate UI Design Prototype PDF with screenshots and write-up
"""
from fpdf import FPDF
from pathlib import Path

IMG_DIR = Path(__file__).parent

class UIDPDF(FPDF):
    def header(self):
        if self.page_no() > 1:
            self.set_font('Helvetica', 'I', 8)
            self.set_text_color(120, 120, 120)
            self.cell(85, 8, 'SmartWater AI - UI Design Prototype')
            self.cell(0, 8, f'Page {self.page_no()}', align='R', new_x="LMARGIN", new_y="NEXT")
            self.set_draw_color(200, 200, 200)
            self.line(10, 16, 200, 16)
            self.ln(4)

    def footer(self):
        self.set_y(-15)
        self.set_font('Helvetica', 'I', 7)
        self.set_text_color(150, 150, 150)
        self.cell(0, 10, 'Utkarsh Singh | S24CSEU0096 | Bennett University | B.Tech CSE', align='C')


def generate():
    pdf = UIDPDF()
    pdf.set_auto_page_break(auto=True, margin=20)

    # ===== TITLE PAGE =====
    pdf.add_page()
    pdf.ln(30)
    pdf.set_font('Helvetica', 'B', 26)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 14, 'User Interface Design', align='C', new_x="LMARGIN", new_y="NEXT")
    pdf.set_font('Helvetica', '', 16)
    pdf.set_text_color(14, 165, 233)
    pdf.cell(0, 10, '[Prototype]', align='C', new_x="LMARGIN", new_y="NEXT")
    pdf.ln(4)
    pdf.set_font('Helvetica', '', 12)
    pdf.set_text_color(71, 85, 105)
    pdf.cell(0, 8, 'SmartWater AI Dashboard', align='C', new_x="LMARGIN", new_y="NEXT")
    pdf.cell(0, 8, 'Intelligent Water Infrastructure Monitoring', align='C', new_x="LMARGIN", new_y="NEXT")
    pdf.ln(8)
    pdf.set_draw_color(14, 165, 233)
    pdf.set_line_width(0.8)
    pdf.line(70, pdf.get_y(), 140, pdf.get_y())
    pdf.ln(12)

    # Student details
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

    # ===== WRITE-UP PAGE =====
    pdf.add_page()
    pdf.set_font('Helvetica', 'B', 16)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 10, 'User-Centered Design: Salient Points', new_x="LMARGIN", new_y="NEXT")
    pdf.set_draw_color(14, 165, 233)
    pdf.set_line_width(0.6)
    pdf.line(10, pdf.get_y(), 120, pdf.get_y())
    pdf.ln(6)

    writeup = (
        'The SmartWater AI dashboard follows User-Centered Design (UCD) principles by placing the '
        'water utility operator\'s cognitive workflow at the core of every design decision. The interface '
        'adopts Shneiderman\'s Visual Information Seeking Mantra -- "Overview first, zoom and filter, '
        'then details-on-demand" -- through a layered architecture: the Digital Twin network map (Fig. 1) '
        'provides spatial overview of all 905 pipes with colour-coded status (Normal/Warning/Critical) '
        'and animated flow particles, while KPI sensor tiles (Fig. 3) surface key metrics (pressure, '
        'flow, alerts, AI confidence) at a glance. Navigation tabs enable progressive disclosure -- '
        'users start at Overview, then drill into Analytics for time-series charts comparing historical '
        'vs. LSTM-predicted pressure, or into Prediction Reports (Fig. 4) for actionable at-risk '
        'infrastructure tables ranked by failure probability. The glassmorphism dark-theme design reduces '
        'eye strain during 24/7 monitoring shifts, while Inter typography ensures readability. Interactive '
        'tooltips, real-time auto-refresh, and a floating AquaBot chat agent support learnability and '
        'error recovery -- key UCD heuristics. The responsive layout ensures usability across desktop '
        'control rooms and tablet field devices.'
    )

    pdf.set_font('Helvetica', '', 11)
    pdf.set_text_color(51, 65, 85)
    pdf.multi_cell(0, 7, writeup)
    pdf.ln(6)

    # UCD characteristics table
    pdf.set_font('Helvetica', 'B', 13)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 10, 'How it Meets UCD Characteristics', new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)

    characteristics = [
        ('UCD Principle', 'Implementation in SmartWater AI'),
        ('Visibility of System Status', 'Real-time KPI tiles, system health indicator, live timestamp, animated flow particles'),
        ('Match with Real World', 'Digital Twin maps L-Town network to Delhi zones (Rohini, CP, Mayur Vihar) using familiar geography'),
        ('User Control & Freedom', 'Tab-based navigation (Overview/Network/Analytics/Reports), time range selectors (24H/7D/30D)'),
        ('Consistency & Standards', 'Uniform glassmorphism card design, consistent colour coding (teal=normal, amber=warning, red=critical)'),
        ('Error Prevention', 'Automated alerts at threshold limits, AI confidence scoring prevents false alarm fatigue'),
        ('Recognition over Recall', 'Colour-coded pipe status, icon-based navigation, visual progress rings for AI confidence'),
        ('Flexibility & Efficiency', 'Quick-glance KPI tiles for experts, detailed deep-dive sections for thorough analysis'),
        ('Aesthetic & Minimal Design', 'Dark theme with glassmorphism reduces clutter, Inter font ensures clean readability'),
    ]

    # Table header
    pdf.set_font('Helvetica', 'B', 8)
    pdf.set_fill_color(15, 23, 42)
    pdf.set_text_color(255, 255, 255)
    pdf.cell(55, 8, characteristics[0][0], border=1, fill=True, align='C')
    pdf.cell(135, 8, characteristics[0][1], border=1, fill=True, align='C')
    pdf.ln()

    # Table rows
    pdf.set_font('Helvetica', '', 8)
    for idx, (principle, impl) in enumerate(characteristics[1:]):
        bg = idx % 2 == 0
        if bg:
            pdf.set_fill_color(248, 250, 252)
        pdf.set_text_color(14, 165, 233)
        pdf.set_font('Helvetica', 'B', 8)
        
        # Calculate row height based on content
        lines_needed = max(1, len(impl) // 60 + 1)
        row_h = 7 * lines_needed
        
        y_before = pdf.get_y()
        x_before = pdf.get_x()
        
        # Draw cells
        pdf.set_text_color(30, 41, 59)
        pdf.set_font('Helvetica', 'B', 8)
        pdf.cell(55, row_h, principle, border=1, fill=bg)
        pdf.set_font('Helvetica', '', 8)
        pdf.set_text_color(51, 65, 85)
        pdf.cell(135, row_h, impl[:90], border=1, fill=bg)
        pdf.ln()

    # ===== FIGURE PAGES =====
    figures = [
        ('ui_fig1_overview.png', 'Fig 1: Dashboard Overview -- Digital Twin Network Map',
         'The main overview shows the interactive Digital Twin of the L-Town water distribution network with colour-coded pipe status, animated flow particles, sensor nodes (S1-S6), zone mapping (Rohini, CP Block, Mayur Vihar), and facility indicators (WTP, Tanks).'),
        ('ui_fig2_network_map.png', 'Fig 2: Network Map -- Leak Event Timeline',
         'The Network Map tab displays the Digital Twin alongside the Leak Event Timeline section, showing real BattLeDIM leak events sourced from Leakages_Year1.csv for historical analysis.'),
        ('ui_fig3_analytics.png', 'Fig 3: Analytics -- KPI Tiles & Time-Series Chart',
         'The Analytics tab presents four KPI sensor tiles (Avg Pressure: 4.0 Bar, Flow Rate: 906 L/s, Active Alerts, AI Confidence: 91.9%) alongside the interactive time-series chart comparing historical vs. LSTM-predicted pressure with confidence bands.'),
        ('ui_fig4_predictions.png', 'Fig 4: Prediction Reports -- At-Risk Infrastructure',
         'The Prediction Reports tab shows the predictive maintenance table ranking pipes by failure probability, with fields for Pipe ID, Location, Age, Failure Probability (visual bars), Estimated Time to Burst, Priority (Critical/Normal), and recommended Action.'),
    ]

    for img_file, title, desc in figures:
        pdf.add_page()
        pdf.set_font('Helvetica', 'B', 14)
        pdf.set_text_color(15, 23, 42)
        pdf.cell(0, 10, title, new_x="LMARGIN", new_y="NEXT")
        pdf.set_draw_color(14, 165, 233)
        pdf.set_line_width(0.4)
        pdf.line(10, pdf.get_y(), 80, pdf.get_y())
        pdf.ln(4)

        # Insert image
        img_path = IMG_DIR / img_file
        if img_path.exists():
            pdf.image(str(img_path), x=10, w=190)
        else:
            pdf.set_font('Helvetica', 'I', 10)
            pdf.set_text_color(200, 50, 50)
            pdf.cell(0, 10, f'[Image not found: {img_file}]', new_x="LMARGIN", new_y="NEXT")

        pdf.ln(4)
        pdf.set_font('Helvetica', '', 9)
        pdf.set_text_color(71, 85, 105)
        pdf.multi_cell(0, 6, desc)

    # Save
    out = 'UI_DESIGN_PROTOTYPE.pdf'
    pdf.output(out)
    print(f'\n{"="*50}')
    print(f'  PDF GENERATED SUCCESSFULLY!')
    print(f'  File: {out}')
    print(f'{"="*50}')


if __name__ == '__main__':
    generate()
