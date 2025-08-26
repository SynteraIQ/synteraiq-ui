'use client';

import { Approval, ApprovalAction } from "@/src/features/approvals/model/types";
import { ApprovalsListFilter, ApprovalsListFilterDynamic } from "@/src/features/approvals/ui/ApprovalsList/ApprovalsListFilters";
import { AmountWithThreshold } from "@/src/features/approvals/ui/AmountWithThreshold/AmountWithThreshold";
import { shouldShowAction } from "@/src/features/approvals/utils/actions";
import { getPendingDaysColor } from "@/src/features/approvals/utils/colors";
import { Button, cn, Column, DataTable, formatCurrency, StatusBadge, When, Badge } from "@synteraiq/design-system";
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";
import { Check, Pause, X, AlertCircle, Clock } from 'lucide-react';
import { useState } from "react";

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
      key: 'approval_id',
      label: 'ID',
      render: (approval) => (
        <span className="text-xs font-mono">{approval.id.slice(0, 8)}</span>
      )
    },
    {
      key: 'project_name',
      label: 'Project Name',
      render: (approval) => (
        <div>
          <p className="font-medium">{approval.proposal_name || approval.project_name}</p>
          {approval.department && (
            <p className="text-xs text-gray-500">{approval.department}</p>
          )}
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
        <div className="flex flex-col gap-1">
          <StatusBadge status={approval.status as Status} />
          {approval.status_context && approval.status_context !== approval.status_display && (
            <span className="text-xs text-gray-500">{approval.status_context}</span>
          )}
        </div>
      )
    },
    {
      key: 'urgency',
      label: 'Urgency',
      render: (approval: any) => {
        if (!approval.time_remaining_display) {
          return <span className="text-xs text-gray-400">-</span>;
        }
        
        const urgencyColors: Record<string, string> = {
          overdue: 'text-red-600 bg-red-50',
          critical: 'text-orange-600 bg-orange-50',
          warning: 'text-yellow-600 bg-yellow-50',
          normal: 'text-gray-600 bg-gray-50'
        };
        
        const urgencyIcons: Record<string, React.ReactNode> = {
          overdue: <AlertCircle className="w-3 h-3" />,
          critical: <AlertCircle className="w-3 h-3" />,
          warning: <Clock className="w-3 h-3" />,
          normal: <Clock className="w-3 h-3" />
        };
        
        return (
          <div className={cn(
            "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
            urgencyColors[approval.urgency] || urgencyColors.normal
          )}>
            {urgencyIcons[approval.urgency] || urgencyIcons.normal}
            <span>{approval.time_remaining_display}</span>
          </div>
        );
      }
    },
    {
      key: 'progress',
      label: 'Progress',
      render: (approval: any) => {
        const progress = approval.progress_percentage || 0;
        const completed = approval.approvers_completed || 0;
        const required = approval.required_approvers || 0;
        
        return (
          <div className="w-24">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>{completed}/{required}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className="bg-blue-500 h-1.5 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      key: 'next_approver',
      label: 'Next Approver',
      render: (approval: any) => (
        <span className="text-sm">
          {approval.next_approver || 
           (approval.approval_hierarchy && approval.approval_hierarchy[approval.current_step - 1]?.name) ||
           '-'}
        </span>
      )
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
                    <Button
                      variant="ghost"
                      title="Approve"
                      size="icon"
                      disabled={isLoading}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction(approval, 'approve');
                      }}
                    >
                      <Check className="text-green-500 hover:text-green-600" />

                    </Button>
                  </When>
                  <When condition={shouldShowAction(approval, 'reject')}>
                    <Button
                      variant="ghost"
                      title="Reject"
                      size="icon"
                      disabled={isLoading}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction(approval, 'reject');
                      }}
                    >
                      <X className="text-red-500 hover:text-red-600" />
                    </Button>
                  </When>
                  <When condition={shouldShowAction(approval, 'hold')}>
                    <Button
                      variant="ghost"
                      title="Hold"
                      size="icon"
                      disabled={isLoading}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction(approval, 'hold');
                      }}
                    >
                      <Pause className="text-yellow-500 hover:text-yellow-600" />
                    </Button>
                  </When>
                </>
              )}

            </div>
          )
        }}
      />
    </>
  );
}