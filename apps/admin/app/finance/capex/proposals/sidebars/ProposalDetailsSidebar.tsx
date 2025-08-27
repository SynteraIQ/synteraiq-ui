'use client';

import { beautifyText, StatusBadge, Badge, formatDate, formatCurrencyCompact, Button, useIqPanel, formatCurrency, Separator, cn } from '@synteraiq/design-system';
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
  Info
} from 'lucide-react';
import { useProposalIQ } from '../ProposalIQContext';
import { DetailItem, DetailSection } from '../../approvals/sidebars/DetailItem';
import { useEffect } from 'react';
import { useMutateSubmitProposal } from '@/src/features/proposals/api/useMutateSubmitProposal';
import { toast } from 'sonner';

export function ProposalDetailsSidebar() {
  const { selectedProposal, proposals, setSelectedProposal } = useProposalIQ();
  const { setIsSidebarOpen } = useIqPanel();
  const submitMutation = useMutateSubmitProposal();

  useEffect(() => {
    // Select first proposal if none selected and proposals are available
    if (!selectedProposal && proposals.length > 0) {
      setSelectedProposal(proposals[0]);
    }
  }, [proposals]);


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

  const getStatusVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'destructive';
      case 'submitted':
        return 'secondary';
      case 'draft':
      default:
        return 'outline';
    }
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'secondary';
      case 'low':
      default:
        return 'outline';
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-foreground">Proposal</h1>
          <StatusBadge
            status={selectedProposal.status as any}
          />
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-6 py-6 space-y-8">
          
          {/* Basic Information */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">OVERVIEW</h2>
            
            <div className="grid grid-cols-2 gap-x-8 gap-y-5">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Number</p>
                <p className="text-sm font-medium">
                  {selectedProposal.proposal_no || 'Auto-generated'}
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Category</p>
                <p className="text-sm font-medium">
                  {selectedProposal.is_budgeted ? 'Budgeted' : 'Unbudgeted'}
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Priority</p>
                <p className="text-sm font-medium capitalize">
                  {selectedProposal.priority || 'Medium'}
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Department</p>
                <p className="text-sm font-medium">
                  {selectedProposal.department || selectedProposal.department_name || selectedProposal.workspace_name || '-'}
                </p>
              </div>
            </div>
          </div>
          
          {/* Budget Information */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">BUDGET</h2>
            
            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Available Budget</p>
                <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                  {selectedProposal.budget_base ? 
                    `₹${formatCurrencyDisplay(selectedProposal.budget_base)}L` : 
                    selectedProposal.is_budgeted ? '—' : '₹0L'
                  }
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Requested Amount</p>
                <p className="text-sm font-semibold">
                  ₹{formatCurrencyDisplay(selectedProposal.budget_requested || selectedProposal.total_cost)}L
                </p>
              </div>
            </div>
            
            {selectedProposal.aop_project_name && (
              <div className="pt-4 border-t">
                <p className="text-xs text-muted-foreground mb-1">AOP Project</p>
                <p className="text-sm font-medium">
                  {selectedProposal.aop_project_name}
                </p>
              </div>
            )}
          </div>
          
          {/* Proposal Details */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">DETAILS</h2>
            
            <div className="space-y-5">
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">Name</p>
                <p className="text-sm font-semibold">
                  {selectedProposal.name}
                </p>
              </div>
              
              {selectedProposal.justification && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Description</p>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {selectedProposal.justification}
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
            </div>
          </div>

          {/* Cost Details - 3 Year Breakdown */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">COST BREAKDOWN</h2>
            <div className="space-y-4">
              {/* CAPEX & OPEX Summary */}
              <div className="grid grid-cols-3 gap-6">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">CAPEX</p>
                  <p className="text-sm font-semibold">
                    ₹{formatCurrencyDisplay(selectedProposal.total_capex)}L
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">OPEX</p>
                  <p className="text-sm font-semibold">
                    ₹{formatCurrencyDisplay(selectedProposal.total_opex)}L
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="text-lg font-semibold text-primary">
                    ₹{formatCurrencyDisplay(selectedProposal.total_cost)}L
                  </p>
                </div>
              </div>
              
              {/* Year-wise Breakdown if available */}
              {selectedProposal.cost_breakdown && Object.keys(selectedProposal.cost_breakdown).length > 0 && (
                <div className="space-y-4 pt-4 border-t">
                  <p className="text-sm text-muted-foreground">Yearly Distribution</p>
                  {Object.entries(selectedProposal.cost_breakdown).map(([category, costs]) => (
                    <div key={category} className="space-y-2">
                      <p className="text-sm font-medium capitalize">
                        {beautifyText(category)}
                      </p>
                      <div className="pl-4 space-y-1">
                        {Object.entries(costs as Record<string, number>).map(([item, amount]) => (
                          <div key={item} className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground capitalize">{beautifyText(item)}</span>
                            <span>₹{amount.toFixed(1)}L</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Cost Split Visual */}
            {selectedProposal.total_capex && selectedProposal.total_opex && (
              <div className="pt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Split</span>
                  <span>
                    {Math.round((parseFloat(selectedProposal.total_capex) / (parseFloat(selectedProposal.total_capex) + parseFloat(selectedProposal.total_opex))) * 100)}% CAPEX / 
                    {Math.round((parseFloat(selectedProposal.total_opex) / (parseFloat(selectedProposal.total_capex) + parseFloat(selectedProposal.total_opex))) * 100)}% OPEX
                  </span>
                </div>
                <div className="w-full bg-muted/50 rounded-full h-2 overflow-hidden flex">
                  <div 
                    className="bg-blue-500 h-2"
                    style={{ 
                      width: `${(parseFloat(selectedProposal.total_capex) / (parseFloat(selectedProposal.total_capex) + parseFloat(selectedProposal.total_opex))) * 100}%` 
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
          
          {/* Workflow & Approval Status */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">WORKFLOW</h2>
            <div className="space-y-4">
              {/* Submission Info */}
              <div className="grid grid-cols-2 gap-x-8">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Submitted by</p>
                  <p className="text-sm font-medium">
                    {selectedProposal.submitter_name || selectedProposal.requester_name || '—'}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="text-sm font-medium">
                    {selectedProposal.submitted_at ? formatDateDisplay(selectedProposal.submitted_at) : 'Not submitted'}
                  </p>
                </div>
              </div>
              
              {/* Approval Progress */}
              {selectedProposal.current_step !== undefined && selectedProposal.total_steps !== undefined && (
                <div className="pt-4 border-t">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span>{Math.round((selectedProposal.current_step / selectedProposal.total_steps) * 100)}%</span>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-1.5 mb-2">
                    <div 
                      className="bg-primary h-1.5 rounded-full transition-all"
                      style={{ 
                        width: `${(selectedProposal.current_step / selectedProposal.total_steps) * 100}%` 
                      }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Step {selectedProposal.current_step} of {selectedProposal.total_steps}
                    {selectedProposal.workflow_stage && ` • ${selectedProposal.workflow_stage}`}
                  </p>
                </div>
              )}
              
              {/* Approval Status */}
              {selectedProposal.is_approved && (
                <div className="flex items-center justify-between p-3 bg-green-50/50 dark:bg-green-950/10 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-700 dark:text-green-400">Approved</span>
                  </div>
                  {selectedProposal.approved_at && (
                    <span className="text-sm text-muted-foreground">
                      {formatDateDisplay(selectedProposal.approved_at)}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Documents & Attachments */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">DOCUMENTS</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Statement of Work</span>
                <span className="text-sm flex items-center gap-1.5">
                  {selectedProposal.has_sow ? (
                    <>
                      <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                      Available
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                      Not provided
                    </>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-t">
                <span className="text-sm text-muted-foreground">Cost Estimate</span>
                <span className="text-sm flex items-center gap-1.5">
                  {selectedProposal.has_estimate ? (
                    <>
                      <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                      Available
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                      Not provided
                    </>
                  )}
                </span>
              </div>
              {selectedProposal.attachment_count > 0 && (
                <div className="flex items-center justify-between py-2 border-t">
                  <span className="text-sm text-muted-foreground">Attachments</span>
                  <span className="text-sm">
                    {selectedProposal.attachment_count} {selectedProposal.attachment_count === 1 ? 'file' : 'files'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Metadata */}
          {(selectedProposal.updated_at || selectedProposal.created_at) && (
            <div className="space-y-4 pt-4 border-t">
              <div className="grid grid-cols-3 gap-x-6 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">Created</p>
                  <p className="text-xs">{formatDateDisplay(selectedProposal.created_at)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">Updated</p>
                  <p className="text-xs">{formatDateDisplay(selectedProposal.updated_at)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">ID</p>
                  <p className="text-xs font-mono">#{selectedProposal.proposal_no}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}