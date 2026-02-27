/**
 * AOP Projects Types
 *
 * These types should match the backend API responses.
 * Once OpenAPI generation is working, these will be auto-generated.
 */

// AOP Project Year data
export interface AopProjectYear {
  fiscal_year: number;
  planned: number;
  actuals_till_date: number;
  estimate: number;
  likely: number;
  balance?: number;
  upload_unit?: string;
  
  // Budget breakdown
  available_budget?: number;
  allocated?: number; // Budget allocated to approved proposals
  reserved?: number; // Budget reserved by draft proposals
  
  // Display fields from backend
  planned_display?: string;
  actuals_till_date_display?: string;
  estimate_display?: string;
  likely_display?: string;
  available_budget_display?: string;
  allocated_display?: string;
  reserved_display?: string;
}

// AOP Project
export interface AopProject {
  id: string;
  account_id: string;
  project_no: string;
  name: string;
  description: string;
  department_id: string;  // UUID of the department
  department_name?: string;  // Human-readable department name from backend
  department_code?: string;  // Department code (e.g., "FIN", "IT")
  type: string;
  nature: string;
  priority: string;
  status: string;
  status_semantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral'; // Backend semantic status
  status_label?: string; // Backend display label
  fiscal_year?: number;
  category?: string | null; // Project category
  location?: string | null; // Project location
  budget_type?: 'budgeted' | 'unbudgeted'; // Budgeted or Unbudgeted project
  currency?: string; // Currency code (e.g., "INR")
  amount_unit?: string; // Amount unit (e.g., "actual")
  
  // Project cost
  project_cost?: number;
  project_cost_display?: string;
  
  // WBS information
  wbs_number?: string | null;
  covered_in_mytp?: boolean;
  io_wbs_issued?: boolean;

  // Budget fields - raw values
  total_budget?: number;
  total_planned?: number;
  total_likely?: number;
  total_actuals?: number;
  balance?: number; // Remaining balance (planned - actuals)

  // Budget breakdown fields
  total_allocated?: number; // Budget allocated to approved proposals
  total_reserved?: number; // Budget reserved by draft proposals
  total_available?: number; // Available budget for new proposals

  // Budget display fields - formatted strings from backend
  total_budget_display?: string;
  total_planned_display?: string;
  total_likely_display?: string;
  total_actuals_display?: string;
  total_allocated_display?: string;
  total_reserved_display?: string;
  total_available_display?: string;
  balance_display?: string;

  // Year-specific budget fields (populated when fiscal_year filter is applied)
  fiscal_year_filter?: number; // The fiscal year filter that was applied
  fiscal_year_planned?: number; // Planned budget for the filtered fiscal year
  fiscal_year_available?: number; // Available budget for the filtered fiscal year
  fiscal_year_allocated?: number; // Budget allocated for the filtered fiscal year
  fiscal_year_reserved?: number; // Budget reserved for the filtered fiscal year
  fiscal_year_planned_display?: string; // Formatted planned budget
  fiscal_year_available_display?: string; // Formatted available budget

  // Progress information
  progress_percentage?: number; // Project progress percentage (0-100)
  utilization_percentage?: number; // Budget utilization percentage

  // Year allocations
  years?: AopProjectYear[]; // Detailed year-wise allocations (optional)
  fiscal_years?: string[]; // List of fiscal years with allocations (e.g., ["2025", "2026"])

  // Timestamps
  created_at: string;
  created_at_display?: string; // Formatted display date
  created_at_relative?: string; // Relative time (e.g., "2 days ago")
  updated_at: string;
  updated_at_display?: string; // Formatted display date
  deleted_at?: string | null;
}

// Common option type used across metadata
interface MetadataOption {
  value: string;
  label: string;
  count: number;
}

// AOP Projects metadata response
export interface AOPProjectMetadata {
  departments: Array<string | { code: string; name: string; value?: string; count?: number }>;
  statuses: MetadataOption[];
  types: MetadataOption[];
  natures: MetadataOption[];
  priorities: MetadataOption[];
  budget_range: {
    min: number;
    max: number;
  };
  fiscal_years: number[];
  current_fiscal_year: number; // Current fiscal year from database (single source of truth)
  current_fiscal_year_display: string; // Formatted display value (e.g., "FY2026")
  time_ranges: {
    value: string;
    label: string;
  }[];
  summary: {
    total_projects: number;
    total_planned: number;
    total_actuals: number;
    total_balance: number;
    avg_completion_rate: number;
    projects_by_status: {
      addition: number;
      work_in_progress: number;
      provisional: number;
      delayed: number;
      project_for_fy26: number;
    };
  };
}
