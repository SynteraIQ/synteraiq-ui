/**
 * Dynamic Components Index
 * 
 * Exports all dynamically loadable components.
 * These components can be imported using dynamic imports from the backend registry.
 */

export { DynamicTable } from './DynamicTable';
export { DynamicLayout } from './DynamicLayout';
export { DynamicCard } from './DynamicCard';
export { DynamicChart } from './DynamicChart';
export { DynamicForm, DynamicFormField, DynamicFormButton } from './DynamicForm';
export { ProposalsTable } from './ProposalsTable';

export type { DynamicTableProps, TableColumn, TableColumnType } from './DynamicTable';
export type { DynamicLayoutProps } from './DynamicLayout';
export type {
  DynamicCardProps,
  DynamicCardMetric,
  DynamicCardIconProps,
  DynamicCardProgress,
} from './DynamicCard';
export type { DynamicChartProps, SupportedChartType } from './DynamicChart';
export type { ProposalsTableProps } from './ProposalsTable';

