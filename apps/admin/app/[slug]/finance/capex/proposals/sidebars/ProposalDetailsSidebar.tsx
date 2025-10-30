'use client';

import { cn, formatDate, Button, linearTokens } from '@synteraiq/design-system';
import { env } from '@/config/env';
import {
  AlertCircle,
  CheckCircle,
  Download,
  FileText,
  Paperclip,
  File
} from 'lucide-react';
import { useProposalIQ } from '@/src/providers/ProposalIQContext';
import { ProposalBadge } from '@/src/features/proposals/ui/ProposalBadge';
import { AttachmentsList } from '@/src/features/proposals/ui/AttachmentsList/AttachmentsList';
import { authStorage } from '@/src/features/auth/utils/auth-storage';

export function ProposalDetailsSidebar() {
  const { selectedProposal } = useProposalIQ();

  const handleDownloadAttachments = () => {
    if (!selectedProposal?.id) return;
    
    const token = authStorage.getAccessToken();
    if (!token) {
      console.error('No auth token found');
      return;
    }
    
    // Append auth token as query parameter and open download URL
    const downloadUrl = `${env.API_URL}/finance/capex/proposals/${selectedProposal.id}/attachments/download?token=${token}`;
    window.open(downloadUrl);
  };

  if (!selectedProposal) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select a proposal from the list to view details</p>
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
          <h1 className="text-base font-semibold text-foreground">Proposal Details</h1>
          <ProposalBadge proposal={selectedProposal} />
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-6 py-6 space-y-8">

          {/* Attachments - With individual view/download */}
          {(selectedProposal.attachments && selectedProposal.attachments.length > 0) ? (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">ATTACHMENTS</h2>
              <AttachmentsList
                attachments={selectedProposal.attachments}
                proposalId={selectedProposal.id}
                proposalName={selectedProposal.name}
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
          ) : selectedProposal.attachment_count > 0 ? (
            // Fallback if attachments array not available but count > 0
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
                      {selectedProposal.attachment_count} {selectedProposal.attachment_count === 1 ? 'file' : 'files'} available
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

          {/* Basic Information */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">OVERVIEW</h2>

            <div className="space-y-5">
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">Proposal Name</p>
                <p className="text-sm font-semibold">
                  {selectedProposal.name}
                </p>
              </div>

              {selectedProposal.description && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Description</p>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {selectedProposal.description}
                  </p>
                </div>
              )}

              {selectedProposal.justification && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Business Justification</p>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {selectedProposal.justification}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Proposal Number</p>
                  <p className="text-sm font-medium">
                    {selectedProposal.proposal_no || 'Auto-generated'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="text-sm font-medium capitalize">
                    {selectedProposal.category || '-'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Department</p>
                  <p className="text-sm font-medium">
                    {selectedProposal.department_name || selectedProposal.department || '-'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Priority</p>
                  <p className="text-sm font-medium capitalize">
                    {selectedProposal.priority_display || selectedProposal.priority || 'Medium'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Submitted By</p>
                  <p className="text-sm font-medium">
                    {selectedProposal.submitted_by_name || selectedProposal.submitter_name || '-'}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Workspace</p>
                  <p className="text-sm font-medium">
                    {selectedProposal.workspace_name || '-'}
                  </p>
                </div>

                {selectedProposal.pm_name && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Project Manager</p>
                    <p className="text-sm font-medium">
                      {selectedProposal.pm_name}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Financial Information */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">FINANCIAL</h2>

            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Total Cost</p>
                <p className="text-sm font-semibold text-primary">
                  {selectedProposal.amount_display || selectedProposal.amountDisplay || `₹${formatCurrencyDisplay(selectedProposal.total_cost || selectedProposal.amount)}L`}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Budget Base</p>
                <p className="text-sm font-semibold">
                  {selectedProposal.is_budgeted ?
                    `₹${formatCurrencyDisplay(selectedProposal.budget_base)}L` :
                    'Unbudgeted'
                  }
                </p>
              </div>

              {selectedProposal.total_budget != null && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Total Project Budget</p>
                  <p className="text-sm font-semibold">
                    ₹{formatCurrencyDisplay(selectedProposal.total_budget)}L
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Additional Details */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">ADDITIONAL DETAILS</h2>

            <div className="space-y-5">
              {selectedProposal.fiscal_year && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Fiscal Year</p>
                  <p className="text-sm font-medium">
                    {selectedProposal.fiscal_year_display || `FY ${selectedProposal.fiscal_year}`}
                  </p>
                </div>
              )}

              {selectedProposal.aop_project_name && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">AOP Project</p>
                  <p className="text-sm font-medium">
                    {selectedProposal.aop_project_name}
                  </p>
                </div>
              )}

              {selectedProposal.payback_roi && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">ROI & Payback</p>
                  <p className="text-sm font-medium text-green-600 dark:text-green-400">
                    {selectedProposal.payback_roi}
                  </p>
                </div>
              )}

              {selectedProposal.notes_for_approval && (
                <div className={linearTokens.sidebar.infoCard.container}>
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-foreground mb-1">Notes for Approval</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedProposal.notes_for_approval}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Workflow & Timeline */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">TIMELINE</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Created On</p>
                  <p className="text-sm font-medium">
                    {formatDateDisplay(selectedProposal.created_at)}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Updated On</p>
                  <p className="text-sm font-medium">
                    {formatDateDisplay(selectedProposal.updated_at)}
                  </p>
                </div>

                {selectedProposal.submitted_at && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Submitted On</p>
                    <p className="text-sm font-medium">
                      {formatDateDisplay(selectedProposal.submitted_at)}
                    </p>
                  </div>
                )}

                {selectedProposal.approved_at && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Approved On</p>
                    <p className="text-sm font-medium text-green-600 dark:text-green-400">
                      {formatDateDisplay(selectedProposal.approved_at)}
                    </p>
                  </div>
                )}

                {selectedProposal.proposed_start_date && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Proposed Start</p>
                    <p className="text-sm font-medium">
                      {formatDateDisplay(selectedProposal.proposed_start_date)}
                    </p>
                  </div>
                )}

                {selectedProposal.proposed_end_date && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Proposed End</p>
                    <p className="text-sm font-medium">
                      {formatDateDisplay(selectedProposal.proposed_end_date)}
                    </p>
                  </div>
                )}
              </div>

              {/* Approver Info */}
              {selectedProposal.approver_name && (
                <div className="pt-4 border-t">
                  <p className="text-xs text-muted-foreground mb-1">Approved By</p>
                  <p className="text-sm font-medium">
                    {selectedProposal.approver_name}
                  </p>
                </div>
              )}
            </div>
          </div>


          {/* Approval/Rejection Notes */}
          {selectedProposal.approval_notes && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">APPROVAL NOTES</h2>
              <div className={linearTokens.sidebar.infoCard.container}>
                <p className="text-sm text-foreground">
                  {selectedProposal.approval_notes}
                </p>
              </div>
            </div>
          )}

          {selectedProposal.rejection_reason && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">REJECTION REASON</h2>
              <div className={linearTokens.sidebar.infoCard.container}>
                <p className="text-sm text-foreground">
                  {selectedProposal.rejection_reason}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}