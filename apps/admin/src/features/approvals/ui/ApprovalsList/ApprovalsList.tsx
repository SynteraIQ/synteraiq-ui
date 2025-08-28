'use client';

import { Approval, ApprovalAction } from "@/src/features/approvals/model/types";
import { ApprovalsListFilter, ApprovalsListFilterDynamic } from "@/src/features/approvals/ui/ApprovalsList/ApprovalsListFilters";
import { AmountWithThreshold } from "@/src/features/approvals/ui/AmountWithThreshold/AmountWithThreshold";
import { shouldShowAction } from "@/src/features/approvals/utils/actions";
import { getPendingDaysColor } from "@/src/features/approvals/utils/colors";
import { Button, cn, Column, DataTable, formatCurrency, StatusBadge, When, Badge } from "@synteraiq/design-system";
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";
import { Check, Pause, X, AlertCircle, Clock, Play, Timer, TrendingUp } from 'lucide-react';
import { useState } from "react";
import { WithPermission } from "@/src/features/rbac/ui/WithPermission/WithPermission";
import { ProposalButton } from "@/src/features/proposals/ui/ProposalButton";
import { ProposalStatus } from "@/src/features/proposals/model/types";
import { ProposalBadge } from "@/src/features/proposals/ui/ProposalBadge";

interface ApprovalsListProps {
  approvals: Approval[];
  selectedApproval: Approval | null;
  onSelectApproval: (approval: Approval) => void;
  onHandleAction?: (approval: Approval, action: ApprovalAction) => void;
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  isLoading?: boolean;
}

export function ApprovalsList({
  approvals,
  selectedApproval,
  onSelectApproval,
  currentPage,
  totalPages,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  onHandleAction,
  isLoading
}: ApprovalsListProps) {

  const [filteredApprovals, setFilteredApprovals] = useState(approvals);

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
            <span>{approval.department}</span>
            {approval.requester_name && (
              <>
                <span className="text-muted-foreground/50">•</span>
                <span>{approval.requester_name}</span>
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
              {approval.current_step_name}
            </p>
          )}
        </div>
      )
    },
    {
      key: 'progress',
      label: 'Progress',
      render: (approval: any) => {
        const current = approval.current_step || 0;
        const total = approval.total_steps || 0;
        const progress = total > 0 ? Math.round((current / total) * 100) : 0;

        return (
          <div className="w-24">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Step {current}/{total}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-1.5">
              <div
                className="bg-primary h-1.5 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (approval: any) => {
        const priorityColors: Record<string, string> = {
          high: 'bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400',
          medium: 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400',
          low: 'bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400'
        };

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
        if (!approval.tat_metrics) {
          return (
            <div className="text-xs text-muted-foreground">
              No TAT data
            </div>
          );
        }

        const { total_elapsed_days, days_at_current_stage, sla_status, sla_percentage, target_days } = approval.tat_metrics;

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

        return (
          <div className="space-y-2">
            {/* Total TAT */}
            <div className="flex items-center gap-1">
              <span className="text-xs font-medium">
                {total_elapsed_days.toFixed(1)}d
              </span>
              <span className="text-xs text-muted-foreground">
                / {target_days}d
              </span>
            </div>

            {/* Current Stage Time */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3" />
              <span>{days_at_current_stage.toFixed(1)}d at stage</span>
            </div>

            {/* SLA Status */}
            <div className={cn('flex items-center gap-1', slaColors[sla_status] || slaColors.on_track)}>
              {slaIcons[sla_status] || slaIcons.on_track}
              <span className="text-xs font-medium">
                {sla_percentage.toFixed(0)}% SLA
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
        pageSize={pageSize}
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
              {(approval.status === 'onhold' || approval.status === 'on_hold') && (
                <When condition={shouldShowAction(approval, 'release')}>
                  <Button
                    variant="ghost"
                    title="Release"
                    size="icon"
                    disabled={isLoading}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAction(approval, 'release');
                    }}
                  >
                    <Play className="text-blue-500 hover:text-blue-600" />
                  </Button>
                </When>
              )}

            </div>
          )
        }}
      />
    </>
  );
}