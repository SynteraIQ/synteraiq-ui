import type { DynamicComponentStatus } from '@/src/features/platform/dynamic-components/types/schema.types';

export interface ConsumerData {
  entity_id: string;
  entity_name: string;
  entity_type: 'department' | 'category';
  metric: string;
  value: number;
  value_display: string;
  percentage_of_total?: number;
  total_budget: number;
  total_budget_display?: string;
}

export type MetricType = 'allocated' | 'reserved' | 'spent' | 'utilization';
export type EntityType = 'department' | 'category';

export interface TopConsumersChartProps {
  data: ConsumerData[];
  metric: MetricType;
  entity_type: EntityType;
  className?: string;
  status?: DynamicComponentStatus;
}
