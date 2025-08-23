'use client';

import { Approval, ApprovalAction } from "@/src/features/approvals/model/types";
import { ApprovalsListFilter, ApprovalsListFilterDynamic } from "@/src/features/approvals/ui/ApprovalsList/ApprovalsListFilters";
import { shouldShowAction } from "@/src/features/approvals/utils/actions";
import { getPendingDaysColor } from "@/src/features/approvals/utils/colors";
import { Button, cn, Column, DataTable, formatCurrency, StatusBadge, When } from "@synteraiq/design-system";
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";
import { Check, Pause, X } from 'lucide-react';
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
      render: (approval) => approval.id
    },
    {
      key: 'project_name',
      label: 'Project Name',
      render: (approval) => approval.project_name
    },
    {
      key: 'department',
      label: 'Department',
      render: (approval) => approval.department
    },
    {
      key: 'requested',
      label: 'Requested',
      render: (approval) => formatCurrency(approval.amount)
    },
    {
      key: 'available',
      label: 'Available',
      render: (approval) => formatCurrency(approval.budget_available)
    },
    {
      key: 'approval_status',
      label: 'Status',
      render: (approval) => <StatusBadge status={approval.status as Status} />
    },
    {
      key: 'days_pending',
      label: 'Days Pending',
      render: (approval) => (
        <When condition={!!approval.days_pending}>
          <p className={cn("font-medium", getPendingDaysColor(approval.days_pending))}>{approval.days_pending}d</p>
        </When>
      )

    },
    {
      key: 'stage',
      label: 'Stage',

      render: (approval) => approval.current_stage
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