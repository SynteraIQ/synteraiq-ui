import type { DynamicComponentStatus } from '@/src/features/platform/dynamic-components/types/schema.types';

export interface FiscalYearData {
  fiscal_year: number;
  total_budget: number;
  total_budget_display?: string;
  allocated: number;
  allocated_display?: string;
  reserved?: number;
  reserved_display?: string;
  available?: number;
  available_display?: string;
  utilization_percentage: number;
  department_count?: number;
  project_count?: number;
  allocation_count?: number;
}

export interface FiscalYearTotals {
  total_budget: number;
  total_budget_display?: string;
  allocated: number;
  allocated_display?: string;
  reserved?: number;
  reserved_display?: string;
  available?: number;
  available_display?: string;
}

export interface YearOverYearChange {
  budget_change_percentage?: number;
  allocation_change_percentage?: number;
}

export interface FiscalYearComparisonProps {
  data: FiscalYearData[];
  totals?: FiscalYearTotals;
  year_over_year_change?: YearOverYearChange;
  className?: string;
  status?: DynamicComponentStatus;
}
