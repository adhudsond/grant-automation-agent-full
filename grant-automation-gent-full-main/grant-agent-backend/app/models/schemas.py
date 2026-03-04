from pydantic import BaseModel, Field
from datetime import date, datetime
from enum import Enum


class BucketType(str, Enum):
    WORKPLAN = "workplan"
    BUDGET = "budget"
    REPORT = "report"


class GrantInfo(BaseModel):
    """Extracted grant information from acceptance letter"""
    organization_name: str = ""
    grant_title: str = ""
    grant_amount: float = 0.0
    grantor_name: str = ""
    start_date: date | None = None
    end_date: date | None = None
    project_description: str = ""
    deliverables: list[str] = Field(default_factory=list)
    reporting_requirements: list[str] = Field(default_factory=list)
    key_contacts: list[dict] = Field(default_factory=list)
    restrictions: list[str] = Field(default_factory=list)
    raw_text: str = ""


class WorkplanItem(BaseModel):
    """Individual workplan task/milestone"""
    task_name: str
    description: str = ""
    start_date: date | None = None
    end_date: date | None = None
    responsible_party: str = ""
    deliverable: str = ""


class WorkplanResponse(BaseModel):
    """Response for workplan generation"""
    workplan_items: list[WorkplanItem]
    pdf_path: str = ""
    ics_path: str = ""
    pdf_file_id: str = ""
    ics_file_id: str = ""


class BudgetLineItem(BaseModel):
    """Individual budget line item"""
    category: str
    description: str = ""
    amount: float = 0.0
    timeline: str = ""
    notes: str = ""


class BudgetResponse(BaseModel):
    """Response for budget generation"""
    line_items: list[BudgetLineItem]
    total_amount: float = 0.0
    excel_path: str = ""
    excel_file_id: str = ""


class ReportSection(BaseModel):
    """Section of a progress report"""
    title: str
    content: str = ""


class ReportResponse(BaseModel):
    """Response for report template generation"""
    sections: list[ReportSection]
    docx_path: str = ""
    docx_file_id: str = ""


class ExtractRequest(BaseModel):
    """Request to extract grant info from uploaded file"""
    file_id: str


class GenerateRequest(BaseModel):
    """Request to generate a specific output"""
    grant_info: GrantInfo
    bucket_type: BucketType
    additional_instructions: str = ""


class UploadResponse(BaseModel):
    """Response after file upload"""
    file_id: str
    filename: str
    message: str = "File uploaded successfully"


class ProcessResponse(BaseModel):
    """Response after full processing"""
    grant_info: GrantInfo
    workplan: WorkplanResponse | None = None
    budget: BudgetResponse | None = None
    report: ReportResponse | None = None
    message: str = ""


class FileInfo(BaseModel):
    """Information about a generated file"""
    file_id: str
    filename: str
    file_type: str  # workplan, budget, report, calendar
    size_bytes: int
    created_at: float  # Unix timestamp
    download_url: str


class FileListResponse(BaseModel):
    """Response for listing generated files"""
    files: list[FileInfo]
    total: int
