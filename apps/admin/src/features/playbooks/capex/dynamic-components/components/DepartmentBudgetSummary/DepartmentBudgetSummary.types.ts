import type { DynamicComponentStatus } from '@/src/features/platform/dynamic-components/types/schema.types';

export interface DepartmentBudgetRow {
  department_id?: string;
  department_name: string;
  total_budget: number;
  total_budget_display?: string;
  allocated_amount: number;
  allocated_display?: string;
  reserved: number;
  reserved_display?: string;
  available_budget: number;
  available_display?: string;
  allocation_count: number;
}

export interface DepartmentBudgetTotals {
  total_budget?: number;
  total_allocated?: number;
  total_reserved?: number;
  total_available?: number;
  currency?: string;
}

export interface DepartmentBudgetSummaryProps {
  data: DepartmentBudgetRow[];
  totals?: DepartmentBudgetTotals;
  className?: string;
  status?: DynamicComponentStatus;
}

