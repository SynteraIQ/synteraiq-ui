import { BaseResponse } from '@/types/fetch';

// Upload params and response types for AOP
export interface UploadAopProjectParams {
  file: File;
  versionNote?: string;
  fiscalYear?: number;
}

export interface UploadAopProjectResponse extends BaseResponse {
  // success field comes from BaseResponse, determines if operation was successful
  version?: number;
  version_note?: string;
  projects_created: number;
  projects_updated: number;
  projects_skipped: number;
  total_rows: number;
  total_successful: number;  // Total successfully processed (created + updated)
  total_failed: number;       // Total failed rows
  success_rate: number;       // Percentage of successful rows (0-100)
  errors: string[];          // Array of error messages (may be truncated)
  error_count: number;       // Total number of errors (may be > errors.length if truncated)
  processing_time: number;
  uploaded_by: string;
  uploaded_at: string;
}

// Upload history types for AOP
export interface AopUploadHistory {
  id: string;
  idempotency_key?: string | null;
  client_version?: string | null;
  fileName: string;
  fiscalYear: string;
  fiscalYearDisplay?: string; // Backend should provide formatted display
  uploadDate: string;
  uploadDateDisplay?: string; // Backend should provide formatted display
  uploadDateRelative?: string; // Backend should provide relative time
  uploadedBy: string;
  uploadedByName?: string; // Backend should provide user name instead of UUID
  size: string;
  status: 'success' | 'failed' | 'partial_success' | 'processing' | 'active' | 'archived' | string;
  statusSemantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral'; // Backend semantic status
  statusLabel?: string; // Backend display label
  uploadStatus?: 'success' | 'partial_success' | 'failed';
  version: number;
  versionNote?: string;
  projectCount: number;
  projectsCreated: number;
  projectsUpdated: number;
  projectsSkipped: number;
  projectsFailed?: number;
  totalRows: number;
  totalSuccessful?: number;
  totalFailed?: number;
  successRate?: number;
  totalBudget: string;
  totalBudgetDisplay?: string; // Backend should provide formatted budget
  departments?: string[];
  errors?: string[];
  errorCount?: number;
  processingTime?: number;
  uploadedAt: string;
}