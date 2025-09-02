'use client';

import { Approval, ApprovalAction } from "@/src/features/approvals/model/types";
import { AmountWithThreshold } from "@/src/features/approvals/ui/AmountWithThreshold/AmountWithThreshold";
import { ApprovalsListFilter, ApprovalsListFilterDynamic } from "@/src/features/approvals/ui/ApprovalsList/ApprovalsListFilters";
import { shouldShowAction } from "@/src/features/approvals/utils/actions";
import { ProposalStatus } from "@/src/features/proposals/model/types";
import { ProposalBadge } from "@/src/features/proposals/ui/ProposalBadge";
import { ProposalButton } from "@/src/features/proposals/ui/ProposalButton";
import { WithPermission } from "@/src/features/rbac/ui/WithPermission/WithPermission";
import { Badge, Button, cn, Column, DataTable, formatCurrency, When } from "@synteraiq/design-system";
import { AlertCircle, Clock, Play, Timer, TrendingUp } from 'lucide-react';
import React, { useState } from "react";
import { priorityColors } from "../../utils/colors";
import { extractWorkflowProgress, extractStringField } from "@/src/utils/workflow-progress-utils";

interface ApprovalsListProps {
  approvals: Approval[];
  selectedApproval: Approval | null;
  onSelectApproval: (approval: Approval) => void;
  onHandleAction?: (approval: Approval, action: ApprovalAction) => void;
  currentPage?: number;
  totalPages?: number;
  page_size?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (page_size: number) => void;
  isLoading?: boolean;
}

