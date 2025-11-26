'use client';

import { WorkflowVerticalStepsPanel } from '@/src/features/platform/workflow/ui/WorkflowVerticalStepsPanel';
import { Badge } from '@synteraiq/design-system';
import { FileText } from 'lucide-react';
import { useApprovalIQ } from '@/src/features/playbooks/capex/providers/ApprovalIQContext';
import { ProposalBadge } from '@/src/features/playbooks/capex/proposals/ui/ProposalBadge';
import { AttachmentIconDropdown } from '@/src/features/playbooks/capex/proposals/ui/AttachmentIconDropdown/AttachmentIconDropdown';
import { downloadProposalAttachments } from '@/src/features/playbooks/capex/proposals/utils/proposal-download-utils';
import { extractWorkflowProgress, extractStringField } from '@/src/features/platform/workflow/utils/workflow-progress-utils';
import { useRouter, useParams } from 'next/navigation';
import type { Approval, ApprovalAction } from '@/src/features/playbooks/capex/approvals/model/types';


export function ApprovalWorkflowSidebar() {
  const { selectedApproval, isLoading, handleApprovalAction } = useApprovalIQ();
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string || 'capex';


  if (!selectedApproval) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select an approval from the list to view details</p>
      </div>
    );
  }



  const truncatedName = (selectedApproval.proposal_name || selectedApproval.project_name || '')
    ?.slice(0, 15);

  const displayName =
    (selectedApproval.proposal_name || selectedApproval.project_name || '').length > 15
      ? `${truncatedName}...`
      : (selectedApproval.proposal_name || selectedApproval.project_name || '');

  const description = extractStringField(selectedApproval.description);
  const attachmentCount =
    selectedApproval.attachment_count || (selectedApproval.attachments?.length || 0);
  const proposalId = selectedApproval.proposal_id || selectedApproval.id;

  const handleDownloadAll = () => {
    if (!proposalId) return;
    downloadProposalAttachments(proposalId, playbookSlug);
  };

  const handleViewAll = () => {
    if (!proposalId || !slug) return;
    router.push(`/${slug}/playbooks/${playbookSlug}/proposals?view=details&proposalId=${proposalId}`);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b">
        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold text-foreground cursor-default" title={selectedApproval.proposal_name || selectedApproval.project_name || ''}>
                {displayName}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {attachmentCount > 0 && (
                <AttachmentIconDropdown
                  attachmentCount={attachmentCount}
                  proposalId={proposalId || ''}
                  playbookSlug={playbookSlug}
                  onViewAll={handleViewAll}
                  onDownloadAll={handleDownloadAll}
                />
              )}
              <ProposalBadge proposal={selectedApproval as any} />
            </div>
          </div>

          {description && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground/70">Description:</span>
              <span className="text-muted-foreground cursor-default" title={description}>
                {description.length > 15 ? `${description.slice(0, 15)}...` : description}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Workflow Steps */}
      <div className="flex-1 overflow-y-auto p-4">
        <WorkflowVerticalStepsPanel
          workflowInstanceId={selectedApproval.workflow_run_id}
          selectedApproval={selectedApproval as any}
          onApprovalAction={(approval: any, action: string) => {
            handleApprovalAction(approval as Approval, action as ApprovalAction);
          }}
          isApprovalsLoading={isLoading}
        />
      </div>
    </div>
  );
}