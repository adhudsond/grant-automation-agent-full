# Grant Agent Backend

AI-powered grant management tool for nonprofits. Upload grant acceptance letters (PDF/DOCX) and automatically generate:
- **Workplan PDFs** with timeline and milestones
- **ICS Calendar files** for scheduling
- **Budget Excel spreadsheets** with disbursement tracking
- **Report templates** in Word format

## Tech Stack

- **Python 3.14** - Backend runtime
- **FastAPI** - Web framework
- **LangChain + OpenAI** - AI extraction and generation
- **ReportLab** - PDF generation
- **OpenPyXL** - Excel generation
- **python-docx** - Word document generation
- **icalendar** - Calendar file generation

## Project Structure

```
grant-agent-backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app setup
│   ├── config.py            # Settings/configuration
│   ├── api/
│   │   ├── __init__.py
│   │   └── routes.py        # API endpoints
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py       # Pydantic models
│   ├── services/
│   │   ├── __init__.py
│   │   ├── ai_service.py    # LangChain/OpenAI logic
│   │   └── document_generator.py  # File generation
│   └── utils/
│       ├── __init__.py
│       └── document_extractor.py  # PDF/DOCX text extraction
├── uploads/                 # Uploaded files (gitignored)
├── outputs/                 # Generated files (gitignored)
├── templates/               # Template files (future use)
├── .env.example             # Environment template
├── requirements.txt         # Python dependencies
├── run.py                   # Server entry point
└── README.md
```

## Setup Instructions (Windows + VS Code + PowerShell)

### 1. Prerequisites

Make sure you have:
- Python 3.14.2 installed ([Download](https://www.python.org/downloads/))
- VS Code with Python extension
- An OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### 2. Clone/Create Project

If you haven't already, create the project folder:

```powershell
# Navigate to your projects directory
cd C:\Users\YourName\Projects

# Create the project (or clone from git)
mkdir grant-agent-backend
cd grant-agent-backend
```

### 3. Create Virtual Environment

```powershell
# Create virtual environment
python -m venv venv

# Activate it (PowerShell)
.\venv\Scripts\Activate.ps1

# If you get an execution policy error, run this first (as Admin):
# Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 4. Install Dependencies

```powershell
# Upgrade pip first
python -m pip install --upgrade pip

# Install all dependencies
pip install -r requirements.txt
```

### 5. Configure Environment

```powershell
# Copy the example env file
Copy-Item .env.example .env

# Edit .env and add your OpenAI API key
# You can use VS Code or notepad:
code .env
# or
notepad .env
```

Update the `.env` file:
```env
OPENAI_API_KEY=sk-your-actual-api-key-here
```

### 6. Run the Server

```powershell
# Make sure venv is activated
.\venv\Scripts\Activate.ps1

# Run the server
python run.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
```

### 7. Test the API

Open your browser to:
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/api/health

## API Endpoints

### Core Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload a grant acceptance letter (PDF/DOCX) |
| POST | `/api/extract/{file_id}` | Extract grant information from uploaded file |
| POST | `/api/generate/workplan` | Generate workplan PDF + ICS calendar |
| POST | `/api/generate/budget` | Generate budget Excel spreadsheet |
| POST | `/api/generate/report` | Generate report template Word doc |
| POST | `/api/process/{file_id}` | Full pipeline: extract + generate all |
| GET | `/api/health` | Health check |

### Download Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/download/{file_id}` | Download a generated file by ID |
| GET | `/api/download/by-path?path=...` | Download file by path (outputs only) |
| GET | `/api/files` | List all generated files |
| DELETE | `/api/files/{file_id}` | Delete a specific generated file |
| DELETE | `/api/files` | Delete all generated files |

## Usage Flow

1. **Upload** a grant acceptance letter
2. **Extract** structured information using AI
3. **Generate** one or more output types:
   - Workplan (PDF + ICS)
   - Budget (Excel)
   - Report Template (Word)
4. **Download** the generated files using the file IDs returned

### Example with curl (PowerShell)

```powershell
# Upload a file
$response = Invoke-RestMethod -Uri "http://localhost:8000/api/upload" `
    -Method Post `
    -Form @{ file = Get-Item ".\sample_grant_letter.pdf" }
$fileId = $response.file_id

# Extract grant info
$grantInfo = Invoke-RestMethod -Uri "http://localhost:8000/api/extract/$fileId" -Method Post

# Or run full pipeline
$result = Invoke-RestMethod -Uri "http://localhost:8000/api/process/$fileId" -Method Post

# Download the generated workplan PDF
$pdfFileId = $result.workplan.pdf_file_id
Invoke-WebRequest -Uri "http://localhost:8000/api/download/$pdfFileId" -OutFile "workplan.pdf"

# Download the budget Excel file
$excelFileId = $result.budget.excel_file_id
Invoke-WebRequest -Uri "http://localhost:8000/api/download/$excelFileId" -OutFile "budget.xlsx"

# Download the report Word doc
$docxFileId = $result.report.docx_file_id
Invoke-WebRequest -Uri "http://localhost:8000/api/download/$docxFileId" -OutFile "report.docx"

# List all generated files
$files = Invoke-RestMethod -Uri "http://localhost:8000/api/files"
$files.files | Format-Table file_id, filename, file_type, size_bytes

# Delete a specific file
Invoke-RestMethod -Uri "http://localhost:8000/api/files/$pdfFileId" -Method Delete
```

## Troubleshooting

### Virtual Environment Issues

If `.\venv\Scripts\Activate.ps1` doesn't work:
```powershell
# Try this alternative
.\venv\Scripts\activate
```

### Module Not Found Errors

Make sure your virtual environment is activated (you'll see `(venv)` in your prompt):
```powershell
.\venv\Scripts\Activate.ps1
```

### OpenAI API Errors

- Verify your API key in `.env`
- Check you have API credits
- Ensure no extra spaces around the key

### Port Already in Use

Change the port in `.env`:
```env
APP_PORT=8001
```

## Next Steps

- [ ] Add React frontend
- [ ] Add database for persistent storage
- [ ] Add user authentication
- [ ] Add file download endpoints
- [ ] Add email notification service
- [ ] Deploy to cloud

## License

MIT
