export interface GrantInfo {
  organization_name: string;
  grant_title: string;
  grant_amount: number;
  grantor_name: string;
  start_date: string | null;
  end_date: string | null;
  project_description: string;
  deliverables: string[];
  reporting_requirements: string[];
  key_contacts: Record<string, string>[];
  restrictions: string[];
  raw_text: string;
}

export interface WorkplanItem {
  task_name: string;
  description: string;
  start_date: string | null;
  end_date: string | null;
  responsible_party: string;
  deliverable: string;
}

export interface WorkplanResponse {
  workplan_items: WorkplanItem[];
  pdf_path: string;
  ics_path: string;
  pdf_file_id: string;
  ics_file_id: string;
}

export interface BudgetLineItem {
  category: string;
  description: string;
  amount: number;
  timeline: string;
  notes: string;
}

export interface BudgetResponse {
  line_items: BudgetLineItem[];
  total_amount: number;
  excel_path: string;
  excel_file_id: string;
}

export interface ReportSection {
  title: string;
  content: string;
}

export interface ReportResponse {
  sections: ReportSection[];
  docx_path: string;
  docx_file_id: string;
}

export interface UploadResponse {
  file_id: string;
  filename: string;
  message: string;
}

export interface ProcessResponse {
  grant_info: GrantInfo;
  workplan: WorkplanResponse | null;
  budget: BudgetResponse | null;
  report: ReportResponse | null;
  message: string;
}

export interface FileInfo {
  file_id: string;
  filename: string;
  file_type: string;
  size_bytes: number;
  created_at: number;
  download_url: string;
}

export interface FileListResponse {
  files: FileInfo[];
  total: number;
}

export type ProcessingStep = 
  | 'idle'
  | 'uploading'
  | 'extracting'
  | 'generating-workplan'
  | 'generating-budget'
  | 'generating-report'
  | 'complete'
  | 'error';
