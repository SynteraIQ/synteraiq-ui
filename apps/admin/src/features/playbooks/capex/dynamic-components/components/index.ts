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
export { FormProposal } from './FormProposal';
export { ApprovalWorkflowSteps } from './ApprovalWorkflowSteps';
export { FormApprovalReason } from './FormApprovalReason';

// CapEx component types
export type { DepartmentBudgetSummaryProps } from './DepartmentBudgetSummary';
export type { AOPProjectStatusSummaryProps } from './AOPProjectStatusSummary';
export type { ProposalsTableProps } from './ProposalsTable';
export type { ProposalRecord } from './ProposalsTable/ProposalsTable.types';
export type { ProposalDetailsProps } from './ProposalDetails/ProposalDetails.types';
export type { ProposalDetailsCardProps } from './ProposalDetailsCard/ProposalDetailsCard.types';
export type { FormProposalProps } from './FormProposal';
export type { ApprovalWorkflowStepsProps } from './ApprovalWorkflowSteps';
export type { FormApprovalReasonProps } from './FormApprovalReason';
