import type {
  UploadResponse,
  GrantInfo,
  ProcessResponse,
  FileListResponse,
  WorkplanResponse,
  BudgetResponse,
  ReportResponse,
} from '../types';

const API_BASE = '/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new ApiError(response.status, error.detail || 'Request failed');
  }
  return response.json();
}

export const api = {
  async uploadFile(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData,
    });

    return handleResponse<UploadResponse>(response);
  },

  async extractGrantInfo(fileId: string): Promise<GrantInfo> {
    const response = await fetch(`${API_BASE}/extract/${fileId}`, {
      method: 'POST',
    });

    return handleResponse<GrantInfo>(response);
  },

  async processFile(fileId: string, generateAll = true): Promise<ProcessResponse> {
    const response = await fetch(
      `${API_BASE}/process/${fileId}?generate_all=${generateAll}`,
      { method: 'POST' }
    );

    return handleResponse<ProcessResponse>(response);
  },

  async generateWorkplan(
    grantInfo: GrantInfo,
    additionalInstructions = ''
  ): Promise<WorkplanResponse> {
    const response = await fetch(`${API_BASE}/generate/workplan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grant_info: grantInfo,
        additional_instructions: additionalInstructions,
      }),
    });

    return handleResponse<WorkplanResponse>(response);
  },

  async generateBudget(
    grantInfo: GrantInfo,
    additionalInstructions = ''
  ): Promise<BudgetResponse> {
    const response = await fetch(`${API_BASE}/generate/budget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grant_info: grantInfo,
        additional_instructions: additionalInstructions,
      }),
    });

    return handleResponse<BudgetResponse>(response);
  },

  async generateReport(
    grantInfo: GrantInfo,
    additionalInstructions = ''
  ): Promise<ReportResponse> {
    const response = await fetch(`${API_BASE}/generate/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grant_info: grantInfo,
        additional_instructions: additionalInstructions,
      }),
    });

    return handleResponse<ReportResponse>(response);
  },

  async listFiles(): Promise<FileListResponse> {
    const response = await fetch(`${API_BASE}/files`);
    return handleResponse<FileListResponse>(response);
  },

  async deleteFile(fileId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/files/${fileId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new ApiError(response.status, 'Failed to delete file');
    }
  },

  async deleteAllFiles(): Promise<void> {
    const response = await fetch(`${API_BASE}/files`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new ApiError(response.status, 'Failed to delete files');
    }
  },

  getDownloadUrl(fileId: string): string {
    return `${API_BASE}/download/${fileId}`;
  },

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/health`);
      return response.ok;
    } catch {
      return false;
    }
  },
};
