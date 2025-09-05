'use client';

import { cn, formatDate } from '@synteraiq/design-system';
import {
  AlertCircle,
  CheckCircle,
  FileText,
  Paperclip
} from 'lucide-react';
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

            {/* Cost Breakdown */}
            <div className="space-y-4 pt-4 border-t">
              <p className="text-xs text-muted-foreground">Cost Breakdown</p>
              <div className="grid grid-cols-3 gap-6">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">CAPEX</p>
                  <p className="text-sm font-semibold">
                    ₹{formatCurrencyDisplay(selectedProposal.total_capex || selectedProposal.capex)}L
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">OPEX</p>
                  <p className="text-sm font-semibold">
                    ₹{formatCurrencyDisplay(selectedProposal.total_opex || selectedProposal.opex)}L
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="text-sm font-semibold text-primary">
                    ₹{formatCurrencyDisplay(selectedProposal.total_cost)}L
                  </p>
                </div>
              </div>

              {/* Cost Split Visual */}
              {(selectedProposal.total_capex || selectedProposal.capex) && (selectedProposal.total_opex || selectedProposal.opex) ? (
                <div className="pt-4">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-muted-foreground">Split</span>
                    <span>
                      {Math.round((parseFloat(String(selectedProposal.total_capex || selectedProposal.capex || 0)) / 
                        (parseFloat(String(selectedProposal.total_capex || selectedProposal.capex || 0)) + 
                        parseFloat(String(selectedProposal.total_opex || selectedProposal.opex || 0)))) * 100)}% CAPEX /
                      {Math.round((parseFloat(String(selectedProposal.total_opex || selectedProposal.opex || 0)) / 
                        (parseFloat(String(selectedProposal.total_capex || selectedProposal.capex || 0)) + 
                        parseFloat(String(selectedProposal.total_opex || selectedProposal.opex || 0)))) * 100)}% OPEX
                    </span>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-2 overflow-hidden flex">
                    <div
                      className="bg-blue-500 h-2"
                      style={{
                        width: `${(parseFloat(String(selectedProposal.total_capex || selectedProposal.capex || 0)) / 
                          (parseFloat(String(selectedProposal.total_capex || selectedProposal.capex || 0)) + 
                          parseFloat(String(selectedProposal.total_opex || selectedProposal.opex || 0)))) * 100}%`
                      }}
                    />
                    <div className="bg-orange-500 h-2 flex-1" />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-blue-500">CAPEX</span>
                    <span className="text-xs text-orange-500">OPEX</span>
                  </div>
                </div>
              ) : null}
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

              {/* Current Workflow Stage */}
              {selectedProposal.current_step_name && (
                <div className="pt-4 border-t">
                  <p className="text-xs text-muted-foreground mb-1">Current Stage</p>
                  <p className="text-sm font-medium">
                    {selectedProposal.current_step_name}
                  </p>
                </div>
              )}

              {/* Progress */}
              {selectedProposal.progress_percentage !== undefined && selectedProposal.total_steps && (
                <div className="pt-4 border-t">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span>{Math.round(selectedProposal.progress_percentage)}%</span>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-1.5 mb-2">
                    <div
                      className="bg-primary h-1.5 rounded-full transition-all"
                      style={{
                        width: `${Math.round(selectedProposal.progress_percentage)}%`
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Step {selectedProposal.current_step || 0} of {selectedProposal.total_steps}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Documents & Attachments */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">DOCUMENTS</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Statement of Work (SOW)</span>
                <span className="text-sm">
                  {selectedProposal.has_sow ? (
                    <span className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Available
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Not provided</span>
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-t">
                <span className="text-sm text-muted-foreground">Cost Estimate</span>
                <span className="text-sm">
                  {selectedProposal.has_estimate ? (
                    <span className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Available
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Not provided</span>
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-t">
                <span className="text-sm text-muted-foreground">Attachments</span>
                <span className="text-sm">
                  {selectedProposal.attachment_count > 0
                    ? `${selectedProposal.attachment_count} ${selectedProposal.attachment_count === 1 ? 'file' : 'files'}`
                    : 'None'}
                </span>
              </div>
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