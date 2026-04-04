import os
from io import BytesIO
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, PageBreak
from reportlab.lib.units import inch

class AIReportGenerator:
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self._setup_custom_styles()

    def _setup_custom_styles(self):
        self.styles.add(ParagraphStyle(
            name='FuturisticHeader',
            fontSize=24,
            textColor=colors.HexColor("#10B981"), # Emerald 500
            spaceAfter=20,
            fontName='Helvetica-Bold'
        ))
        self.styles.add(ParagraphStyle(
            name='SubHeader',
            fontSize=14,
            textColor=colors.HexColor("#4B5563"), # Gray 600
            spaceAfter=12,
            fontName='Helvetica-Bold'
        ))
        self.styles.add(ParagraphStyle(
            name='MetricValue',
            fontSize=18,
            textColor=colors.HexColor("#111827"), # Gray 900
            fontName='Helvetica-Bold'
        ))

    def generate_clinical_report(self, patient_data: dict, prediction_data: dict) -> BytesIO:
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=50, leftMargin=50, topMargin=50, bottomMargin=50)
        elements = []

        # --- HEADER ---
        elements.append(Paragraph("OphthaRWE // CLINICAL AI BRIEF", self.styles['FuturisticHeader']))
        elements.append(Paragraph(f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", self.styles['Normal']))
        elements.append(Spacer(1, 0.3 * inch))

        # --- PATIENT INFO TABLE ---
        patient_info = [
            [Paragraph("<b>PATIENT ID:</b>", self.styles['Normal']), Paragraph(str(patient_data['patient_id']), self.styles['Normal']),
             Paragraph("<b>AGE / GENDER:</b>", self.styles['Normal']), Paragraph(f"{patient_data['age']} / {patient_data['gender']}", self.styles['Normal'])],
            [Paragraph("<b>DIAGNOSIS:</b>", self.styles['Normal']), Paragraph(patient_data['diagnosis_code'], self.styles['Normal']),
             Paragraph("<b>COMORBIDITIES:</b>", self.styles['Normal']), Paragraph(str(patient_data.get('comorbidities', 'None')), self.styles['Normal'])]
        ]
        t = Table(patient_info, colWidths=[1.2*inch, 1.8*inch, 1.2*inch, 1.8*inch])
        t.setStyle(TableStyle([
            ('GRID', (0,0), (-1,-1), 0.5, colors.grey),
            ('BACKGROUND', (0,0), (0,-1), colors.whitesmoke),
            ('BACKGROUND', (2,0), (2,-1), colors.whitesmoke),
            ('PADDING', (0,0), (-1,-1), 8),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 0.4 * inch))

        # --- PREDICTION SUMMARY BOX ---
        elements.append(Paragraph("PREDICTIVE INSIGHTS", self.styles['SubHeader']))
        
        # Risk Score Banner
        risk_color = colors.HexColor("#EF4444") if prediction_data['risk_category'] == "High" else colors.HexColor("#10B981")
        pred_summary = [
            [Paragraph("3-Year Progression Risk", self.styles['Normal']), Paragraph("Tachyphylaxis Prob.", self.styles['Normal']), Paragraph("Rec. Interval", self.styles['Normal'])],
            [Paragraph(f"<b>{int(prediction_data['risk_3yr'] * 100)}%</b>", self.styles['MetricValue']), 
             Paragraph(f"<b>{int(prediction_data['tachy_prob'] * 100)}%</b>", self.styles['MetricValue']), 
             Paragraph(f"<b>{prediction_data['interval']} weeks</b>", self.styles['MetricValue'])]
        ]
        ps = Table(pred_summary, colWidths=[2*inch, 2*inch, 2*inch])
        ps.setStyle(TableStyle([
            ('ALIGN', (0,0), (-1,-1), 'CENTER'),
            ('TEXTCOLOR', (0,1), (0,1), risk_color),
            ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ]))
        elements.append(ps)
        elements.append(Spacer(1, 0.4 * inch))

        # --- CLINICAL RECOMMENDATION ---
        elements.append(Paragraph("AI CLINICAL RECOMMENDATION", self.styles['SubHeader']))
        rec_box = [[Paragraph(prediction_data.get('recommendation', 'Continue standard monitoring.'), self.styles['Italic'])]]
        rt = Table(rec_box, colWidths=[6*inch])
        rt.setStyle(TableStyle([
            ('BOX', (0,0), (-1,-1), 2, colors.HexColor("#10B981")),
            ('PADDING', (0,0), (-1,-1), 15),
            ('BACKGROUND', (0,0), (-1,-1), colors.whitesmoke),
        ]))
        elements.append(rt)
        elements.append(Spacer(1, 0.5 * inch))

        # --- SHAP EXPLAINABILITY ---
        elements.append(Paragraph("EXPLAINABILITY (SHAP ANALYSIS)", self.styles['SubHeader']))
        elements.append(Paragraph("The AI's decision was primarily driven by the following clinical tokens:", self.styles['Normal']))
        elements.append(Spacer(1, 0.1 * inch))
        
        shap_data = prediction_data.get('feature_contributions', {})
        for feat, score in shap_data.items():
            elements.append(Paragraph(f"• <b>{feat.replace('_', ' ').title()}</b>: Contribution score {round(float(score), 2)}", self.styles['Normal']))

        # --- FOOTER ---
        elements.append(Spacer(1, 1 * inch))
        elements.append(Paragraph("<i>DISCLAIMER: This report is generated by an autonomous AI system (OphthaRWE) for decision support only. Clinical judgment by a board-certified ophthalmologist is required before altering treatment plans.</i>", self.styles['Normal']))

        doc.build(elements)
        buffer.seek(0)
        return buffer

def get_report_generator():
    return AIReportGenerator()
