'use client';

import { StatusBadge, ApprovalWorkflow, type ApprovalStep } from '@synteraiq/design-system';
import { formatCurrency } from '@synteraiq/utils';
import { Proposal } from '../types';

interface ProposalDetailProps {
  proposal: Proposal | null;
}

export function ProposalDetail({ proposal }: ProposalDetailProps) {
  // Convert proposal approval steps to ApprovalStep format
  const getApprovalSteps = (proposal: Proposal): ApprovalStep[] => {
    if (!proposal.approval_steps) return [];
    return proposal.approval_steps.map(step => ({
      id: step.id,
      name: step.name,
      status: step.status as 'pending' | 'completed' | 'failed' | 'in_progress',
      approver: step.approver,
      completed_at: step.completed_at
    }));
  };

  if (!proposal) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
        <p className="text-gray-500">Select a proposal to view details</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-6">
      <div className="space-y-6">
        {/* Proposal Header */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{proposal.proposal_id}</h3>
            <StatusBadge status={proposal.approval_status} />
          </div>
          <h4 className="font-semibold text-gray-900 mb-2">{proposal.project_name}</h4>
          <p className="text-sm text-gray-600 mb-4">{proposal.department}</p>
        </div>

        {/* Budget Info */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-sm font-medium text-gray-600">BUDGETED</span>
            <span className="text-sm font-semibold text-gray-900">{formatCurrency(proposal.amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm font-medium text-gray-600">REQUESTED</span>
            {/* TODO: WE NEED TO CHECK THESE TWO */}
            <span className="text-sm font-semibold text-gray-900">{formatCurrency(0)}</span>
          </div>
        </div>

        {/* Approval Workflow */}
        <ApprovalWorkflow 
          steps={getApprovalSteps(proposal)}
          title="Approval Workflow"
            showConnectors={true}
        />
      </div>
    </div>
  );
}