export function ApprovalsList({
  approvals,
  selectedApproval,
  onSelectApproval,
  currentPage,
  totalPages,
  page_size,
  totalCount,
  onPageChange,
  onPageSizeChange,
  onHandleAction,
  isLoading
}: ApprovalsListProps) {

  const [filteredApprovals, setFilteredApprovals] = useState(approvals);

  // Update filtered approvals when approvals prop changes
  React.useEffect(() => {
    setFilteredApprovals(approvals);
  }, [approvals]);

  // Feature flag to use dynamic filters from API
  // Set to true to use API-driven filters, false to use static/hardcoded filters
  const USE_DYNAMIC_FILTERS = true; // Change this to false to use old filters

  const onFilterApprovals = (filteredApprovals: Approval[]) => {
    setFilteredApprovals(filteredApprovals);
  };

  const handleAction = (approval: Approval, action: ApprovalAction) => {
    onHandleAction?.(approval, action);
  };

  const columns: Column<Approval>[] = [
    {
      key: 'proposal_name',
      label: 'Proposal',
      render: (approval) => (
        <div className="space-y-1">
          <p className="font-medium text-sm">{approval.proposal_name}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{extractStringField(approval.department)}</span>
            {approval.requester_name && (
              <>
                <span className="text-muted-foreground/50">•</span>
                <span>{extractStringField(approval.requester_name)}</span>
              </>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'requested',
      label: 'Amount',
      render: (approval: any) => {
        // Use enhanced amount display if available
        if (approval.amount_display && approval.approval_level_code) {
          return (
            <AmountWithThreshold
              amount={approval.amount}
              amountDisplay={approval.amount_display}
              approvalLevel={approval.approval_level}
              approvalLevelCode={approval.approval_level_code}
              approvalLevelColor={approval.approval_level_color}
              thresholdIndicator={approval.threshold_indicator}
              showDetails={false}
            />
          );
        }
        // Fallback to simple currency format
        return formatCurrency(approval.amount);
      }
    },
    {
      key: 'approval_status',
      label: 'Status',
      render: (approval: any) => (
        <div className="space-y-1">
          <ProposalBadge status={approval.status as ProposalStatus} />
          {approval.current_step_name && (
            <p className="text-xs text-muted-foreground">
              {extractStringField(approval.current_step_name)}
            </p>
          )}
        </div>
      )
    },
    {
      key: 'progress',
      label: 'Progress',
      render: (approval: any) => {
        // Only show progress if there's an actual workflow run
        if (!approval.workflow_run_id) {
          if (approval.status === 'draft') {
            return <span className="text-xs text-muted-foreground">Not started</span>;
          } else {
            return <span className="text-xs text-muted-foreground">Submitted</span>;
          }
        }

        // Use backend-calculated progress data
        const { currentStepNumber, currentStepName, totalSteps, progressPercentage } = extractWorkflowProgress(approval);
        const progress = progressPercentage;

        if (totalSteps === 0) {
          return <span className="text-xs text-muted-foreground">In process</span>;
        }

        return (
          <div className="w-28">
            {/* Current step info */}
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Step {currentStepNumber}/{totalSteps}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            
            {/* Progress bar */}
            <div className="w-full bg-muted rounded-full h-1.5 mb-1">
              <div
                className="bg-primary h-1.5 rounded-full transition-all"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
            
            {/* Current step name */}
            {currentStepName && (
              <div className="text-xs text-muted-foreground truncate" title={currentStepName}>
                {currentStepName}
              </div>
            )}
          </div>
        );
      }
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (approval: any) => {


        return (
          <Badge
            className={cn(
              'text-xs font-medium',
              priorityColors[approval.priority] || priorityColors.medium
            )}
          >
            {approval.priority_display || approval.priority || 'Medium'}
          </Badge>
        );
      }
    },
    {
      key: 'tat',
      label: 'TAT',
      render: (approval: any) => {
        // Only show TAT for submitted/in-progress approvals
        if (!approval.submitted_at || approval.status === 'draft') {
          return <span className="text-xs text-muted-foreground">—</span>;
        }

        if (!approval.tat_metrics) {
          return (
            <div className="text-xs text-muted-foreground">
              No TAT data
            </div>
          );
        }

        const { 
          total_elapsed_days = 0, 
          days_at_current_stage = 0, 
          sla_status = 'on_track', 
          sla_percentage = 0, 
          target_days = 0 
        } = approval.tat_metrics || {};

        // Color coding for SLA status
        const slaColors: Record<string, string> = {
          on_track: 'text-green-600 dark:text-green-400',
          at_risk: 'text-amber-600 dark:text-amber-400',
          breached: 'text-red-600 dark:text-red-400'
        };

        const slaIcons: Record<string, React.ReactElement> = {
          on_track: <Clock className="h-3 w-3" />,
          at_risk: <AlertCircle className="h-3 w-3" />,
          breached: <Timer className="h-3 w-3" />
        };

        // For completed approvals, show final TAT
        const isCompleted = approval.status === 'approved' || approval.status === 'rejected';

        return (
          <div className="space-y-1.5">
            {/* Total TAT */}
            <div className="flex items-center gap-1">
              <span className="text-xs font-medium">
                {isCompleted ? 'Final: ' : ''}{(total_elapsed_days || 0).toFixed(1)}d
              </span>
              {!isCompleted && (
                <span className="text-xs text-muted-foreground">
                  / {target_days}d
                </span>
              )}
            </div>

            {/* Current Stage Time (only for active approvals) */}
            {!isCompleted && days_at_current_stage > 0 && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3" />
                <span>{(days_at_current_stage || 0).toFixed(1)}d at stage</span>
              </div>
            )}

            {/* SLA Status */}
            <div className={cn('flex items-center gap-1', slaColors[sla_status] || slaColors.on_track)}>
              {slaIcons[sla_status] || slaIcons.on_track}
              <span className="text-xs font-medium">
                {isCompleted ? (
                  sla_status === 'on_track' ? 'Completed on time' : 'SLA breached'
                ) : (
                  `${(sla_percentage || 0).toFixed(0)}% SLA`
                )}
              </span>
            </div>
          </div>
        );
      }
    }
  ];

  return (
    <>
      {USE_DYNAMIC_FILTERS ? (
        <ApprovalsListFilterDynamic
          approvals={approvals}
          onFilterApprovals={onFilterApprovals}
        />
      ) : (
        <ApprovalsListFilter
          approvals={approvals}
          onFilterApprovals={onFilterApprovals}
        />
      )}
      <DataTable
        data={filteredApprovals}
        columns={columns}
        selectedItem={selectedApproval}
        onSelectItem={onSelectApproval}
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={page_size}
        totalCount={totalCount}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        emptyMessage="No approvals found"
        getItemId={(approval) => approval.id}
        actions={{
          render: (approval) => (
            <div className="flex justify-center gap-1 flex-wrap">
              {(approval.status === 'pending_approval' || approval.status === 'submitted' || approval.status === 'on_hold') && (
                <>
                  <When condition={shouldShowAction(approval, 'approve')}>
                    <WithPermission
                      module="approval_management"
                      action="approve"
                      context={{
                        amount: approval.amount,
                        department: approval.department
                      }}
                      denialMode="hide"
                    >
                      <ProposalButton
                        status={ProposalStatus.APPROVED}
                        variant="ghost"
                        title="Approve"
                        size="icon"
                        disabled={isLoading}
                        onClick={(e: any) => {
                          e.stopPropagation();
                          handleAction(approval, 'approve');
                        }}
                        useIcon
                      />
                    </WithPermission>
                  </When>
                  <When condition={shouldShowAction(approval, 'reject')}>
                    <WithPermission
                      module="approval_management"
                      action="reject"
                      context={{
                        amount: approval.amount,
                        department: approval.department
                      }}
                      denialMode="hide"
                    >
                      <ProposalButton
                        status={ProposalStatus.REJECTED}
                        variant="ghost"
                        title="Reject"
                        size="icon"
                        disabled={isLoading}
                        onClick={(e: any) => {
                          e.stopPropagation();
                          handleAction(approval, 'reject');
                        }}
                        useIcon
                      />
                    </WithPermission>
                  </When>
                  <When condition={shouldShowAction(approval, 'hold')}>
                    <WithPermission
                      module="approval_management"
                      action="hold"
                      context={{
                        amount: approval.amount,
                        department: approval.department
                      }}
                      denialMode="hide"
                    >
                      <ProposalButton
                        variant="ghost"
                        title="Hold"
                        size="icon"
                        disabled={isLoading}
                        onClick={(e: any) => {
                          e.stopPropagation();
                          handleAction(approval, 'hold');
                        }}
                        status={ProposalStatus.ON_HOLD}
                        useIcon
                      />
                    </WithPermission>
                  </When>
                </>
              )}
              {(approval.status === ProposalStatus.ON_HOLD) && (
                <When condition={shouldShowAction(approval, 'release')}>
                  <ProposalButton
                    variant="ghost"
                    title="Release"
                    size="icon"
                    disabled={isLoading}
                    onClick={(e: any) => {
                      e.stopPropagation();
                      handleAction(approval, 'release');
                    }}
                    status={ProposalStatus.IN_PROGRESS}
                    useIcon
                  />
                </When>
              )}

            </div>
          )
        }}
      />
    </>
  );
}