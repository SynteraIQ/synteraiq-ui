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

// Budget Allocation Types
export interface BudgetAllocation {
  id: string;
  department_id: string;
  department_name: string;
  fiscal_year: number;
  category: string;
  total_budget: number;
  total_budget_display: string;
  allocated_amount: number;
  committed_amount: number;
  spent_amount: number;
  available_amount: number;
  utilization_rate: number;
  is_locked: boolean;
  created_at: string;
}

export interface BudgetAllocations {
  allocations: BudgetAllocation[];
  total_count: number;
  currency: string;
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
  fiscal_year: string;
  department_id?: string;
  budget_type?: BudgetType;
  workspace_id?: string;
}