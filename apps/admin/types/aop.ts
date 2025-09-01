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
  planned?: number;  // Computed field from backend - sum of all year planned values
  total_actuals?: number;  // Computed field from backend - sum of all year actuals
  total_balance?: number;  // Computed field from backend - sum of all year balance
  years: AopProjectYear[];
  created_at: string;
  updated_at: string;
}