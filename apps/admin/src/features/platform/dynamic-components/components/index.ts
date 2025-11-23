/**
 * Dynamic Components Index - Platform
 *
 * Exports platform-level dynamically loadable components.
 * CapEx-specific components are in playbooks/capex/dynamic-components/
 */

// Core renderers
export { DynamicTable } from './DynamicTable';
export { DynamicLayout } from './DynamicLayout';
export { DynamicCard } from './DynamicCard';
export { DynamicChart } from './DynamicChart';
export { DynamicTableCard } from './common/DynamicTableCard';

// Platform components
export { UsersTable } from './UsersTable';
export { RolesTable } from './RolesTable';
export { DepartmentsTable } from './DepartmentsTable';
export { AuditEventsTimeline } from './AuditEventsTimeline';

// Core renderer types
export type { DynamicTableProps, TableColumn, TableColumnType } from './DynamicTable';
export type { DynamicLayoutProps } from './DynamicLayout';
export type {
  DynamicCardProps,
  DynamicCardMetric,
  DynamicCardIconProps,
  DynamicCardProgress,
} from './DynamicCard';
export type { DynamicChartProps, SupportedChartType } from './DynamicChart';
export type { DynamicTableCardProps } from './common/DynamicTableCard';

// Platform component types
export type { UsersTableProps, UserRecord } from './UsersTable';
export type { RolesTableProps, RoleRecord } from './RolesTable';
export type { DepartmentsTableProps, DepartmentRecord } from './DepartmentsTable';
export type { AuditEventsTimelineProps, AuditEventRecord } from './AuditEventsTimeline';

