// Budget-related types for the Budget IQ feature

export type BudgetType = 'capex' | 'opex' | 'all';
export type BudgetStatusLevel = 'normal' | 'warning' | 'critical';
export type TrendDirection = 'increasing' | 'decreasing' | 'stable';
export type AlertSeverity = 'low' | 'medium' | 'high';

// Budget Overview Types
export interface BudgetOverview {
  total_budget: number;
  total_budget_display: string;
  allocated: number;
  allocated_display: string;
  committed: number;
  committed_display: string;
  spent: number;
  spent_display: string;
  available: number;
  available_display: string;
  utilization_rate: number;
  spending_rate: number;
  status: BudgetStatus;
  breakdown_by_status?: BudgetBreakdown;
  department_allocations?: DepartmentAllocation[];
}

export interface BudgetStatus {
  level: BudgetStatusLevel;
  message: string;
}

export interface BudgetBreakdown {
  draft?: { count: number; amount: number };
  approved?: { count: number; amount: number };
  in_progress?: { count: number; amount: number };
}

export interface DepartmentAllocation {
  department: string;
  allocated: number;
  utilized: number;
  available: number;
}

// Budget Insights Types
export interface BudgetInsightsSummary {
  fiscal_year: string;
  summary: {
    total_budget: number;
    total_budget_display: string;
    utilization_percentage: number;
  };
  status: BudgetStatus;
  recommendations: string[];
  metrics: {
    utilization_rate: number;
    spend_rate: number;
    commitment_coverage: number;
  };
}

export interface DepartmentBudgetInsight {
  name: string;
  total_budget: number;
  utilized: number;
  utilization: number;
  status: BudgetStatusLevel;
  efficiency_score: number;
}

export interface DepartmentInsights {
  fiscal_year: string;
  departments: DepartmentBudgetInsight[];
  summary: {
    total_departments: number;
    high_utilization: number;
    low_utilization: number;
  };
}

// Budget Trends Types
export interface BudgetTrend {
  month: string;
  amount: number;
  proposal_count: number;
  change_percentage: number;
}

export interface BudgetTrends {
  period: string;
  trends: BudgetTrend[];
  summary: {
    total_spending: number;
    average_monthly: number;
    trend_direction: TrendDirection;
  };
}

// Budget Alerts Types
export interface BudgetAlert {
  type: string;
  severity: AlertSeverity;
  message: string;
  department_id?: string;
}

export interface BudgetAlerts {
  alerts: BudgetAlert[];
  total_alerts: number;
  timestamp: string;
}

// Department Budget Types
export interface DepartmentBudget {
  department_id: string;
  department_name: string;
  total_budget: number;
  total_budget_display: string;
  allocated: number;
  committed: number;
  spent: number;
  available: number;
  utilization_percentage: number;
}

export interface DepartmentBudgets {
  departments: DepartmentBudget[];
  summary: {
    total_budget: number;
    total_allocated: number;
    total_available: number;
  };
}

// Budget Allocation Types (matching backend response from budget.py)
export interface BudgetAllocation {
  id: string;
  department_id: string;
  department_name: string;
  aop_project_id?: string;
  aop_project_name?: string;
  aop_project_no?: string;
  fiscal_year: number;
  budget_type: string;
  total: number;
  allocated_amount: number;
  reserved: number;
  available_budget: number;
  currency: string;
  // Display formatted
  total_display: string;
  allocated_display: string;
  reserved_display: string;
  available_display: string;
  // Percentages
  allocated_percent: number;
  reserved_percent: number;
  available_percent: number;
  created_at?: string;
}

export interface BudgetAllocations {
  allocations: BudgetAllocation[];
  total_count: number;
  page?: number;
  page_size?: number;
  total_pages?: number;
  has_next?: boolean;
  has_prev?: boolean;
  summary: {
    total_budget: number;
    total_allocated: number;
    total_reserved: number;
    total_available: number;
    total_budget_display: string;
    total_allocated_display: string;
    total_reserved_display: string;
    total_available_display: string;
  };
}

// API Response Types
export interface BudgetApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp?: string;
  meta?: {
    pagination?: {
      page: number;
      page_size: number;
      total: number;
      total_pages: number;
      has_next: boolean;
      has_prev: boolean;
    };
  };
}

// Query Parameters Types
export interface BudgetQueryParams {
  fiscal_year?: string;
  department?: string;
  budget_type?: BudgetType;
  workspace_id?: string;
  project_id?: string;
  cost_center?: string;
}

export interface DepartmentQueryParams {
  fiscal_year?: string;
  limit?: number;
  workspace_id?: string;
}

export interface TrendQueryParams {
  months?: number;
  workspace_id?: string;
}

export interface AllocationQueryParams {
  fiscal_year?: string; // Optional - if not provided, fetch all allocations
  department_id?: string;
  budget_type?: BudgetType;
  workspace_id?: string;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

// Budget Movement Types
export type BudgetMovementType =
  | 'create'        // Initial budget creation
  | 'reserve'       // Reserve for pending proposal
  | 'release'       // Release reserved amount (proposal rejected/withdrawn)
  | 'allocate'      // Allocate for approved proposal
  | 'transfer_out'  // Transfer out to another department
  | 'transfer_in';  // Transfer in from another department

export interface BudgetMovement {
  id: string;
  proposal_id: string;
  proposal_no?: string;
  movement_type: BudgetMovementType;
  from_entity_type?: string;
  from_entity_id?: string;
  from_entity_name?: string;
  to_entity_type?: string;
  to_entity_id?: string;
  to_entity_name?: string;
  amount: number;
  currency: string;
  fiscal_year: number;
  before_allocated?: number;
  after_allocated?: number;
  before_reserved?: number;
  after_reserved?: number;
  before_available?: number;
  after_available?: number;
  reason?: string;
  context?: Record<string, any>;
  performed_by: string;
  performed_by_name?: string;
  performed_at: string;
  performed_at_display: string;
  // Display formatted amounts
  amount_display: string;
  before_allocated_display?: string;
  after_allocated_display?: string;
  before_reserved_display?: string;
  after_reserved_display?: string;
  before_available_display?: string;
  after_available_display?: string;
}

export interface BudgetMovements {
  movements: BudgetMovement[];
  total_count: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

export interface MovementQueryParams {
  fiscal_year: string;
  movement_type?: BudgetMovementType;
  department_id?: string;
  proposal_id?: string;
  workspace_id?: string;
  page?: number;
  page_size?: number;
}