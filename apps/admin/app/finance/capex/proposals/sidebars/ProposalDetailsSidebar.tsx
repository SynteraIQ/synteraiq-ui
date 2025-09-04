'use client';

import { Badge, formatDate, formatCurrency } from '@synteraiq/design-system';
import { CheckCircle, XCircle, FileText, Clock } from 'lucide-react';
import { useProposalIQ } from '@/src/providers/ProposalIQContext';
import { ProposalBadge } from '@/src/features/proposals/ui/ProposalBadge';

export function ProposalDetailsSidebar() {
  const { selectedProposal } = useProposalIQ();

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
    return formatDate(dateString, { style: 'short' }) || '-';
  };

  const formatCurrencyDisplay = (amount?: string | number | null) => {
    if (!amount) return '₹0';
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '₹0';
    return formatCurrency(numAmount);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-sm font-semibold text-foreground">Proposal Details</h1>
          <ProposalBadge proposal={selectedProposal} />
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-4 space-y-6">

          {/* Section 1: Basic Information - All top-level fields */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">Basic Information</h2>
            
            {/* Proposal Name and Description */}
            <div className="space-y-2">
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Name</p>
                <p className="text-sm font-semibold">{selectedProposal.name}</p>
              </div>
              
              {selectedProposal.description && (
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Description</p>
                  <p className="text-xs text-foreground/80">{selectedProposal.description}</p>
                </div>
              )}
              
              {selectedProposal.justification && (
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Justification</p>
                  <p className="text-xs text-foreground/80">{selectedProposal.justification}</p>
                </div>
              )}
            </div>

            {/* Grid of fields */}
            <div className="grid grid-cols-2 gap-2">
              {/* Proposal Number */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Proposal No</p>
                <p className="text-xs font-medium">{selectedProposal.proposal_no}</p>
              </div>

              {/* Status */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Status</p>
                <p className="text-xs font-medium">{selectedProposal.statusLabel || selectedProposal.status}</p>
              </div>

              {/* Category */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Category</p>
                <p className="text-xs font-medium capitalize">{selectedProposal.category}</p>
              </div>

              {/* Priority */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Priority</p>
                <p className="text-xs font-medium capitalize">{selectedProposal.priority_display || selectedProposal.priority}</p>
              </div>

              {/* Department */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Department</p>
                <p className="text-xs font-medium">{selectedProposal.department_name || selectedProposal.department || '-'}</p>
              </div>

              {/* Workspace */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Workspace</p>
                <p className="text-xs font-medium">{selectedProposal.workspace_name || '-'}</p>
              </div>

              {/* Fiscal Year */}
              {selectedProposal.fiscal_year && (
                <div className="bg-muted/30 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Fiscal Year</p>
                  <p className="text-xs font-medium">{selectedProposal.fiscal_year}</p>
                </div>
              )}

              {/* Is Budgeted */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Budget Type</p>
                <p className="text-xs font-medium">{selectedProposal.is_budgeted ? 'Budgeted' : 'Unbudgeted'}</p>
              </div>

              {/* AOP Project */}
              {selectedProposal.aop_project_name && (
                <div className="bg-muted/30 rounded-lg p-2 col-span-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">AOP Project</p>
                  <p className="text-xs font-medium">{selectedProposal.aop_project_name}</p>
                </div>
              )}
            </div>

            {/* Financial Information */}
            <div className="grid grid-cols-2 gap-2">
              {/* Total Cost */}
              <div className="bg-primary/10 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Total Cost</p>
                <p className="text-sm font-bold text-primary">
                  {selectedProposal.amountDisplay || formatCurrencyDisplay(selectedProposal.total_cost || selectedProposal.amount)}
                </p>
              </div>

              {/* Budget Base */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Budget Available</p>
                <p className="text-sm font-semibold">{formatCurrencyDisplay(selectedProposal.budget_base)}</p>
              </div>

              {/* CAPEX */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">CAPEX</p>
                <p className="text-xs font-medium">{formatCurrencyDisplay(selectedProposal.capex || selectedProposal.total_capex)}</p>
              </div>

              {/* OPEX */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">OPEX</p>
                <p className="text-xs font-medium">{formatCurrencyDisplay(selectedProposal.opex || selectedProposal.total_opex)}</p>
              </div>

              {/* Budget Requested */}
              {selectedProposal.budget_requested && (
                <div className="bg-muted/30 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Requested</p>
                  <p className="text-xs font-medium">{formatCurrencyDisplay(selectedProposal.budget_requested)}</p>
                </div>
              )}

              {/* Currency */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Currency</p>
                <p className="text-xs font-medium">{selectedProposal.base_currency || selectedProposal.original_currency || 'INR'}</p>
              </div>
            </div>

            {/* Additional Fields */}
            <div className="grid grid-cols-2 gap-2">
              {/* Payback ROI */}
              {selectedProposal.payback_roi && (
                <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-2 col-span-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">ROI & Payback</p>
                  <p className="text-xs font-medium text-green-700 dark:text-green-400">{selectedProposal.payback_roi}</p>
                </div>
              )}

              {/* Notes for Approval */}
              {selectedProposal.notes_for_approval && (
                <div className="bg-amber-50 dark:bg-amber-950/20 rounded-lg p-2 col-span-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Notes for Approval</p>
                  <p className="text-xs text-foreground/80">{selectedProposal.notes_for_approval}</p>
                </div>
              )}
            </div>

            {/* People and Dates */}
            <div className="grid grid-cols-2 gap-2">
              {/* Submitter */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Submitted By</p>
                <p className="text-xs font-medium">{selectedProposal.submitter_name || selectedProposal.requester_name || '-'}</p>
              </div>

              {/* Submitted Date */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Submitted On</p>
                <p className="text-xs font-medium">{formatDateDisplay(selectedProposal.submitted_at)}</p>
              </div>

              {/* Approver */}
              {selectedProposal.approver_name && (
                <div className="bg-muted/30 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Approved By</p>
                  <p className="text-xs font-medium">{selectedProposal.approver_name}</p>
                </div>
              )}

              {/* Approved Date */}
              {selectedProposal.approved_at && (
                <div className="bg-muted/30 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Approved On</p>
                  <p className="text-xs font-medium">{formatDateDisplay(selectedProposal.approved_at)}</p>
                </div>
              )}

              {/* Created Date */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Created</p>
                <p className="text-xs font-medium">{formatDateDisplay(selectedProposal.created_at)}</p>
              </div>

              {/* Updated Date */}
              <div className="bg-muted/30 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Updated</p>
                <p className="text-xs font-medium">{formatDateDisplay(selectedProposal.updated_at)}</p>
              </div>
            </div>

            {/* Workflow Information */}
            <div className="grid grid-cols-2 gap-2">
              {/* Current Step */}
              {selectedProposal.current_step_name && (
                <div className="bg-muted/30 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Current Step</p>
                  <p className="text-xs font-medium">{selectedProposal.current_step_name}</p>
                </div>
              )}

              {/* Progress */}
              {selectedProposal.progress_percentage !== undefined && (
                <div className="bg-muted/30 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Progress</p>
                  <p className="text-xs font-medium">{selectedProposal.progress_percentage}%</p>
                </div>
              )}

              {/* Submission Count */}
              {selectedProposal.submission_count !== undefined && (
                <div className="bg-muted/30 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Submissions</p>
                  <p className="text-xs font-medium">{selectedProposal.submission_count}</p>
                </div>
              )}
            </div>

            {/* Status Flags */}
            <div className="grid grid-cols-2 gap-2">
              {/* Approval Status */}
              {selectedProposal.is_approved !== undefined && (
                <div className="bg-muted/30 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Approval</p>
                  <div className="flex items-center gap-1">
                    {selectedProposal.is_approved ? (
                      <>
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        <span className="text-xs font-medium text-green-700 dark:text-green-400">Approved</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-3 w-3 text-amber-600" />
                        <span className="text-xs font-medium">Pending</span>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Lock Status */}
              {selectedProposal.is_locked !== undefined && (
                <div className="bg-muted/30 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Lock Status</p>
                  <p className="text-xs font-medium">{selectedProposal.is_locked ? 'Locked' : 'Unlocked'}</p>
                </div>
              )}
            </div>

            {/* Rejection Reason */}
            {selectedProposal.rejection_reason && (
              <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Rejection Reason</p>
                <p className="text-xs text-red-700 dark:text-red-400">{selectedProposal.rejection_reason}</p>
              </div>
            )}

            {/* Approval Notes */}
            {selectedProposal.approval_notes && (
              <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Approval Notes</p>
                <p className="text-xs text-green-700 dark:text-green-400">{selectedProposal.approval_notes}</p>
              </div>
            )}
          </div>

          {/* Section 2: Documents & Instructions */}
          <div className="space-y-3 border-t pt-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">Documents & Instructions</h2>
            
            <div className="space-y-2">
              {/* Statement of Work */}
              <div className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                <span className="text-xs text-foreground">Statement of Work (SOW)</span>
                <div className="flex items-center gap-1.5">
                  {selectedProposal.has_sow ? (
                    <>
                      <CheckCircle className="h-3 w-3 text-green-600" />
                      <span className="text-xs text-green-700 dark:text-green-400">Available</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">Not provided</span>
                    </>
                  )}
                </div>
              </div>

              {/* Cost Estimate */}
              <div className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                <span className="text-xs text-foreground">Cost Estimate</span>
                <div className="flex items-center gap-1.5">
                  {selectedProposal.has_estimate ? (
                    <>
                      <CheckCircle className="h-3 w-3 text-green-600" />
                      <span className="text-xs text-green-700 dark:text-green-400">Available</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">Not provided</span>
                    </>
                  )}
                </div>
              </div>

              {/* Attachments */}
              <div className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                <span className="text-xs text-foreground">Attachments</span>
                <span className="text-xs font-medium">
                  {selectedProposal.attachment_count || 0} {selectedProposal.attachment_count === 1 ? 'file' : 'files'}
                </span>
              </div>

              {/* Instructions Note */}
              <div className="p-2 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
                <p className="text-[10px] text-amber-700 dark:text-amber-400">
                  Note: Document viewing and download features will be available once backend provides the document URLs and metadata.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}