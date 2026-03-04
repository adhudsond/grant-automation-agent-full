import uuid
import aiofiles
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse, StreamingResponse
from typing import Literal
import mimetypes
import os

from app.config import settings
from app.models.schemas import (
    UploadResponse,
    GrantInfo,
    GenerateRequest,
    BucketType,
    WorkplanResponse,
    BudgetResponse,
    ReportResponse,
    ProcessResponse,
    FileListResponse,
    FileInfo,
)
from app.utils.document_extractor import extract_text
from app.services.ai_service import grant_ai_service
from app.services.document_generator import document_generator


router = APIRouter(prefix="/api", tags=["grants"])

# In-memory storage for uploaded files (use database in production)
uploaded_files: dict[str, Path] = {}
extracted_grants: dict[str, GrantInfo] = {}
generated_files: dict[str, Path] = {}  # Track generated files by ID


# MIME type mapping for downloads
MIME_TYPES = {
    ".pdf": "application/pdf",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".ics": "text/calendar",
}


@router.post("/upload", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...)):
    """Upload a grant acceptance letter (PDF or DOCX)."""
    
    # Validate file extension
    suffix = Path(file.filename).suffix.lower()
    if suffix not in settings.allowed_extensions_list:
        raise HTTPException(
            status_code=400,
            detail=f"File type {suffix} not allowed. Allowed: {settings.allowed_extensions_list}"
        )
    
    # Generate unique file ID and save path
    file_id = str(uuid.uuid4())
    save_path = settings.uploads_path / f"{file_id}{suffix}"
    settings.uploads_path.mkdir(parents=True, exist_ok=True)
    
    # Save file
    async with aiofiles.open(save_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    uploaded_files[file_id] = save_path
    
    return UploadResponse(
        file_id=file_id,
        filename=file.filename,
        message="File uploaded successfully. Use /api/extract to process."
    )


@router.post("/extract/{file_id}", response_model=GrantInfo)
async def extract_grant_info(file_id: str):
    """Extract grant information from an uploaded file."""
    
    if file_id not in uploaded_files:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_path = uploaded_files[file_id]
    
    # Extract text from document
    try:
        document_text = extract_text(file_path)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error extracting text: {str(e)}")
    
    # Use AI to extract structured info
    try:
        grant_info = await grant_ai_service.extract_grant_info(document_text)
        extracted_grants[file_id] = grant_info
        return grant_info
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing with AI: {str(e)}")


@router.post("/generate/workplan", response_model=WorkplanResponse)
async def generate_workplan(request: GenerateRequest):
    """Generate a workplan PDF and ICS calendar from grant info."""
    
    grant_info = request.grant_info
    
    # Generate workplan items using AI
    workplan_items = await grant_ai_service.generate_workplan_items(
        grant_info, 
        request.additional_instructions
    )
    
    if not workplan_items:
        raise HTTPException(status_code=500, detail="Failed to generate workplan items")
    
    # Generate PDF
    pdf_path = document_generator.generate_workplan_pdf(grant_info, workplan_items)
    pdf_file_id = pdf_path.stem  # Use filename without extension as ID
    generated_files[pdf_file_id] = pdf_path
    
    # Generate ICS calendar
    ics_path = document_generator.generate_workplan_ics(grant_info, workplan_items)
    ics_file_id = ics_path.stem
    generated_files[ics_file_id] = ics_path
    
    return WorkplanResponse(
        workplan_items=workplan_items,
        pdf_path=str(pdf_path),
        ics_path=str(ics_path),
        pdf_file_id=pdf_file_id,
        ics_file_id=ics_file_id,
    )


@router.post("/generate/budget", response_model=BudgetResponse)
async def generate_budget(request: GenerateRequest):
    """Generate a budget Excel spreadsheet from grant info."""
    
    grant_info = request.grant_info
    
    # Generate budget items using AI
    budget_items = await grant_ai_service.generate_budget_items(
        grant_info,
        request.additional_instructions
    )
    
    if not budget_items:
        raise HTTPException(status_code=500, detail="Failed to generate budget items")
    
    # Generate Excel file
    excel_path = document_generator.generate_budget_excel(grant_info, budget_items)
    excel_file_id = excel_path.stem
    generated_files[excel_file_id] = excel_path
    
    total = sum(item.amount for item in budget_items)
    
    return BudgetResponse(
        line_items=budget_items,
        total_amount=total,
        excel_path=str(excel_path),
        excel_file_id=excel_file_id,
    )


@router.post("/generate/report", response_model=ReportResponse)
async def generate_report(request: GenerateRequest):
    """Generate a report template Word document from grant info."""
    
    grant_info = request.grant_info
    
    # Generate report sections using AI
    report_sections = await grant_ai_service.generate_report_sections(
        grant_info,
        request.additional_instructions
    )
    
    if not report_sections:
        raise HTTPException(status_code=500, detail="Failed to generate report sections")
    
    # Generate Word document
    docx_path = document_generator.generate_report_docx(grant_info, report_sections)
    docx_file_id = docx_path.stem
    generated_files[docx_file_id] = docx_path
    
    return ReportResponse(
        sections=report_sections,
        docx_path=str(docx_path),
        docx_file_id=docx_file_id,
    )


@router.post("/process/{file_id}", response_model=ProcessResponse)
async def process_full(file_id: str, generate_all: bool = True):
    """
    Full pipeline: Extract grant info and optionally generate all outputs.
    """
    
    # First extract the grant info
    if file_id not in uploaded_files:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_path = uploaded_files[file_id]
    
    try:
        document_text = extract_text(file_path)
        grant_info = await grant_ai_service.extract_grant_info(document_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error extracting: {str(e)}")
    
    response = ProcessResponse(grant_info=grant_info)
    
    if generate_all:
        # Generate workplan
        try:
            workplan_items = await grant_ai_service.generate_workplan_items(grant_info)
            if workplan_items:
                pdf_path = document_generator.generate_workplan_pdf(grant_info, workplan_items)
                ics_path = document_generator.generate_workplan_ics(grant_info, workplan_items)
                
                pdf_file_id = pdf_path.stem
                ics_file_id = ics_path.stem
                generated_files[pdf_file_id] = pdf_path
                generated_files[ics_file_id] = ics_path
                
                response.workplan = WorkplanResponse(
                    workplan_items=workplan_items,
                    pdf_path=str(pdf_path),
                    ics_path=str(ics_path),
                    pdf_file_id=pdf_file_id,
                    ics_file_id=ics_file_id,
                )
        except Exception as e:
            print(f"Workplan generation error: {e}")
        
        # Generate budget
        try:
            budget_items = await grant_ai_service.generate_budget_items(grant_info)
            if budget_items:
                excel_path = document_generator.generate_budget_excel(grant_info, budget_items)
                excel_file_id = excel_path.stem
                generated_files[excel_file_id] = excel_path
                
                response.budget = BudgetResponse(
                    line_items=budget_items,
                    total_amount=sum(item.amount for item in budget_items),
                    excel_path=str(excel_path),
                    excel_file_id=excel_file_id,
                )
        except Exception as e:
            print(f"Budget generation error: {e}")
        
        # Generate report
        try:
            report_sections = await grant_ai_service.generate_report_sections(grant_info)
            if report_sections:
                docx_path = document_generator.generate_report_docx(grant_info, report_sections)
                docx_file_id = docx_path.stem
                generated_files[docx_file_id] = docx_path
                
                response.report = ReportResponse(
                    sections=report_sections,
                    docx_path=str(docx_path),
                    docx_file_id=docx_file_id,
                )
        except Exception as e:
            print(f"Report generation error: {e}")
    
    response.message = "Processing complete"
    return response


@router.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "grant-agent-backend"}


# =============================================================================
# FILE DOWNLOAD ENDPOINTS
# =============================================================================

@router.get("/download/{file_id}", tags=["downloads"])
async def download_file(file_id: str):
    """
    Download a generated file by its ID.
    
    The file_id is returned in the response when generating workplan, budget, or report.
    """
    if file_id not in generated_files:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_path = generated_files[file_id]
    
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File no longer exists on disk")
    
    # Get MIME type
    suffix = file_path.suffix.lower()
    media_type = MIME_TYPES.get(suffix, "application/octet-stream")
    
    return FileResponse(
        path=str(file_path),
        filename=file_path.name,
        media_type=media_type,
        headers={
            "Content-Disposition": f'attachment; filename="{file_path.name}"'
        }
    )


@router.get("/download/by-path", tags=["downloads"])
async def download_file_by_path(path: str):
    """
    Download a generated file by its full path.
    
    Only allows downloading files from the outputs directory for security.
    """
    file_path = Path(path)
    
    # Security check: ensure file is in outputs directory
    try:
        file_path.resolve().relative_to(settings.outputs_path.resolve())
    except ValueError:
        raise HTTPException(status_code=403, detail="Access denied: file not in outputs directory")
    
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    # Get MIME type
    suffix = file_path.suffix.lower()
    media_type = MIME_TYPES.get(suffix, "application/octet-stream")
    
    return FileResponse(
        path=str(file_path),
        filename=file_path.name,
        media_type=media_type,
        headers={
            "Content-Disposition": f'attachment; filename="{file_path.name}"'
        }
    )


@router.get("/files", response_model=FileListResponse, tags=["downloads"])
async def list_generated_files():
    """
    List all generated files available for download.
    """
    files = []
    
    for file_id, file_path in generated_files.items():
        if file_path.exists():
            stat = file_path.stat()
            suffix = file_path.suffix.lower()
            
            # Determine file type
            file_type = "unknown"
            if suffix == ".pdf":
                file_type = "workplan" if "workplan" in file_path.name else "pdf"
            elif suffix == ".xlsx":
                file_type = "budget"
            elif suffix == ".docx":
                file_type = "report"
            elif suffix == ".ics":
                file_type = "calendar"
            
            files.append(FileInfo(
                file_id=file_id,
                filename=file_path.name,
                file_type=file_type,
                size_bytes=stat.st_size,
                created_at=stat.st_ctime,
                download_url=f"/api/download/{file_id}"
            ))
    
    return FileListResponse(files=files, total=len(files))


@router.delete("/files/{file_id}", tags=["downloads"])
async def delete_generated_file(file_id: str):
    """
    Delete a generated file.
    """
    if file_id not in generated_files:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_path = generated_files[file_id]
    
    try:
        if file_path.exists():
            file_path.unlink()
        del generated_files[file_id]
        return {"message": "File deleted successfully", "file_id": file_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting file: {str(e)}")


@router.delete("/files", tags=["downloads"])
async def clear_all_generated_files():
    """
    Delete all generated files. Use with caution!
    """
    deleted_count = 0
    errors = []
    
    for file_id, file_path in list(generated_files.items()):
        try:
            if file_path.exists():
                file_path.unlink()
            del generated_files[file_id]
            deleted_count += 1
        except Exception as e:
            errors.append(f"{file_id}: {str(e)}")
    
    return {
        "message": f"Deleted {deleted_count} files",
        "deleted_count": deleted_count,
        "errors": errors if errors else None
    }
