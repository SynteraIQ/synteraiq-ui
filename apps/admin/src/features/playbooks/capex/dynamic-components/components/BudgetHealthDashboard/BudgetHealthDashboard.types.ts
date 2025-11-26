import type { DynamicComponentStatus } from '@/src/features/platform/dynamic-components/types/schema.types';

export interface BudgetStatus {
  total_budget: number;
  total_budget_display?: string;
  allocated: number;
  allocated_display?: string;
  allocated_percentage: number;
  reserved: number;
  reserved_display?: string;
  reserved_percentage: number;
  available: number;
  available_display?: string;
  available_percentage: number;
}

export interface BudgetAlert {
  type: 'critical' | 'warning' | 'info';
  message: string;
  detail: string;
}

export interface BudgetHealthDashboardProps {
  status: BudgetStatus;
  health_score: number;
  health_grade: string;
  alerts: BudgetAlert[];
  recommendations: string[];
  fiscal_year?: number;
  title?: string;
  className?: string;
  componentStatus?: DynamicComponentStatus;
}
