import { BaseResponse } from '@/src/features/platform/common/types/base';

// Upload params and response types for AOP
export interface UploadAopProjectParams {
  file: File;
  playbookSlug: string;  // Playbook slug for path-based routing
  workspaceSlug?: string; // Optional workspace slug for scoping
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
  
  // File info
  filename?: string; // Backend uses lowercase
  fileName?: string; // Legacy support
  file_size?: number;
  file_size_display?: string;
  
  // Fiscal year
  fiscal_year?: string;
  fiscal_year_display?: string;
  fiscalYear?: string; // Legacy support
  fiscalYearDisplay?: string; // Legacy support
  
  // Upload metadata
  uploaded_at?: string;
  uploaded_at_display?: string;
  uploaded_at_relative?: string;
  uploaded_by_name?: string;
  uploadDate?: string; // Legacy support
  uploadDateDisplay?: string; // Legacy support
  uploadDateRelative?: string; // Legacy support
  uploadedBy?: string; // Legacy support
  uploadedByName?: string; // Legacy support
  
  // Status
  status: string;
  status_semantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral';
  statusSemantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral'; // Legacy support
  statusLabel?: string;
  
  // Processing results
  project_count?: number;
  projects_created?: number;
  projects_updated?: number;
  projects_skipped?: number;
  projectCount?: number; // Legacy support
  projectsCreated?: number; // Legacy support
  projectsUpdated?: number; // Legacy support
  projectsSkipped?: number; // Legacy support
  
  // Summary info
  summary?: string;
  success_rate?: number;
  success_rate_display?: string;
  successRate?: number; // Legacy support
  
  // Department info
  department_count?: number;
  departments?: string[];
  
  // Error info
  error_count?: number;
  error_details?: string[];
  errorCount?: number; // Legacy support
  errors?: string[]; // Legacy support
  
  // Processing time
  processing_time?: number;
  processing_time_display?: string;
  processingTime?: number; // Legacy support
  processing_notes?: string;
  
  // Budget
  total_budget?: number | null;
  total_budget_display?: string | null;
  totalBudget?: string; // Legacy support
  totalBudgetDisplay?: string; // Legacy support
  
  // Legacy fields
  size?: string;
  version?: number;
  versionNote?: string;
  totalRows?: number;
  totalSuccessful?: number;
  totalFailed?: number;
  uploadedAt?: string;
}