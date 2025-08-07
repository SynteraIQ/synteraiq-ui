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
  type: string;
  nature: string;
  priority: string;
  status: string;
  version: number;
  total_budget: number;
  years: AopProjectYear[];
  created_at: string;
  updated_at: string;
}

export interface UploadAopProjectParams {
  file: File;
  versionNote?: string;
}

export interface UploadAopProjectResponse extends BaseResponse {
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