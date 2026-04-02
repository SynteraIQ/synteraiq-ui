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

  // Map approval data to ProposalFullDetailsRecord format.
  // proposal_details now contains all backend proposal fields (spread in convertApprovalListItem),
  // so we spread them as the base and only override with approval-level values.
  const proposalData: ProposalFullDetailsRecord | null = useMemo(() => {
    if (!selectedApproval) return null;

    const details = (selectedApproval.proposal_details || {}) as Record<string, any>;

    return {
      // Spread all proposal fields from backend (same data the Proposals tab uses)
      ...details,

      // Core identifier: use proposal_id (not the approval/step id)
      id: details.proposal_id || selectedApproval.id,

      // Status & Priority: use approval-level values (reflect workflow state)
      status: selectedApproval.status,
      status_display: selectedApproval.status_display,
      status_semantic: (selectedApproval as any).status_semantic || selectedApproval.statusSemantic,
      priority: selectedApproval.priority,
      priority_display: selectedApproval.priority_display,
      priority_semantic: (selectedApproval as any).priority_semantic,

      // Category labels
      category_label: details.category === 'budgeted' ? 'Budgeted' : 'Unbudgeted',
      is_budgeted: details.category === 'budgeted',

      // People: prefer approval-level requester_name
      requester_name: selectedApproval.requester_name || details.requester_name,

      // Dates: prefer approval-level submitted_at
      submitted_at: details.submitted_at || selectedApproval.submitted_at,

      // Workflow: prefer approval-level workflow_run_id
      workflow_run_id: details.workflow_run_id || selectedApproval.workflow_run_id,

      // Flags
      has_attachments: details.has_attachments || (details.attachment_count && details.attachment_count > 0),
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