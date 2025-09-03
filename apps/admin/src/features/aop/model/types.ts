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
  idempotency_key?: string | null; // New field from backend
  client_version?: string | null; // New field from backend
  fileName: string;
  fiscalYear: string;
  uploadDate: string;
  uploadedBy: string;
  size: string;
  status: 'success' | 'failed' | 'partial_success' | 'processing' | 'active' | 'archived' | string; // Accept backend values as-is
  uploadStatus?: 'success' | 'partial_success' | 'failed'; // New detailed status
  version: number;
  versionNote?: string;
  projectCount: number;
  projectsCreated: number;
  projectsUpdated: number;
  projectsSkipped: number;
  projectsFailed?: number; // New field for failed projects
  totalRows: number;
  totalSuccessful?: number; // New field for total successful (created + updated)
  totalFailed?: number; // New field for total failed rows
  successRate?: number; // New field for success percentage
  totalBudget: string;
  departments?: string[];
  errors?: string[];
  errorCount?: number; // Total errors (may be > errors.length if truncated)
  processingTime?: number;
  uploadedAt: string;
}