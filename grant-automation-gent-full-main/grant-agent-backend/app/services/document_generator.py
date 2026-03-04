from pathlib import Path
from datetime import datetime, timedelta
import uuid

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

from icalendar import Calendar, Event

from app.config import settings
from app.models.schemas import GrantInfo, WorkplanItem, BudgetLineItem, ReportSection


class DocumentGeneratorService:
    """Service for generating various document types."""
    
    def __init__(self):
        self.outputs_path = settings.outputs_path
        self.outputs_path.mkdir(parents=True, exist_ok=True)
    
    def _generate_filename(self, prefix: str, extension: str) -> Path:
        """Generate a unique filename."""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        unique_id = str(uuid.uuid4())[:8]
        return self.outputs_path / f"{prefix}_{timestamp}_{unique_id}.{extension}"
    
    def generate_workplan_pdf(
        self, 
        grant_info: GrantInfo, 
        workplan_items: list[WorkplanItem]
    ) -> Path:
        """Generate a workplan PDF document."""
        
        output_path = self._generate_filename("workplan", "pdf")
        doc = SimpleDocTemplate(str(output_path), pagesize=letter)
        styles = getSampleStyleSheet()
        story = []
        
        # Title
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=18,
            spaceAfter=30,
            alignment=1  # Center
        )
        story.append(Paragraph(f"Grant Workplan", title_style))
        story.append(Paragraph(f"{grant_info.grant_title}", styles['Heading2']))
        story.append(Spacer(1, 20))
        
        # Grant info summary
        info_text = f"""
        <b>Organization:</b> {grant_info.organization_name}<br/>
        <b>Grantor:</b> {grant_info.grantor_name}<br/>
        <b>Grant Amount:</b> ${grant_info.grant_amount:,.2f}<br/>
        <b>Period:</b> {grant_info.start_date or 'TBD'} to {grant_info.end_date or 'TBD'}
        """
        story.append(Paragraph(info_text, styles['Normal']))
        story.append(Spacer(1, 30))
        
        # Workplan table
        story.append(Paragraph("Timeline & Milestones", styles['Heading2']))
        story.append(Spacer(1, 10))
        
        # Table header
        table_data = [
            ['Task', 'Description', 'Timeline', 'Responsible', 'Deliverable']
        ]
        
        for item in workplan_items:
            timeline = ""
            if item.start_date and item.end_date:
                timeline = f"{item.start_date} - {item.end_date}"
            elif item.start_date:
                timeline = f"Starts: {item.start_date}"
            
            table_data.append([
                item.task_name,
                item.description[:50] + "..." if len(item.description) > 50 else item.description,
                timeline,
                item.responsible_party,
                item.deliverable[:30] + "..." if len(item.deliverable) > 30 else item.deliverable
            ])
        
        table = Table(table_data, colWidths=[1.2*inch, 1.5*inch, 1.2*inch, 1*inch, 1.3*inch])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2E86AB')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('FONTSIZE', (0, 1), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#F5F5F5')),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#CCCCCC')),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ]))
        
        story.append(table)
        doc.build(story)
        
        return output_path
    
    def generate_workplan_ics(
        self, 
        grant_info: GrantInfo, 
        workplan_items: list[WorkplanItem]
    ) -> Path:
        """Generate an ICS calendar file with workplan milestones."""
        
        output_path = self._generate_filename("workplan_calendar", "ics")
        cal = Calendar()
        cal.add('prodid', '-//Grant Agent//Nonprofit Workplan//EN')
        cal.add('version', '2.0')
        cal.add('calscale', 'GREGORIAN')
        cal.add('x-wr-calname', f'{grant_info.grant_title} - Workplan')
        
        for item in workplan_items:
            if item.start_date or item.end_date:
                event = Event()
                event.add('summary', item.task_name)
                event.add('description', f"{item.description}\n\nResponsible: {item.responsible_party}\nDeliverable: {item.deliverable}")
                
                # Use start_date, or end_date if start is not available
                event_date = item.start_date or item.end_date
                if event_date:
                    event.add('dtstart', event_date)
                    event.add('dtend', item.end_date or event_date)
                
                event.add('uid', f'{uuid.uuid4()}@grantagent')
                cal.add_component(event)
        
        with open(output_path, 'wb') as f:
            f.write(cal.to_ical())
        
        return output_path
    
    def generate_budget_excel(
        self, 
        grant_info: GrantInfo, 
        budget_items: list[BudgetLineItem]
    ) -> Path:
        """Generate a budget Excel spreadsheet."""
        
        output_path = self._generate_filename("budget", "xlsx")
        wb = Workbook()
        ws = wb.active
        ws.title = "Budget"
        
        # Styles
        header_fill = PatternFill(start_color="2E86AB", end_color="2E86AB", fill_type="solid")
        header_font = Font(color="FFFFFF", bold=True)
        currency_format = '"$"#,##0.00'
        thin_border = Border(
            left=Side(style='thin'),
            right=Side(style='thin'),
            top=Side(style='thin'),
            bottom=Side(style='thin')
        )
        
        # Title section
        ws.merge_cells('A1:E1')
        ws['A1'] = f"Budget - {grant_info.grant_title}"
        ws['A1'].font = Font(size=16, bold=True)
        ws['A1'].alignment = Alignment(horizontal='center')
        
        ws['A3'] = "Organization:"
        ws['B3'] = grant_info.organization_name
        ws['A4'] = "Grant Amount:"
        ws['B4'] = grant_info.grant_amount
        ws['B4'].number_format = currency_format
        ws['A5'] = "Period:"
        ws['B5'] = f"{grant_info.start_date or 'TBD'} to {grant_info.end_date or 'TBD'}"
        
        # Headers (row 7)
        headers = ['Category', 'Description', 'Amount', 'Timeline', 'Notes']
        for col, header in enumerate(headers, 1):
            cell = ws.cell(row=7, column=col, value=header)
            cell.fill = header_fill
            cell.font = header_font
            cell.border = thin_border
            cell.alignment = Alignment(horizontal='center')
        
        # Data rows
        for row_idx, item in enumerate(budget_items, 8):
            ws.cell(row=row_idx, column=1, value=item.category).border = thin_border
            ws.cell(row=row_idx, column=2, value=item.description).border = thin_border
            amount_cell = ws.cell(row=row_idx, column=3, value=item.amount)
            amount_cell.number_format = currency_format
            amount_cell.border = thin_border
            ws.cell(row=row_idx, column=4, value=item.timeline).border = thin_border
            ws.cell(row=row_idx, column=5, value=item.notes).border = thin_border
        
        # Total row
        total_row = 8 + len(budget_items)
        ws.cell(row=total_row, column=1, value="TOTAL").font = Font(bold=True)
        total_cell = ws.cell(row=total_row, column=3)
        total_cell.value = f"=SUM(C8:C{total_row-1})"
        total_cell.number_format = currency_format
        total_cell.font = Font(bold=True)
        
        # Column widths
        ws.column_dimensions['A'].width = 20
        ws.column_dimensions['B'].width = 35
        ws.column_dimensions['C'].width = 15
        ws.column_dimensions['D'].width = 20
        ws.column_dimensions['E'].width = 30
        
        wb.save(output_path)
        return output_path
    
    def generate_report_docx(
        self, 
        grant_info: GrantInfo, 
        report_sections: list[ReportSection]
    ) -> Path:
        """Generate a report template Word document."""
        
        output_path = self._generate_filename("report_template", "docx")
        doc = Document()
        
        # Title
        title = doc.add_heading(f"Progress Report", 0)
        title.alignment = WD_ALIGN_PARAGRAPH.CENTER
        
        subtitle = doc.add_heading(grant_info.grant_title, level=1)
        subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
        
        # Grant info header
        doc.add_paragraph()
        info_para = doc.add_paragraph()
        info_para.add_run("Organization: ").bold = True
        info_para.add_run(grant_info.organization_name)
        
        info_para = doc.add_paragraph()
        info_para.add_run("Grantor: ").bold = True
        info_para.add_run(grant_info.grantor_name)
        
        info_para = doc.add_paragraph()
        info_para.add_run("Reporting Period: ").bold = True
        info_para.add_run("[INSERT REPORTING PERIOD]")
        
        info_para = doc.add_paragraph()
        info_para.add_run("Report Date: ").bold = True
        info_para.add_run("[INSERT DATE]")
        
        doc.add_paragraph()
        doc.add_paragraph("_" * 50)
        doc.add_paragraph()
        
        # Report sections
        for section in report_sections:
            doc.add_heading(section.title, level=2)
            
            # Split content into paragraphs
            for para_text in section.content.split('\n'):
                if para_text.strip():
                    doc.add_paragraph(para_text)
            
            doc.add_paragraph()
        
        doc.save(output_path)
        return output_path


# Singleton instance
document_generator = DocumentGeneratorService()
