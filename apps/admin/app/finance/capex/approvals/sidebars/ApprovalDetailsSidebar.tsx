'use client';

import { StatusBadge, Badge, formatDate, formatCurrencyCompact, Button, useIqPanel, formatCurrency, Separator, cn } from '@synteraiq/design-system';
import {
  FileText,
  User,
  Users,
  Calendar,
  Clock,
  DollarSign,
  Building2,
  AlertCircle,
  Tag,
  Target,
  Paperclip,
  TrendingUp,
  Briefcase,
  CheckCircle,
  XCircle,
  ArrowRight,
  Calculator,
  FileCheck,
  Percent,
  MessageSquare,
  Info,
  Hash
} from 'lucide-react';
import { useApprovalIQ } from '../ApprovalIQContext';
import { useEffect } from 'react';

export function ApprovalDetailsSidebar() {
  const { selectedApproval, selectFirstApproval } = useApprovalIQ();
  const { setIsSidebarOpen } = useIqPanel();

  useEffect(() => {
    selectFirstApproval();
  }, []);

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

  const getPriorityVariant = (priority?: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'warning';
      case 'low':
      default:
        return 'secondary';
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-foreground">Approval Request</h1>
          <StatusBadge
            status={selectedApproval.status as any}
          />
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
                    {selectedApproval.current_step_name || selectedApproval.current_stage || '-'}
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
                  {(selectedApproval as any).amount_display || `₹${formatCurrencyDisplay(selectedApproval.amount)}L`}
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

            {/* Cost Breakdown if available */}
            {selectedApproval.proposal_details && (
              <div className="space-y-4 pt-4 border-t">
                <p className="text-xs text-muted-foreground">Cost Breakdown</p>
                <div className="grid grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">CAPEX</p>
                    <p className="text-sm font-semibold">
                      ₹{formatCurrencyDisplay(selectedApproval.proposal_details.total_capex)}L
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">OPEX</p>
                    <p className="text-sm font-semibold">
                      ₹{formatCurrencyDisplay(selectedApproval.proposal_details.total_opex)}L
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="text-sm font-semibold text-primary">
                      ₹{formatCurrencyDisplay(selectedApproval.proposal_details.total_cost)}L
                    </p>
                  </div>
                </div>

                {/* Cost Split Visual */}
                {selectedApproval.proposal_details.total_capex && selectedApproval.proposal_details.total_opex && (
                  <div className="pt-4">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-muted-foreground">Split</span>
                      <span>
                        {Math.round((parseFloat(String(selectedApproval.proposal_details.total_capex)) / (parseFloat(String(selectedApproval.proposal_details.total_capex)) + parseFloat(String(selectedApproval.proposal_details.total_opex)))) * 100)}% CAPEX / 
                        {Math.round((parseFloat(String(selectedApproval.proposal_details.total_opex)) / (parseFloat(String(selectedApproval.proposal_details.total_capex)) + parseFloat(String(selectedApproval.proposal_details.total_opex)))) * 100)}% OPEX
                      </span>
                    </div>
                    <div className="w-full bg-muted/50 rounded-full h-2 overflow-hidden flex">
                      <div 
                        className="bg-blue-500 h-2"
                        style={{ 
                          width: `${(parseFloat(String(selectedApproval.proposal_details.total_capex)) / (parseFloat(String(selectedApproval.proposal_details.total_capex)) + parseFloat(String(selectedApproval.proposal_details.total_opex)))) * 100}%` 
                        }}
                      />
                      <div className="bg-orange-500 h-2 flex-1" />
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="text-xs text-blue-500">CAPEX</span>
                      <span className="text-xs text-orange-500">OPEX</span>
                    </div>
                  </div>
                )}
              </div>
            )}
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
              {selectedApproval.current_step !== undefined && selectedApproval.total_steps !== undefined && (
                <div className="pt-4 border-t">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span>{Math.round((selectedApproval.current_step / selectedApproval.total_steps) * 100)}%</span>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-1.5 mb-2">
                    <div 
                      className="bg-primary h-1.5 rounded-full transition-all"
                      style={{ 
                        width: `${(selectedApproval.current_step / selectedApproval.total_steps) * 100}%` 
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Step {selectedApproval.current_step} of {selectedApproval.total_steps}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Documents & Attachments */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">DOCUMENTS</h2>
            <div className="space-y-3">
              {selectedApproval.proposal_details && (
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm text-muted-foreground">Attachments</span>
                  <span className="text-sm">
                    {selectedApproval.proposal_details.attachment_count > 0 
                      ? `${selectedApproval.proposal_details.attachment_count} ${selectedApproval.proposal_details.attachment_count === 1 ? 'file' : 'files'}`
                      : 'None'}
                  </span>
                </div>
              )}
              {selectedApproval.attachments && selectedApproval.attachments.length > 0 && (
                <>
                  {selectedApproval.attachments.map((attachment: any, index: number) => (
                    <div key={index} className="flex items-center justify-between py-2 border-t">
                      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                        <Paperclip className="h-3.5 w-3.5" />
                        {attachment.name || `Attachment ${index + 1}`}
                      </span>
                      <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Comments */}
          {selectedApproval.comments && selectedApproval.comments.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">COMMENTS</h2>
              <div className="space-y-3">
                {selectedApproval.comments.map((comment: any, index: number) => (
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

          {/* Metadata */}
          {(selectedApproval.updated_at || selectedApproval.created_at) && (
            <div className="space-y-4 pt-4 border-t">
              <div className="grid grid-cols-3 gap-x-6 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">Created</p>
                  <p className="text-xs">{formatDateDisplay(selectedApproval.created_at)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">Updated</p>
                  <p className="text-xs">{formatDateDisplay(selectedApproval.updated_at)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">ID</p>
                  <p className="text-xs font-mono">#{selectedApproval.id}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}