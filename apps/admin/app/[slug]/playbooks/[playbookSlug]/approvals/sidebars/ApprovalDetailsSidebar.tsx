'use client';

import { useMemo } from 'react';
import { FileText } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useApprovalIQ } from '@/src/features/playbooks/capex/providers/ApprovalIQContext';
import { ProposalFullDetails } from '@/src/features/playbooks/capex/dynamic-components/components/ProposalFullDetails';
import type { ProposalFullDetailsRecord } from '@/src/features/playbooks/capex/dynamic-components/components/ProposalFullDetails';

export function ApprovalDetailsSidebar() {
  const { selectedApproval } = useApprovalIQ();
  const params = useParams();
  const playbookSlug = params?.playbookSlug as string || 'capex';

  // Map approval data to ProposalFullDetailsRecord format
  const proposalData: ProposalFullDetailsRecord | null = useMemo(() => {
    if (!selectedApproval) return null;

    // Cast to any to access dynamic proposal_details fields
    const details = (selectedApproval.proposal_details || {}) as Record<string, any>;

    return {
      // Core identifiers
      id: selectedApproval.proposal_id || selectedApproval.id,
      proposal_no: details.proposal_no,
      name: selectedApproval.proposal_name || details.name,
      description: selectedApproval.description || details.description,
      justification: details.justification,
      payback_roi: details.payback_roi,
      notes_for_approval: details.notes_for_approval,

      // Status & Priority
      status: selectedApproval.status,
      status_display: selectedApproval.status_display,
      status_semantic: (selectedApproval as any).status_semantic || selectedApproval.statusSemantic,
      priority: selectedApproval.priority,
      priority_display: selectedApproval.priority_display,
      priority_semantic: (selectedApproval as any).priority_semantic,

      // Category
      category: details.category,
      category_label: details.category === 'budgeted' ? 'Budgeted' : 'Unbudgeted',
      is_budgeted: details.category === 'budgeted',

      // Organization
      department_id: details.department_id,
      department_name: selectedApproval.department || details.department_name,
      aop_project_id: details.aop_project_id,
      aop_project_name: details.aop_project_name,
      fiscal_year: details.fiscal_year,
      fiscal_year_display: details.fiscal_year_display,

      // Financial Data
      amount: details.amount || (selectedApproval as any).amount,
      amount_display: (selectedApproval as any).amount_display || details.amount_display,
      amount_display_full: details.amount_display_full,
      total_cost_display: details.total_cost_display,
      currency: details.currency,

      // Budget Allocation
      total_budget: details.total_budget,
      total_budget_display: details.total_budget_display,
      budget_available: details.budget_available,
      budget_available_display: details.budget_available_display,
      budget_allocated: details.budget_allocated,
      budget_allocated_display: details.budget_allocated_display,
      budget_reserved: details.budget_reserved,
      budget_reserved_display: details.budget_reserved_display,

      // Cross-Utilization
      cross_util_type: details.cross_util_type,
      cross_util_initiator_selections: details.cross_util_initiator_selections,

      // Project Management
      pm_name: details.pm_name,
      proposed_start_date: details.proposed_start_date,
      proposed_start_date_display: details.proposed_start_date_display,
      proposed_end_date: details.proposed_end_date,
      proposed_end_date_display: details.proposed_end_date_display,

      // People
      submitted_by: details.submitted_by,
      submitted_by_name: details.submitted_by_name,
      requester_name: selectedApproval.requester_name || details.requester_name,
      approver_name: details.approver_name,

      // Dates
      created_at: details.created_at,
      created_at_display: details.created_at_display,
      updated_at: details.updated_at,
      updated_at_display: details.updated_at_display,
      submitted_at: details.submitted_at || selectedApproval.submitted_at,
      submitted_at_display: details.submitted_at_display || selectedApproval.submitted_at_display,
      approved_at: details.approved_at,
      approved_at_display: details.approved_at_display,

      // Workflow
      workflow_run_id: details.workflow_run_id || selectedApproval.workflow_run_id,
      current_step_name: selectedApproval.current_step_name || details.current_step_name,

      // Metrics
      tat_display: details.tat_display,

      // Flags
      has_attachments: details.has_attachments || (details.attachment_count && details.attachment_count > 0),
      attachment_count: details.attachment_count || selectedApproval.attachment_count,

      // Attachments
      attachments: details.attachments,

      // Approval/Rejection
      approval_notes: details.approval_notes,
      rejection_reason: details.rejection_reason,
    };
  }, [selectedApproval]);

  if (!selectedApproval || !proposalData) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select an approval from the list to view proposal details</p>
      </div>
    );
  }

  return (
    <ProposalFullDetails
      data={proposalData}
      playbookSlug={playbookSlug}
      className="h-full border-0 rounded-none"
    />
  );
}