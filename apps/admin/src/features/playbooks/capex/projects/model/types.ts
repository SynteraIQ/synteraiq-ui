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
  approved: number;
  actuals_till_date: number;
  likely: number;
  balance?: number;
  upload_unit?: string;
  available_budget?: number;
  allocated_amount?: number;
  reserved?: number;
  // Display fields from backend
  planned_display?: string;
  approved_display?: string;
  actuals_till_date_display?: string;
  likely_display?: string;
  available_budget_display?: string;
  reserved_display?: string;
  allocated_display?: string;
}

// AOP Project
export interface AopProject {
  id: string;
  account_id: string;
  project_no: string;
  name: string;
  description: string;
  department_id: string;  // UUID of the department
  dept_id?: string; // Alternative department ID field
  department_name?: string;  // Human-readable department name from backend
  department_code?: string;  // Department code (e.g., "FIN", "IT")
  department?: string;  // Legacy field for backward compatibility
  type: string;
  nature: string;
  priority: string;
  status: string;
  statusSemantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral'; // Backend semantic status
  statusLabel?: string; // Backend display label
  fiscal_year?: number; // 🆕 Fiscal year
  category?: string; // Project category
  location?: string; // 🆕 Project location
  currency?: string; // Currency code (e.g., "INR")
  amount_unit?: string; // Amount unit (e.g., "actual")
  wbs_number?: string | null; // WBS number
  covered_in_mytp?: boolean; // Whether covered in MYTP
  io_wbs_issued?: boolean; // Whether IO/WBS is issued
  version?: number;

  // Budget fields - using actual API response field names
  total_budget?: number;
  total_budget_display?: string; // Formatted budget display
  total_planned?: number;
  total_actuals?: number;
  total_actuals_display?: string; // Formatted actuals display
  total_approved?: number;
  total_approved_display?: string;
  balance?: number; // Remaining balance

  // Budget breakdown fields (NEW)
  total_allocated?: number; // Budget allocated to proposals
  total_allocated_display?: string;
  total_reserved?: number; // Budget reserved by proposals
  total_reserved_display?: string;
  total_available?: number; // Available budget for new proposals
  total_available_display?: string;

  // Year-specific budget fields (populated when fiscal_year filter is applied)
  fiscal_year_filter?: number; // The fiscal year filter that was applied
  fiscal_year_planned?: number; // Planned budget for the filtered fiscal year
  fiscal_year_available?: number; // Available budget for the filtered fiscal year
  fiscal_year_allocated?: number; // Budget allocated for the filtered fiscal year
  fiscal_year_reserved?: number; // Budget reserved for the filtered fiscal year
  fiscal_year_planned_display?: string; // Formatted planned budget
  fiscal_year_available_display?: string; // Formatted available budget

  // Legacy fields for backward compatibility
  budgetDisplay?: string; // Backend should provide formatted budget display
  planned?: number;  // Computed field from backend - sum of all year planned values
  planned_display?: string; // Formatted planned budget from backend
  plannedDisplay?: string; // Backend should provide formatted planned display
  actualsDisplay?: string; // Backend should provide formatted actuals display
  total_balance?: number;  // Computed field from backend - sum of all year balance
  progressPercentage?: number; // Backend should provide calculated progress percentage

  years?: AopProjectYear[]; // Made optional as it may not always be present
  created_at: string;
  created_at_display?: string; // Formatted display date
  updated_at: string;
  updated_at_display?: string; // Formatted display date
  deleted_at?: string | null;

  // Budget availability (calculated from total_budget - allocated - reserved)
  available_budget?: number;
  available_budget_display?: string;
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
