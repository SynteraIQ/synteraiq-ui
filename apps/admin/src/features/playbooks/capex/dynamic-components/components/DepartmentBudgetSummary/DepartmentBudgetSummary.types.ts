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
  utilization_percentage?: number;
  allocation_count: number;
}

export interface DepartmentBudgetTotals {
  total_budget?: number;
  total_budget_display?: string;
  total_allocated?: number;
  total_allocated_display?: string;
  total_reserved?: number;
  total_reserved_display?: string;
  total_available?: number;
  total_available_display?: string;
  currency?: string;
}

export interface DepartmentBudgetSummaryProps {
  data: DepartmentBudgetRow[];
  totals?: DepartmentBudgetTotals;
  className?: string;
  status?: DynamicComponentStatus;
  // Context-specific props
  enableRowChat?: boolean; // True for chat context, false/undefined for list pages
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
  };
}

