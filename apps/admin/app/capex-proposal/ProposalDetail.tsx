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
    const steps: ApprovalStep[] = [];
    
    // Draft proposals have no workflow
    if (proposal.status === 'draft') {
      return [];
    }

    // Step 1: Submission (always present for submitted proposals)
    steps.push({
      id: 'submit',
      name: 'Proposal Submission',
      status: 'completed',
      approver: 'Submitter',
      completed_at: proposal.submitted_at,
      notes: 'Proposal submitted for review'
    });

    // Step 2: Management Review
    const budgetAmount = parseFloat(proposal.budget_base);
    steps.push({
      id: 'management',
      name: 'Management Review',
      status: proposal.status === 'pending_approval' ? 'in_progress' :
             proposal.status === 'approved' && budgetAmount <= 50000 ? 'completed' :
             proposal.status === 'rejected' ? 'failed' : 'pending',
      approver: 'Department Manager',
      completed_at: budgetAmount <= 50000 ? proposal.approved_at : undefined,
      notes: proposal.status === 'rejected' ? 'Rejected by management' : undefined
    });

    // Step 3: Executive Approval (for amounts > $50k)
    if (budgetAmount > 50000) {
      steps.push({
        id: 'executive',
        name: 'Executive Approval',
        status: proposal.status === 'approved' ? 'completed' :
               proposal.status === 'rejected' ? 'failed' : 'pending',
        approver: 'Executive',
        completed_at: proposal.approved_at,
        notes: proposal.status === 'approved' ? 'Final approval granted' :
               proposal.status === 'rejected' ? 'Rejected by executive' : undefined
      });
    }

    return steps;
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
        {getApprovalSteps(proposal).length > 0 && (
          <div>
            <ApprovalWorkflow 
              steps={getApprovalSteps(proposal)}
              title="Approval Workflow"
              showConnectors={true}
            />
            
            {/* Workflow Metadata */}
            {proposal.workflow_instance_id && (
              <div className="mt-2 text-xs text-gray-500">
                Workflow ID: {proposal.workflow_instance_id.slice(-8)}
              </div>
            )}
          </div>
        )}
        
        {/* Workflow Status for Draft */}
        {proposal.status === 'draft' && (
          <div className="bg-gray-50 rounded-lg p-4 border">
            <h4 className="font-medium text-gray-700 mb-2">Workflow Status</h4>
            <p className="text-sm text-gray-600">Submit this proposal to start the approval workflow.</p>
          </div>
        )}
      </div>
    </div>
  );
}