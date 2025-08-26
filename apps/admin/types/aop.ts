import { BaseResponse } from "./fetch";

export interface AopProjectYear {
  fiscal_year: number;
  planned: number;
  approved: number;
  actuals: number;
  likely: number;
}

export interface AopProject {
  id: string;
  project_no: string;
  name: string;
  description: string;
  department_id: string;  // UUID of the department
  department_name?: string;  // Human-readable department name from backend
  department?: string;  // Legacy field for backward compatibility
  type: string;
  nature: string;
  priority: string;
  status: string;
  version: number;
  total_budget?: number;  // Legacy field - may not be present
  total_planned?: number;  // Computed field from backend - sum of all year planned values
  total_actuals?: number;  // Computed field from backend - sum of all year actuals
  total_balance?: number;  // Computed field from backend - sum of all year balance
  years: AopProjectYear[];
  created_at: string;
  updated_at: string;
}

export interface UploadAopProjectParams {
  file: File;
  versionNote?: string;
  fiscalYear?: number;
}

export interface UploadAopProjectResponse extends BaseResponse {
  status: 'success' | 'partial_success' | 'failed';  // Use this for UI state determination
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