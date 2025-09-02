'use client';

import { ApprovalActions } from '@/src/features/approvals/model/types';
import { WorkflowVerticalStepsPanel } from '@/src/features/workflow/ui/WorkflowVerticalStepsPanel';
import { AmountWithThreshold } from '@/src/features/approvals/ui/AmountWithThreshold/AmountWithThreshold';
import { beautifyText, Button, StatusBadge, When, Badge, formatDate, formatCurrency } from '@synteraiq/design-system';
import { CheckCircle, FileText, PauseCircle, XCircle, Play, User, Calendar, Building2, Hash, Layers, AlertCircle } from 'lucide-react';
import { useApprovalIQ } from '@/src/providers/ApprovalIQContext';
import { useEffect } from 'react';
import { shouldShowAction } from '@/src/features/approvals/utils/actions';
import { ProposalButton } from '@/src/features/proposals/ui/ProposalButton';
import { ProposalStatus } from '@/src/features/proposals/model/types';
import { ProposalBadge } from '@/src/features/proposals/ui/ProposalBadge';
import { extractWorkflowProgress, extractStringField } from '@/src/utils/workflow-progress-utils';


export function ApprovalWorkflowSidebar() {
  const { selectedApproval, isLoading, handleApprovalAction } = useApprovalIQ();


  if (!selectedApproval) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select an approval from the list to view details</p>
      </div>
    );
  }



  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b">
        {/* Title section */}
        <div className="p-4 bg-gradient-to-r from-background to-muted/10">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h3 className="text-base font-semibold text-foreground">
                {selectedApproval.proposal_name || selectedApproval.project_name}
              </h3>
              {selectedApproval.description && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {selectedApproval.description}
                </p>
              )}
            </div>
            <ProposalBadge status={selectedApproval.status}
            />
          </div>
        </div>

        {/* Key Information Grid */}
        <div className="px-4 py-3 bg-muted/5 grid grid-cols-2 gap-3 text-xs">
          {/* Requester */}
          <div className="flex items-center gap-2">
            <User className="h-3.5 w-3.5 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">Requester: </span>
              <span className="text-foreground font-medium">
                {extractStringField(selectedApproval.requester_name) || 'Unknown'}
              </span>
            </div>
          </div>

          {/* Department */}
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">Department: </span>
              <span className="text-foreground font-medium">
                {extractStringField(selectedApproval.department)}
              </span>
            </div>
          </div>

          {/* Amount */}
          <div className="flex items-center gap-2">
            <Hash className="h-3.5 w-3.5 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">Amount: </span>
              {(selectedApproval as any).amount_display ? (
                <span className="text-foreground font-semibold">
                  {(selectedApproval as any).amount_display}
                </span>
              ) : (
                <span className="text-foreground font-semibold">
                  {selectedApproval.amount ?
                    formatCurrency(selectedApproval.amount) :
                    'N/A'
                  }
                </span>
              )}
            </div>
          </div>

          {/* Priority */}
          <div className="flex items-center gap-2">
            <AlertCircle className="h-3.5 w-3.5 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">Priority: </span>
              <Badge className="text-xs py-0 px-1.5" variant={
                selectedApproval.priority === 'high' ? 'destructive' :
                  selectedApproval.priority === 'medium' ? 'warning' :
                    'secondary'
              }>
                {selectedApproval.priority_display || selectedApproval.priority || 'Medium'}
              </Badge>
            </div>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">Progress: </span>
              <span className="text-foreground font-medium">
                {(() => {
                  const { currentStepNumber, totalSteps } = extractWorkflowProgress(selectedApproval);
                  return `Step ${currentStepNumber || 1} of ${totalSteps || '-'}`;
                })()}
              </span>
            </div>
          </div>

          {/* Submitted Date */}
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">Submitted: </span>
              <span className="text-foreground font-medium">
                {selectedApproval.submitted_at ?
                  formatDate(selectedApproval.submitted_at, { style: 'short' }) :
                  'Not submitted'
                }
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-4 py-4 border-b bg-gradient-to-b from-muted/20 to-background">
        <div className="flex gap-2">
          <When condition={shouldShowAction(selectedApproval, ApprovalActions.APPROVE)}>
            <ProposalButton
              size="sm"
              status={ProposalStatus.APPROVED}
              variant="default"
              className="text-xs h-9 flex-1 bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-all hover:shadow-md"
              onClick={() => handleApprovalAction(selectedApproval, ApprovalActions.APPROVE)}
              disabled={isLoading}
              useIcon={true}
            >
              Approve
            </ProposalButton>
          </When>
          <When condition={shouldShowAction(selectedApproval, ApprovalActions.HOLD)}>
            <ProposalButton
              status={ProposalStatus.ON_HOLD}
              variant="outline"
              className="text-xs h-9 flex-1 border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 hover:border-amber-300 shadow-sm transition-all hover:shadow-md dark:bg-amber-950/20 dark:border-amber-800 dark:text-amber-400 dark:hover:bg-amber-950/40"
              onClick={() => handleApprovalAction(selectedApproval, ApprovalActions.HOLD)}
              disabled={isLoading}
              useIcon={true}
            >
              Hold
            </ProposalButton>
          </When>
          <When condition={shouldShowAction(selectedApproval, ApprovalActions.RELEASE)}>
            <ProposalButton
              status={ProposalStatus.IN_PROGRESS}
              size="sm"
              variant="outline"
              className="text-xs h-9 flex-1 border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:border-blue-300 shadow-sm transition-all hover:shadow-md dark:bg-blue-950/20 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-950/40"
              onClick={() => handleApprovalAction(selectedApproval, ApprovalActions.RELEASE)}
              disabled={isLoading}
              useIcon={true}
            >
              Release
            </ProposalButton>
          </When>
          <When condition={shouldShowAction(selectedApproval, ApprovalActions.REJECT)}>
            <ProposalButton
              status={ProposalStatus.REJECTED}
              variant="outline"
              className="text-xs h-9 flex-1 border-red-200 bg-red-50 text-red-700 hover:bg-red-100 hover:border-red-300 shadow-sm transition-all hover:shadow-md dark:bg-red-950/20 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/40"
              onClick={() => handleApprovalAction(selectedApproval, ApprovalActions.REJECT)}
              disabled={isLoading}
              useIcon={true}
            >
              Reject
            </ProposalButton>
          </When>
        </div>
      </div>

      {/* Workflow Progress */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {/* Current Step Info */}
          {selectedApproval.current_step_name && (
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
              <p className="text-xs font-medium text-primary mb-1">Current Step</p>
              <p className="text-sm font-semibold text-foreground">
                {extractStringField(selectedApproval.current_step_name)}
              </p>
              {selectedApproval.next_approver && (
                <p className="text-xs text-muted-foreground mt-1">
                  Awaiting: {extractStringField(selectedApproval.next_approver)}
                </p>
              )}
            </div>
          )}

          {/* Enhanced Proposal Details (from new backend response) */}
          {selectedApproval.proposal_details && (
            <div className="p-3 bg-muted/5 rounded-lg border">
              <p className="text-xs font-medium text-foreground mb-2">Proposal Details</p>
              <div className="grid grid-cols-1 gap-2 text-xs">
                {selectedApproval.proposal_details.category_display && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category:</span>
                    <span className="text-foreground font-medium">
                      {selectedApproval.proposal_details.category_display}
                    </span>
                  </div>
                )}
                {selectedApproval.proposal_details.fiscal_year && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Financial Year:</span>
                    <span className="text-foreground font-medium">
                      FY{selectedApproval.proposal_details.fiscal_year}
                    </span>
                  </div>
                )}
                {selectedApproval.proposal_details.aop_project_name && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">AOP Project:</span>
                    <span className="text-foreground font-medium truncate ml-2">
                      {selectedApproval.proposal_details.aop_project_name}
                    </span>
                  </div>
                )}
                {selectedApproval.proposal_details.budget_available !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Available Budget:</span>
                    <span className="text-foreground font-medium">
                      {selectedApproval.proposal_details.budget_available_display || 
                       formatCurrency(selectedApproval.proposal_details.budget_available)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAT and SLA Information */}
          {selectedApproval.tat_metrics && (
            <div className="p-3 bg-muted/5 rounded-lg border">
              <p className="text-xs font-medium text-foreground mb-2">Turnaround Time</p>
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Elapsed:</span>
                  <span className="text-foreground font-medium">
                    {(selectedApproval.tat_metrics.total_elapsed_days || 0).toFixed(1)} days
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">At Current Stage:</span>
                  <span className="text-foreground font-medium">
                    {(selectedApproval.tat_metrics.days_at_current_stage || 0).toFixed(1)} days
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">SLA Status:</span>
                  <Badge className={`text-xs py-0 px-1.5 ${
                    selectedApproval.tat_metrics.sla_status === 'on_track' ? 'bg-green-100 text-green-700' :
                    selectedApproval.tat_metrics.sla_status === 'at_risk' ? 'bg-amber-100 text-amber-700' :
                    selectedApproval.tat_metrics.sla_status === 'breached' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {(selectedApproval.tat_metrics.sla_status || 'on_track').replace('_', ' ')} 
                    ({(selectedApproval.tat_metrics.sla_percentage || 0).toFixed(0)}%)
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {/* Workflow Steps */}
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Approval Workflow
            </h4>
            <WorkflowVerticalStepsPanel workflowInstanceId={selectedApproval.workflow_run_id} />
          </div>
        </div>
      </div>
    </div>
  );
}