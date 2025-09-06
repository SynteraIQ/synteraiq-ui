'use client';

import { cn, formatDate, Button } from '@synteraiq/design-system';
import { env } from '@/config/env';
import {
  AlertCircle,
  CheckCircle,
  Download,
  FileText,
  Paperclip
} from 'lucide-react';
import { useProposalIQ } from '@/src/providers/ProposalIQContext';
import { ProposalBadge } from '@/src/features/proposals/ui/ProposalBadge';

export function ProposalDetailsSidebar() {
  const { selectedProposal } = useProposalIQ();

  const handleDownloadAttachments = async () => {
    if (!selectedProposal?.id) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${env.API_URL}/finance/capex/proposals/${selectedProposal.id}/attachments/download`, {
        method: 'GET',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to download attachments');
      }

      // Handle the download based on response type
      const contentType = response.headers.get('content-type');
      const contentDisposition = response.headers.get('content-disposition');
      
      // Extract filename from content-disposition if available
      let filename = `proposal_${selectedProposal.proposal_no}_attachments.zip`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading attachments:', error);
      // You might want to show a toast or error message here
    }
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

          {/* Attachments - Moved to top for prominence */}
          {selectedProposal.attachment_count > 0 && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">ATTACHMENTS</h2>
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border">
                <div>
                  <span className="text-sm font-medium">Documents Available</span>
                  <p className="text-xs text-muted-foreground mt-1">
                    {selectedProposal.attachment_count} {selectedProposal.attachment_count === 1 ? 'file' : 'files'} attached to this proposal
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="default"
                  onClick={handleDownloadAttachments}
                  className="text-xs"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Download All
                </Button>
              </div>
            </div>
          )}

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
                <div className="p-3 bg-amber-50/50 dark:bg-amber-950/10 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-amber-600 dark:text-amber-400 mb-1">Notes for Approval</p>
                      <p className="text-sm text-foreground">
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
              <div className="grid grid-cols-2 gap-x-8">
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
              <div className="p-3 bg-green-50/50 dark:bg-green-950/10 rounded-lg">
                <p className="text-sm text-green-700 dark:text-green-400">
                  {selectedProposal.approval_notes}
                </p>
              </div>
            </div>
          )}

          {selectedProposal.rejection_reason && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">REJECTION REASON</h2>
              <div className="p-3 bg-red-50/50 dark:bg-red-950/10 rounded-lg">
                <p className="text-sm text-red-700 dark:text-red-400">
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