import type { DynamicComponentStatus } from '@/src/features/platform/dynamic-components/types/schema.types';

export interface StatusBreakdownRow {
  status: string;
  count: number;
  budget: number;
  budget_display?: string;
}

export interface DepartmentBudgetRow {
  department: string;
  count: number;
  budget: number;
  budget_display?: string;
  actuals: number;
  actuals_display?: string;
  balance: number;
  balance_display?: string;
}

export interface AOPProjectStatusTotals {
  total_projects: number;
  total_budget: number;
  total_budget_display?: string;
  total_actuals: number;
  total_actuals_display?: string;
  total_balance: number;
  total_balance_display?: string;
  currency?: string;
}

export interface AOPProjectStatusSummaryData {
  status_breakdown?: StatusBreakdownRow[];
  department_budgets?: DepartmentBudgetRow[];
  totals?: AOPProjectStatusTotals;
}

export interface AOPProjectStatusSummaryProps {
  data?: AOPProjectStatusSummaryData;
  className?: string;
  status?: DynamicComponentStatus;
}

