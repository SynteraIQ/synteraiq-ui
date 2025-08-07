export interface UploadAopProjectParams {
  file: File;
  versionNote?: string;
}

export interface UploadAopProjectResponse {
  success: boolean;
  version: number;
  version_note: string;
  projects_created: number;
  projects_updated: number;
  projects_skipped: number;
  total_rows: number;
  errors: string[];
  processing_time: number;
  uploaded_by: string;
  uploaded_at: string;
}