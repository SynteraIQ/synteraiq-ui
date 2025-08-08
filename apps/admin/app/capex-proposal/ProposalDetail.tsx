'use client';

import { ApprovalWorkflow, StatusBadge, type ApprovalStep } from "@synteraiq/design-system";
import { GetProposalsItem } from '@/types/capex/get-capex';
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";

interface ProposalDetailProps {
  proposal: GetProposalsItem | null;
}

export function ProposalDetail({ proposal }: ProposalDetailProps) {
  // Convert proposal approval workflow to ApprovalStep format
  const getApprovalSteps = (proposal: GetProposalsItem): ApprovalStep[] => {
    return [];
    
    // return proposal.approval_workflow.steps.map(step => {
    //   // Get the primary approver (first one or the one with a decision)
    //   const primaryApprover = step.approvers.length > 0 ? step.approvers[0] : null;
    //   const completedDecision = step.decisions.find(d => d.decision === 'approved');
    //   const approverName = completedDecision?.approver_name || primaryApprover?.name || 'Unassigned';
      
    //   // Map approval workflow status to ApprovalStep status
    //   let status: 'pending' | 'completed' | 'failed' | 'in_progress' | 'expired';
    //   switch (step.status) {
    //     case 'completed':
    //       status = 'completed';
    //       break;
    //     case 'failed':
    //       status = 'failed';
    //       break;
    //     case 'expired':
    //       status = 'expired';
    //       break;
    //     case 'in_progress':
    //       status = 'in_progress';
    //       break;
    //     case 'pending':
    //     default:
    //       status = 'pending';
    //       break;
    //   }

    //   return {
    //     id: `step-${step.step_number}`,
    //     name: step.name,
    //     status,
    //     approver: approverName,
    //     completed_at: step.completed_at || completedDecision?.decided_at,
    //     notes: completedDecision?.comments
    //   };
    // });
  };

  if (!proposal) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
        <p className="text-gray-500">Select a proposal to view details</p>
      </div>
    );
  }

  return (
    <div className="proposal-details bg-white rounded-lg shadow-sm border p-6 sticky top-6">
      <div className="space-y-6">
        {/* Proposal Header */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{proposal.proposal_no}</h3>
            <StatusBadge status={proposal.status as Status} />
          </div>
          <h4 className="font-semibold text-gray-900 mb-2">{proposal.aop_project_name}</h4>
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