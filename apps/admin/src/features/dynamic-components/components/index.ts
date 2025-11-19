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
export { DepartmentBudgetSummary } from './DepartmentBudgetSummary';
export { AOPProjectStatusSummary } from './AOPProjectStatusSummary';
export { DynamicTableCard } from './common/DynamicTableCard';
export { ProposalsTable } from './ProposalsTable';
export { ProposalDetails } from './ProposalDetails';
export { ProposalDetailsCard } from './ProposalDetailsCard/ProposalDetailsCard';
export { FormProposal } from './FormProposal';
export { ApprovalWorkflowSteps } from './ApprovalWorkflowSteps';
export { FormApprovalReason } from './FormApprovalReason';

// Platform components
export { UsersTable } from './UsersTable';
export { RolesTable } from './RolesTable';
export { DepartmentsTable } from './DepartmentsTable';
export { AuditEventsTimeline } from './AuditEventsTimeline';

export type { DynamicTableProps, TableColumn, TableColumnType } from './DynamicTable';
export type { DynamicLayoutProps } from './DynamicLayout';
export type {
  DynamicCardProps,
  DynamicCardMetric,
  DynamicCardIconProps,
  DynamicCardProgress,
} from './DynamicCard';
export type { DynamicChartProps, SupportedChartType } from './DynamicChart';
export type { DepartmentBudgetSummaryProps } from './DepartmentBudgetSummary';
export type { AOPProjectStatusSummaryProps } from './AOPProjectStatusSummary';
export type { DynamicTableCardProps } from './common/DynamicTableCard';
export type { ProposalsTableProps } from './ProposalsTable';
export type { ProposalRecord } from './ProposalsTable/ProposalsTable.types';
export type { ProposalDetailsProps } from './ProposalDetails/ProposalDetails.types';
export type { ProposalDetailsCardProps } from './ProposalDetailsCard/ProposalDetailsCard.types';
export type { FormProposalProps } from './FormProposal';
export type { ApprovalWorkflowStepsProps } from './ApprovalWorkflowSteps';
export type { FormApprovalReasonProps } from './FormApprovalReason';

// Platform component types
export type { UsersTableProps, UserRecord } from './UsersTable';
export type { RolesTableProps, RoleRecord } from './RolesTable';
export type { DepartmentsTableProps, DepartmentRecord } from './DepartmentsTable';
export type { AuditEventsTimelineProps, AuditEventRecord } from './AuditEventsTimeline';

