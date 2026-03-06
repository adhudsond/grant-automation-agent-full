import { useState, useCallback } from 'react';
import { api } from '../services/api';
import type { ProcessResponse, ProcessingStep, GrantInfo } from '../types';

interface UseGrantProcessorReturn {
  step: ProcessingStep;
  progress: number;
  result: ProcessResponse | null;
  error: string | null;
  processFile: (file: File) => Promise<void>;
  reset: () => void;
}

export function useGrantProcessor(): UseGrantProcessorReturn {
  const [step, setStep] = useState<ProcessingStep>('idle');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ProcessResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback(async (file: File) => {
    setError(null);
    setResult(null);
    setProgress(0);

    try {
      // Step 1: Upload
      setStep('uploading');
      setProgress(10);
      const uploadResult = await api.uploadFile(file);
      setProgress(25);

      // Step 2: Process (extract + generate all)
      setStep('extracting');
      setProgress(40);

      const processResult = await api.processFile(uploadResult.file_id, true);
      
      setProgress(100);
      setStep('complete');
      setResult(processResult);
    } catch (err) {
      setStep('error');
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    }
  }, []);

  const reset = useCallback(() => {
    setStep('idle');
    setProgress(0);
    setResult(null);
    setError(null);
  }, []);

  return { step, progress, result, error, processFile, reset };
}

interface UseFileDownloadReturn {
  downloading: boolean;
  downloadFile: (fileId: string, filename: string) => Promise<void>;
}

export function useFileDownload(): UseFileDownloadReturn {
  const [downloading, setDownloading] = useState(false);

  const downloadFile = useCallback(async (fileId: string, filename: string) => {
    setDownloading(true);
    try {
      const url = api.getDownloadUrl(fileId);
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Download error:', err);
      throw err;
    } finally {
      setDownloading(false);
    }
  }, []);

  return { downloading, downloadFile };
}

interface UseIndividualGenerationReturn {
  generating: boolean;
  generateWorkplan: (grantInfo: GrantInfo, instructions?: string) => Promise<void>;
  generateBudget: (grantInfo: GrantInfo, instructions?: string) => Promise<void>;
  generateReport: (grantInfo: GrantInfo, instructions?: string) => Promise<void>;
}

export function useIndividualGeneration(
  onUpdate: (update: Partial<ProcessResponse>) => void
): UseIndividualGenerationReturn {
  const [generating, setGenerating] = useState(false);

  const generateWorkplan = useCallback(async (grantInfo: GrantInfo, instructions = '') => {
    setGenerating(true);
    try {
      const workplan = await api.generateWorkplan(grantInfo, instructions);
      onUpdate({ workplan });
    } finally {
      setGenerating(false);
    }
  }, [onUpdate]);

  const generateBudget = useCallback(async (grantInfo: GrantInfo, instructions = '') => {
    setGenerating(true);
    try {
      const budget = await api.generateBudget(grantInfo, instructions);
      onUpdate({ budget });
    } finally {
      setGenerating(false);
    }
  }, [onUpdate]);

  const generateReport = useCallback(async (grantInfo: GrantInfo, instructions = '') => {
    setGenerating(true);
    try {
      const report = await api.generateReport(grantInfo, instructions);
      onUpdate({ report });
    } finally {
      setGenerating(false);
    }
  }, [onUpdate]);

  return { generating, generateWorkplan, generateBudget, generateReport };
}
