'use client';

import { cn, formatDate, Button } from '@synteraiq/design-system';
import { env } from '@/config/env';
import {
  AlertCircle,
  CheckCircle,
  Download,
  FileText,
  Paperclip,
  File
} from 'lucide-react';
import { useApprovalIQ } from '@/src/capex/providers/ApprovalIQContext';
import { ProposalBadge } from '@/src/features/capex/proposals/ui/ProposalBadge';
import { AttachmentsList } from '@/src/features/capex/proposals/ui/AttachmentsList';
import { extractWorkflowProgress, extractStringField } from '@/src/shared/utils/workflow-progress-utils';
import { authStorage } from '@/src/features/shared/auth/utils/auth-storage';

interface ApprovalComment {
  author?: string;
  date?: string;
  text?: string;
}

interface Attachment {
  id?: string;
  file_name: string;
  file_extension: string;
  file_size?: number;
  attachment_type: string;
  description?: string | null;
  download_url?: string | null;
  preview_url?: string | null;
  uploaded_at?: string;
}

export function ApprovalDetailsSidebar() {
  const { selectedApproval } = useApprovalIQ();

  const handleDownloadAttachments = () => {
    // Use proposal_id to download proposal's attachments
    const proposalId = selectedApproval?.proposal_id;
    if (!proposalId) return;

    const token = authStorage.getAccessToken();
    if (!token) {
      console.error('No auth token found');
      return;
    }

    // Append auth token as query parameter and open download URL
    const downloadUrl = `${env.API_URL}/finance/capex/proposals/${proposalId}/attachments/download?token=${token}`;
    window.open(downloadUrl);
  };

  if (!selectedApproval) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select an approval from the list to view details</p>
      </div>
    );
  }

  const formatDateDisplay = (dateString?: string | null) => {
    if (!dateString) return '-';
    const formatted = formatDate(dateString, { style: 'medium' });
    return formatted || '-';
  };

  const formatCurrencyDisplay = (amount?: string | number | null) => {
    if (!amount) return '0';
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '0';
    return numAmount.toFixed(1);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-foreground">Approval Request</h1>
          <ProposalBadge proposal={selectedApproval as never} />
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-1 px-lg-6 py-6 space-y-8">

          {/* Attachments - With individual view/download */}
          {(() => {
            const attachments = selectedApproval.proposal_details?.attachments || (selectedApproval as { attachments?: Attachment[] }).attachments;
            const attachmentCount = selectedApproval.attachment_count || selectedApproval.proposal_details?.attachment_count;

            if (attachments && attachments.length > 0) {
              return (
                <div className="space-y-4">
                  <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">ATTACHMENTS</h2>
                  <AttachmentsList
                    attachments={attachments}
                    proposalId={selectedApproval.proposal_id}
                    proposalName={selectedApproval.proposal_details?.name || selectedApproval.proposal_name}
                  />
                  {/* Download All button */}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleDownloadAttachments}
                    className="w-full"
                  >
                    <Download className="h-3.5 w-3.5 mr-1.5" />
                    Download All as ZIP
                  </Button>
                </div>
              );
            } else if (attachmentCount && attachmentCount > 0) {
              // Fallback if attachments array not available but count > 0
              return (
                <div className="space-y-4 w-full">
                  <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">ATTACHMENTS</h2>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 bg-muted/30 rounded-lg border border-border p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-background rounded-lg border border-border/50">
                        <File className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-1">Proposal Documents</p>
                        <p className="text-xs text-muted-foreground">
                          {attachmentCount} {attachmentCount === 1 ? 'file' : 'files'} available
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleDownloadAttachments}
                      className="text-xs hover:bg-background xl:justify-self-end"
                    >
                      <Download className="h-3.5 w-3.5 mr-1.5" />
                      Download ZIP
                    </Button>
                  </div>
                </div>
              );
            }
            return null;
          })()}

          {/* Basic Information */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">OVERVIEW</h2>

            <div className="space-y-5">
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">Proposal</p>
                <p className="text-sm font-semibold">
                  {selectedApproval.proposal_name || selectedApproval.project_name}
                </p>
              </div>

              {selectedApproval.description && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Description</p>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {selectedApproval.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Requester</p>
                  <p className="text-sm font-medium">
                    {selectedApproval.requester_name || '-'}
                  </p>
                  {selectedApproval.requester_email && (
                    <a
                      href={`mailto:${selectedApproval.requester_email}`}
                      className="text-xs text-primary hover:underline"
                    >
                      {selectedApproval.requester_email}
                    </a>
                  )}
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Department</p>
                  <p className="text-sm font-medium">
                    {selectedApproval.department || '-'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Priority</p>
                  <p className="text-sm font-medium capitalize">
                    {selectedApproval.priority_display || selectedApproval.priority || 'Medium'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Stage</p>
                  <p className="text-sm font-medium">
                    {extractStringField(selectedApproval.current_step_name) || extractStringField(selectedApproval.current_stage) || '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Financial Information */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">FINANCIAL</h2>

            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Requested Amount</p>
                <p className="text-sm font-semibold">
                  {(selectedApproval as { amount_display?: string }).amount_display || `₹${formatCurrencyDisplay(selectedApproval.amount)}L`}
                </p>
              </div>

              {selectedApproval.proposal_details && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Available Budget</p>
                  <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                    {selectedApproval.proposal_details.category === 'budgeted' && selectedApproval.proposal_details.budget_available ?
                      `₹${formatCurrencyDisplay(selectedApproval.proposal_details.budget_available)}L` :
                      selectedApproval.proposal_details.category === 'budgeted' ? '—' : 'Unbudgeted'
                    }
                  </p>
                </div>
              )}
            </div>

          </div>

          {/* Proposal Details */}
          {selectedApproval.proposal_details && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">PROPOSAL DETAILS</h2>

              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-x-8">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Proposal Number</p>
                    <p className="text-sm font-medium">
                      {selectedApproval.proposal_details.proposal_no || 'Auto-generated'}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Category</p>
                    <p className="text-sm font-medium">
                      {selectedApproval.proposal_details.category === 'budgeted' ? 'Budgeted' : 'Unbudgeted'}
                    </p>
                  </div>
                </div>

                {selectedApproval.proposal_details.aop_project_name && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">AOP Project</p>
                    <p className="text-sm font-medium">
                      {selectedApproval.proposal_details.aop_project_name}
                    </p>
                  </div>
                )}

                {selectedApproval.proposal_details.justification && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1.5">Business Justification</p>
                    <p className="text-sm text-foreground/80 leading-relaxed">
                      {selectedApproval.proposal_details.justification}
                    </p>
                  </div>
                )}

                {selectedApproval.proposal_details.payback_roi && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1.5">ROI & Payback</p>
                    <p className="text-sm font-medium text-green-600 dark:text-green-400">
                      {selectedApproval.proposal_details.payback_roi}
                    </p>
                  </div>
                )}

                {selectedApproval.proposal_details.notes_for_approval && (
                  <div className="p-3 bg-amber-50/50 dark:bg-amber-950/10 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-amber-600 dark:text-amber-400 mb-1">Notes for Approval</p>
                        <p className="text-sm text-foreground">
                          {selectedApproval.proposal_details.notes_for_approval}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Workflow & Progress */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">WORKFLOW</h2>
            <div className="space-y-4">
              {/* Submission Info */}
              <div className="grid grid-cols-2 gap-x-8">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Submitted on</p>
                  <p className="text-sm font-medium">
                    {formatDateDisplay(selectedApproval.submitted_at || selectedApproval.created_at)}
                  </p>
                </div>
                {selectedApproval.due_date && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Due date</p>
                    <p className={cn(
                      "text-sm font-medium",
                      new Date(selectedApproval.due_date) < new Date() ? "text-destructive" : ""
                    )}>
                      {formatDateDisplay(selectedApproval.due_date)}
                    </p>
                  </div>
                )}
              </div>

              {/* Approval Progress */}
              {(() => {
                const { currentStepNumber, totalSteps, progressPercentage } = extractWorkflowProgress(selectedApproval);
                if (currentStepNumber !== undefined && totalSteps !== undefined && totalSteps > 0) {
                  const calculatedProgress = progressPercentage || Math.round((currentStepNumber / totalSteps) * 100);
                  return (
                    <div className="pt-4 border-t">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-muted-foreground">Progress</span>
                        <span>{calculatedProgress}%</span>
                      </div>
                      <div className="w-full bg-muted/50 rounded-full h-1.5 mb-2">
                        <div
                          className="bg-primary h-1.5 rounded-full transition-all"
                          style={{
                            width: `${calculatedProgress}%`
                          }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Step {currentStepNumber} of {totalSteps}
                      </p>
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          </div>


          {/* Comments */}
          {selectedApproval.comments && selectedApproval.comments.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">COMMENTS</h2>
              <div className="space-y-3">
                {(selectedApproval.comments as ApprovalComment[]).map((comment: ApprovalComment, index: number) => (
                  <div key={index} className="p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium">{comment.author || 'Anonymous'}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDateDisplay(comment.date)}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/80">
                      {comment.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}