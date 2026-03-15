"""
Generate Architecture Diagrams PDF with write-up and 4 diagrams
"""
from fpdf import FPDF
from pathlib import Path

IMG_DIR = Path(__file__).parent

class DiagPDF(FPDF):
    def header(self):
        if self.page_no() > 1:
            self.set_font('Helvetica', 'I', 8)
            self.set_text_color(120, 120, 120)
            self.cell(85, 8, 'SmartWater AI - Architecture Diagrams')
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
    pdf = DiagPDF()
    pdf.set_auto_page_break(auto=True, margin=20)

    # ===== TITLE PAGE =====
    pdf.add_page()
    pdf.ln(30)
    pdf.set_font('Helvetica', 'B', 24)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 14, 'System Architecture & Diagrams', align='C', new_x="LMARGIN", new_y="NEXT")
    pdf.ln(3)
    pdf.set_font('Helvetica', '', 14)
    pdf.set_text_color(14, 165, 233)
    pdf.cell(0, 10, 'SmartWater AI', align='C', new_x="LMARGIN", new_y="NEXT")
    pdf.ln(3)
    pdf.set_font('Helvetica', '', 10)
    pdf.set_text_color(71, 85, 105)
    pdf.cell(0, 7, 'Intelligent Water Infrastructure Monitoring & Predictive Maintenance', align='C', new_x="LMARGIN", new_y="NEXT")
    pdf.ln(6)
    pdf.set_draw_color(14, 165, 233)
    pdf.set_line_width(0.8)
    pdf.line(70, pdf.get_y(), 140, pdf.get_y())
    pdf.ln(12)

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
    pdf.set_font('Helvetica', 'B', 15)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 10, 'Overall Architecture & Design Diagrams', new_x="LMARGIN", new_y="NEXT")
    pdf.set_draw_color(14, 165, 233)
    pdf.set_line_width(0.6)
    pdf.line(10, pdf.get_y(), 110, pdf.get_y())
    pdf.ln(6)

    writeup = (
        'SmartWater AI employs a four-tier layered architecture (Fig. 1) separating concerns '
        'across Data, Business Logic, API Gateway, and Presentation layers. The Data Layer '
        'ingests BattLeDIM SCADA sensor readings (pressure/flow CSV files) from the L-Town '
        'network. The Business Logic Layer processes this through a Python data pipeline '
        '(normalization, sliding window, augmentation) and feeds it to the LSTM neural network '
        '(64-32 stacked units with BatchNorm and Dropout) for three-class leak classification. '
        'The API Gateway Layer exposes RESTful endpoints via FastAPI, serving predictions, '
        'historical data, and analytics to the Presentation Layer -- a responsive HTML/CSS/JS '
        'dashboard featuring an SVG-based Digital Twin, Canvas charts, and glassmorphism-styled '
        'KPI tiles. The Use Case Diagram (Fig. 2) identifies three actors: Water Utility Operator, '
        'Field Technician, and LSTM AI Engine, interacting through eight core use cases. The '
        'Activity Diagram (Fig. 3) models the real-time leak detection workflow from data '
        'ingestion to alert generation. The Solution Diagram (Fig. 4) illustrates the end-to-end '
        'technology pipeline connecting SCADA sensors to the web dashboard.'
    )

    pdf.set_font('Helvetica', '', 10.5)
    pdf.set_text_color(51, 65, 85)
    pdf.multi_cell(0, 6.5, writeup)
    pdf.ln(6)

    # Diagram descriptions table
    pdf.set_font('Helvetica', 'B', 12)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 10, 'Diagram Summary', new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)

    rows = [
        ('Fig 1', 'Architecture Diagram', 'Four-tier layered architecture: Data, Business Logic, API Gateway, Presentation'),
        ('Fig 2', 'Use Case Diagram', 'Three actors (Operator, Technician, AI) with eight system use cases'),
        ('Fig 3', 'Activity Diagram', 'Leak detection workflow from SCADA ingestion to dashboard alert'),
        ('Fig 4', 'Solution Diagram', 'End-to-end technology pipeline: Sensors -> Pipeline -> LSTM -> API -> Dashboard'),
    ]

    pdf.set_font('Helvetica', 'B', 8)
    pdf.set_fill_color(15, 23, 42)
    pdf.set_text_color(255, 255, 255)
    pdf.cell(15, 7, 'Fig', border=1, fill=True, align='C')
    pdf.cell(45, 7, 'Diagram Type', border=1, fill=True, align='C')
    pdf.cell(130, 7, 'Description', border=1, fill=True, align='C')
    pdf.ln()

    pdf.set_font('Helvetica', '', 8)
    for idx, (fig, dtype, desc) in enumerate(rows):
        bg = idx % 2 == 0
        if bg:
            pdf.set_fill_color(248, 250, 252)
        pdf.set_text_color(14, 165, 233)
        pdf.set_font('Helvetica', 'B', 8)
        pdf.cell(15, 7, fig, border=1, fill=bg, align='C')
        pdf.set_text_color(30, 41, 59)
        pdf.cell(45, 7, dtype, border=1, fill=bg)
        pdf.set_font('Helvetica', '', 8)
        pdf.set_text_color(51, 65, 85)
        pdf.cell(130, 7, desc, border=1, fill=bg)
        pdf.ln()

    # ===== DIAGRAM PAGES =====
    diagrams = [
        ('diag_architecture.png', 'Fig 1: Overall System Architecture Diagram',
         'The layered architecture separates the system into four tiers: Data Layer (BattLeDIM CSV, L-Town model), Business Logic Layer (LSTM, Anomaly Detector, RUL Estimator, Data Pipeline), API Gateway (FastAPI REST endpoints), and Presentation Layer (Digital Twin, KPI Dashboard, Charts, Prediction Tables).'),
        ('diag_usecase.png', 'Fig 2: Use Case Diagram',
         'Identifies three primary actors -- Water Utility Operator, Field Technician, and LSTM AI Engine -- interacting with eight core use cases: View Digital Twin, Monitor KPIs, Analyze Trends, View Alerts, Generate Predictions, View At-Risk Pipes, Calculate Water Loss, and Export Reports.'),
        ('diag_activity.png', 'Fig 3: Activity Diagram -- Leak Detection Workflow',
         'Models the real-time processing flow: SCADA data ingestion, preprocessing and normalization, sliding window creation, LSTM inference, severity classification (Normal/Warning/Critical), RUL calculation, alert generation, and dashboard update with a feedback loop for continuous monitoring.'),
        ('diag_solution.png', 'Fig 4: Solution Architecture Diagram',
         'End-to-end technology pipeline showing data flow from BattLeDIM SCADA sensors (pressure/flow) through a Python data pipeline (CSV ingestion, normalization, augmentation), to the AI/ML engine (LSTM 64-32, Softmax, RUL), served via FastAPI REST API to the HTML/CSS/JS web dashboard.'),
    ]

    for img_file, title, desc in diagrams:
        pdf.add_page()
        pdf.set_font('Helvetica', 'B', 14)
        pdf.set_text_color(15, 23, 42)
        pdf.cell(0, 10, title, new_x="LMARGIN", new_y="NEXT")
        pdf.set_draw_color(14, 165, 233)
        pdf.set_line_width(0.4)
        pdf.line(10, pdf.get_y(), 90, pdf.get_y())
        pdf.ln(4)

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
        pdf.multi_cell(0, 5.5, desc)

    out = 'ARCHITECTURE_DIAGRAMS.pdf'
    pdf.output(out)
    print(f'\n{"="*50}')
    print(f'  PDF GENERATED SUCCESSFULLY!')
    print(f'  File: {out}')
    print(f'{"="*50}')


if __name__ == '__main__':
    generate()
