"""
Convert PROJECT_FRAMEWORK.md to a beautifully styled HTML file
that can be printed/saved as PDF from the browser.
"""

import markdown2
from pathlib import Path

# Read the markdown file
md_path = Path(__file__).parent / "PROJECT_FRAMEWORK.md"
md_content = md_path.read_text(encoding="utf-8")

# Convert to HTML
html_body = markdown2.markdown(md_content, extras=[
    "tables", "fenced-code-blocks", "header-ids", "toc"
])

# Create full styled HTML
html_output = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SmartWater AI — Project Framework</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        
        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}
        
        body {{
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            font-size: 11pt;
            line-height: 1.7;
            color: #1a1a2e;
            background: #ffffff;
            padding: 0;
            max-width: 210mm;
            margin: 0 auto;
        }}
        
        /* Print styles */
        @media print {{
            body {{
                padding: 0;
                margin: 0;
                font-size: 10pt;
            }}
            .no-print {{
                display: none !important;
            }}
            h1, h2, h3 {{
                page-break-after: avoid;
            }}
            table, pre, blockquote {{
                page-break-inside: avoid;
            }}
            h2 {{
                page-break-before: auto;
            }}
        }}
        
        @page {{
            size: A4;
            margin: 20mm 18mm 20mm 18mm;
        }}
        
        /* Print button */
        .print-btn {{
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: linear-gradient(135deg, #0ea5e9, #14b8a6);
            color: white;
            border: none;
            padding: 16px 32px;
            border-radius: 50px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 8px 32px rgba(14, 165, 233, 0.4);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s ease;
        }}
        .print-btn:hover {{
            transform: translateY(-2px);
            box-shadow: 0 12px 40px rgba(14, 165, 233, 0.5);
        }}
        .print-btn svg {{
            width: 20px;
            height: 20px;
        }}
        
        /* Content wrapper */
        .content {{
            padding: 40px 50px;
        }}
        
        @media screen {{
            .content {{
                padding: 40px 50px;
                max-width: 900px;
                margin: 0 auto;
            }}
        }}
        
        /* Typography */
        h1 {{
            font-size: 22pt;
            font-weight: 800;
            color: #0f172a;
            margin-bottom: 4px;
            line-height: 1.3;
            letter-spacing: -0.5px;
        }}
        
        h1 + p {{
            font-size: 10pt;
            color: #64748b;
            margin-bottom: 20px;
        }}
        
        h2 {{
            font-size: 15pt;
            font-weight: 700;
            color: #0f172a;
            margin-top: 32px;
            margin-bottom: 14px;
            padding-bottom: 8px;
            border-bottom: 2px solid #0ea5e9;
            letter-spacing: -0.3px;
        }}
        
        h3 {{
            font-size: 12pt;
            font-weight: 600;
            color: #1e293b;
            margin-top: 22px;
            margin-bottom: 10px;
        }}
        
        h4 {{
            font-size: 11pt;
            font-weight: 600;
            color: #334155;
            margin-top: 16px;
            margin-bottom: 8px;
        }}
        
        p {{
            margin-bottom: 12px;
            text-align: justify;
        }}
        
        strong {{
            font-weight: 600;
            color: #0f172a;
        }}
        
        em {{
            font-style: italic;
            color: #475569;
        }}
        
        /* Horizontal rules */
        hr {{
            border: none;
            border-top: 1px solid #e2e8f0;
            margin: 24px 0;
        }}
        
        /* Lists */
        ul, ol {{
            margin-bottom: 14px;
            padding-left: 24px;
        }}
        
        li {{
            margin-bottom: 6px;
        }}
        
        li strong {{
            color: #0ea5e9;
        }}
        
        /* Tables */
        table {{
            width: 100%;
            border-collapse: collapse;
            margin: 16px 0 20px;
            font-size: 9.5pt;
        }}
        
        thead {{
            background: linear-gradient(135deg, #0f172a, #1e293b);
        }}
        
        th {{
            color: #ffffff;
            font-weight: 600;
            padding: 10px 14px;
            text-align: left;
            font-size: 9pt;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }}
        
        td {{
            padding: 9px 14px;
            border-bottom: 1px solid #e2e8f0;
            color: #334155;
        }}
        
        tr:nth-child(even) {{
            background-color: #f8fafc;
        }}
        
        tr:hover {{
            background-color: #f1f5f9;
        }}
        
        /* Code blocks */
        pre {{
            background: #0f172a;
            color: #e2e8f0;
            padding: 20px;
            border-radius: 8px;
            overflow-x: auto;
            margin: 16px 0 20px;
            font-family: 'JetBrains Mono', 'Consolas', monospace;
            font-size: 8.5pt;
            line-height: 1.6;
            border-left: 4px solid #0ea5e9;
        }}
        
        code {{
            font-family: 'JetBrains Mono', 'Consolas', monospace;
            font-size: 9pt;
            background: #f1f5f9;
            padding: 2px 6px;
            border-radius: 4px;
            color: #0ea5e9;
        }}
        
        pre code {{
            background: none;
            padding: 0;
            color: inherit;
        }}
        
        /* Blockquotes */
        blockquote {{
            border-left: 4px solid #14b8a6;
            background: #f0fdfa;
            padding: 14px 18px;
            margin: 16px 0;
            border-radius: 0 6px 6px 0;
        }}
        
        /* Title page styling for the header section */
        .content > h1:first-child {{
            text-align: center;
            font-size: 26pt;
            margin-top: 60px;
            margin-bottom: 8px;
            background: linear-gradient(135deg, #0ea5e9, #14b8a6);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }}
        
        @media print {{
            .content > h1:first-child {{
                color: #0f172a;
                -webkit-text-fill-color: #0f172a;
                background: none;
            }}
        }}
        
        /* Footer */
        .footer {{
            text-align: center;
            padding: 20px;
            color: #94a3b8;
            font-size: 8pt;
            border-top: 1px solid #e2e8f0;
            margin-top: 40px;
        }}
    </style>
</head>
<body>
    <!-- Print Button -->
    <button class="print-btn no-print" onclick="window.print()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/>
            <rect x="6" y="14" width="12" height="8"/>
        </svg>
        Save as PDF
    </button>
    
    <div class="content">
        {html_body}
    </div>
    
    <div class="footer">
        SmartWater AI — Intelligent Water Infrastructure Monitoring & Predictive Maintenance
    </div>
</body>
</html>
"""

# Write the HTML file
output_path = Path(__file__).parent / "PROJECT_FRAMEWORK.html"
output_path.write_text(html_output, encoding="utf-8")
print(f"✅ Successfully generated: {output_path}")
print(f"📄 Open this file in your browser and click 'Save as PDF' button")
print(f"   or press Ctrl+P to print/save as PDF")
