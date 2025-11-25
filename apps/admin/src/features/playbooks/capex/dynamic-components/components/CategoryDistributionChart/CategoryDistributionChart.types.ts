import type { DynamicComponentStatus } from '@/src/features/platform/dynamic-components/types/schema.types';

export interface CategoryData {
  category: string;
  total_budget: number;
  total_budget_display?: string;
  allocated: number;
  allocated_display?: string;
  available: number;
  available_display?: string;
  percentage: number;
}

export interface ChartData {
  type: 'pie';
  labels: string[];
  data: number[];
  percentages: number[];
}

export interface CategoryDistributionChartProps {
  data: CategoryData[];
  chart_data?: ChartData;
  total_budget: number;
  total_budget_display?: string;
  className?: string;
  status?: DynamicComponentStatus;
}
