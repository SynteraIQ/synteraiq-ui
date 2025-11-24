'use client';

import { cn, Button, linearTokens } from '@synteraiq/design-system';
import { env } from '@/src/features/platform/common/config/env';
import {
  AlertCircle,
  ArrowLeft,
  Download,
  FileText,
  File
} from 'lucide-react';
import { useParams } from 'next/navigation';
import { useFetchSingleCapexProposal } from '@/src/features/playbooks/capex/proposals/api/useFetchSingleCapexProposal';
import { ProposalBadge } from '@/src/features/playbooks/capex/proposals/ui/ProposalBadge';
import { AttachmentsList } from '@/src/features/playbooks/capex/proposals/ui/AttachmentsList';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { useIqPanel } from '@synteraiq/design-system';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { useFilteredQuickActions } from '@/src/features/platform/common/hooks/use-filtered-quick-actions';

export function ViewProposalView() {
  const params = useParams();
  const playbookSlug = params?.playbookSlug as string || 'capex';
  const { viewProps, updateActiveView } = useIqPanel();
  const quickActions = useFilteredQuickActions('proposal');

  // Get proposalId from viewProps
  const proposalId = viewProps?.proposalId;

  // Fetch single proposal
  const { data: proposal, isLoading, error } = useFetchSingleCapexProposal({
    id: proposalId || '',
    enabled: !!proposalId,
  });

  const handleBack = () => {
    updateActiveView('list-proposals');
  };

  const handleDownloadAttachments = () => {
    if (!proposal?.id) return;

    const token = authStorage.getAccessToken();
    if (!token) {
      console.error('No auth token found');
      return;
    }

    const encodedToken = encodeURIComponent(token);
    const downloadUrl = `${env.API_URL}/playbooks/${playbookSlug}/proposals/${proposal.id}/attachments/download?token=${encodedToken}`;
    window.open(downloadUrl, '_blank');
  };

  useEffect(() => {
    if (!proposalId) {
      console.warn('ViewProposalView: No proposalId found, redirecting to list');
      toast.error('Proposal not found');
      handleBack();
    }
  }, [proposalId]);

  if (isLoading) {
    return (
      <PlaybookIQPanelView quickActions={quickActions}>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-sm text-muted-foreground">Loading proposal...</p>
          </div>
        </div>
      </PlaybookIQPanelView>
    );
  }

  if (error || !proposal) {
    return (
      <PlaybookIQPanelView quickActions={quickActions}>
        <div className="p-6">
          <Button variant="ghost" size="sm" onClick={handleBack} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Proposals
          </Button>
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Proposal not found</p>
            </div>
          </div>
        </div>
      </PlaybookIQPanelView>
    );
  }

  return (
    <PlaybookIQPanelView quickActions={quickActions}>
      <div className="flex flex-col h-full">
        {/* Header with Back Button */}
        <div className="px-6 py-4 border-b bg-background sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-lg font-semibold text-foreground">{proposal.name}</h1>
                <p className="text-sm text-muted-foreground">{proposal.proposal_no}</p>
              </div>
            </div>
            <ProposalBadge proposal={proposal} />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-6 py-6 space-y-8 max-w-4xl">

            {/* Attachments */}
            {(proposal.attachments && proposal.attachments.length > 0) ? (
              <div className="space-y-4">
                <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">ATTACHMENTS</h2>
                <AttachmentsList
                  attachments={proposal.attachments}
                  proposalId={proposal.id}
                  proposalName={proposal.name}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDownloadAttachments}
                  className="w-auto"
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  Download All as ZIP
                </Button>
              </div>
            ) : proposal.attachment_count > 0 ? (
              <div className="space-y-4">
                <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">ATTACHMENTS</h2>
                <div className="bg-muted/30 rounded-lg border border-border p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-background rounded-lg border border-border/50">
                      <File className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium mb-1">Proposal Documents</p>
                      <p className="text-xs text-muted-foreground">
                        {proposal.attachment_count} {proposal.attachment_count === 1 ? 'file' : 'files'} available
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleDownloadAttachments}
                      className="text-xs hover:bg-background"
                    >
                      <Download className="h-3.5 w-3.5 mr-1.5" />
                      Download ZIP
                    </Button>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Overview */}
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">OVERVIEW</h2>

              <div className="space-y-5">
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Proposal Name</p>
                  <p className="text-sm font-semibold">{proposal.name}</p>
                </div>

                {proposal.description && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1.5">Description</p>
                    <p className="text-sm text-foreground/80 leading-relaxed">{proposal.description}</p>
                  </div>
                )}

                {proposal.justification && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1.5">Business Justification</p>
                    <p className="text-sm text-foreground/80 leading-relaxed">{proposal.justification}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-5">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Proposal Number</p>
                    <p className="text-sm font-medium">{proposal.proposal_no || 'Auto-generated'}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Category</p>
                    <p className="text-sm font-medium capitalize">{proposal.category || '-'}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Department</p>
                    <p className="text-sm font-medium">{proposal.department_name || proposal.department || '-'}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Priority</p>
                    <p className="text-sm font-medium capitalize">{proposal.priority_display || proposal.priority || 'Medium'}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Submitted By</p>
                    <p className="text-sm font-medium">{proposal.submitted_by_name || proposal.submitter_name || '-'}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Workspace</p>
                    <p className="text-sm font-medium">{proposal.workspace_name || '-'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Budget */}
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">BUDGET</h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Total Cost</p>
                  <p className="text-sm font-semibold text-primary">
                    {proposal.amount_display || proposal.amountDisplay || '₹0'}
                  </p>
                </div>

                {proposal.budget_available_display && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Available</p>
                    <p className="text-sm font-semibold">{proposal.budget_available_display}</p>
                  </div>
                )}

                {proposal.budget_allocated_display && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Allocated</p>
                    <p className="text-sm font-semibold">{proposal.budget_allocated_display}</p>
                  </div>
                )}

                {proposal.budget_reserved_display && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Reserved</p>
                    <p className="text-sm font-semibold">{proposal.budget_reserved_display}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Details */}
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">ADDITIONAL DETAILS</h2>

              <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                {proposal.fiscal_year && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Fiscal Year</p>
                    <p className="text-sm font-medium">
                      {proposal.fiscal_year_display || `FY ${proposal.fiscal_year}`}
                    </p>
                  </div>
                )}

                {proposal.aop_project_name && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">AOP Project</p>
                    <p className="text-sm font-medium">{proposal.aop_project_name}</p>
                  </div>
                )}

                {proposal.payback_roi && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">ROI & Payback</p>
                    <p className="text-sm font-medium text-green-600 dark:text-green-400">
                      {proposal.payback_roi}
                    </p>
                  </div>
                )}
              </div>

              {proposal.notes_for_approval && (
                <div className={linearTokens.sidebar.infoCard.container}>
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-foreground mb-1">Notes for Approval</p>
                      <p className="text-sm text-muted-foreground">{proposal.notes_for_approval}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">TIMELINE</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Created On</p>
                    <p className="text-sm font-medium">{proposal.created_at_display || '-'}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Updated On</p>
                    <p className="text-sm font-medium">{proposal.updated_at_display || '-'}</p>
                  </div>

                  {proposal.submitted_at && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Submitted On</p>
                      <p className="text-sm font-medium">{proposal.submitted_at_display || '-'}</p>
                    </div>
                  )}

                  {proposal.approved_at && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Approved On</p>
                      <p className="text-sm font-medium text-green-600 dark:text-green-400">
                        {proposal.approved_at_display || '-'}
                      </p>
                    </div>
                  )}
                </div>

                {proposal.approver_name && (
                  <div className="pt-4 border-t">
                    <p className="text-xs text-muted-foreground mb-1">Approved By</p>
                    <p className="text-sm font-medium">{proposal.approver_name}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Approval/Rejection Notes */}
            {proposal.approval_notes && (
              <div className="space-y-4">
                <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">APPROVAL NOTES</h2>
                <div className={linearTokens.sidebar.infoCard.container}>
                  <p className="text-sm text-foreground">{proposal.approval_notes}</p>
                </div>
              </div>
            )}

            {proposal.rejection_reason && (
              <div className="space-y-4">
                <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">REJECTION REASON</h2>
                <div className={linearTokens.sidebar.infoCard.container}>
                  <p className="text-sm text-foreground">{proposal.rejection_reason}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PlaybookIQPanelView>
  );
}
