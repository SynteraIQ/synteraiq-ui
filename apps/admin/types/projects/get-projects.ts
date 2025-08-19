export interface ProjectYear {
  [key: string]: any;
}

export interface GetProjectItem {
  id: string;
  project_no: string;
  name: string;
  description: string;
  department: string;
  type: string;
  nature: string;
  priority: 'low' | 'medium' | 'high' | string;
  status: 'active' | 'completed' | 'on_hold' | 'cancelled' | string;
  version: number;
  total_budget: number;
  years: ProjectYear[];
  created_at: string;
  updated_at: string;
  total_balance?: number;
}

export interface GetProjectsParams {
  page?: number;
  pageSize?: number;
  status?: string;
  search?: string;
  department?: string;
  project_type?: string;
}

export interface GetProjectsResponse {
  projects: GetProjectItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}