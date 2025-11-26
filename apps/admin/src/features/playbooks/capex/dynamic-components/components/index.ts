/**
 * Dynamic Components Index - CapEx Playbook
 *
 * Exports CapEx-specific dynamically loadable components.
 * Core renderers are in platform/dynamic-components/
 */

// CapEx components
export { DepartmentBudgetSummary } from './DepartmentBudgetSummary';
export { AOPProjectStatusSummary } from './AOPProjectStatusSummary';
export { ProposalsTable } from './ProposalsTable';
export { ProposalDetails } from './ProposalDetails';
export { ProposalDetailsCard } from './ProposalDetailsCard/ProposalDetailsCard';
export { ProposalFullDetails } from './ProposalFullDetails';
export { FormProposal } from './FormProposal';
export { ApprovalWorkflowSteps } from './ApprovalWorkflowSteps';
export { FormApprovalReason } from './FormApprovalReason';

// Budget Analytics components
export { BudgetHealthDashboard } from './BudgetHealthDashboard';
export { FiscalYearComparison } from './FiscalYearComparison';
export { TopConsumersChart } from './TopConsumersChart';
export { CategoryDistributionChart } from './CategoryDistributionChart';

// CapEx component types
export type { DepartmentBudgetSummaryProps } from './DepartmentBudgetSummary';
export type { AOPProjectStatusSummaryProps } from './AOPProjectStatusSummary';
export type { ProposalsTableProps } from './ProposalsTable';
export type { ProposalRecord } from './ProposalsTable/ProposalsTable.types';
export type { ProposalDetailsProps } from './ProposalDetails/ProposalDetails.types';
export type { ProposalDetailsCardProps } from './ProposalDetailsCard/ProposalDetailsCard.types';
export type { ProposalFullDetailsProps, ProposalFullDetailsRecord, CrossUtilSelection } from './ProposalFullDetails';
export type { FormProposalProps } from './FormProposal';
export type { ApprovalWorkflowStepsProps } from './ApprovalWorkflowSteps';
export type { FormApprovalReasonProps } from './FormApprovalReason';

// Budget Analytics component types
export type { BudgetHealthDashboardProps, BudgetStatus, BudgetAlert } from './BudgetHealthDashboard';
export type { FiscalYearComparisonProps, FiscalYearData, FiscalYearTotals, YearOverYearChange } from './FiscalYearComparison';
export type { TopConsumersChartProps, ConsumerData, MetricType, EntityType } from './TopConsumersChart';
export type { CategoryDistributionChartProps, CategoryData, ChartData } from './CategoryDistributionChart';
