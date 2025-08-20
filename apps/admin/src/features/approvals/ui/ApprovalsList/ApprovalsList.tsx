'use client';

import { Approval } from "@/src/features/approvals/model/types";
import { Button, cn, Column, DataTable, formatCurrency, StatusBadge, When } from "@synteraiq/design-system";
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";
import { Check, Eye, Pause, X } from 'lucide-react';
import { ApprovalsListFilter } from "@/src/features/approvals/ui/ApprovalsList/ApprovalsListFilters/ApprovalsListFilter";
import { useState } from "react";
import { getPendingDaysColor } from "@/src/features/approvals/utils/colors";
import Link from "next/link";
import { ApprovalAction } from "@/src/features/approvals/model/types";
import { shouldShowAction } from "@/src/features/approvals/utils/actions";

interface ApprovalsListProps {
  approvals: Approval[];
  selectedApproval: Approval | null;
  onSelectApproval: (approval: Approval) => void;
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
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
  onPageSizeChange
}: ApprovalsListProps) {

  const [filteredApprovals, setFilteredApprovals] = useState(approvals);

  const onFilterApprovals = (filteredApprovals: Approval[]) => {
    setFilteredApprovals(filteredApprovals);
  };

  const handleAction = (approval: Approval, action: ApprovalAction) => {

  };

  const columns: Column<Approval>[] = [
    {
      key: 'approval_id',
      label: 'ID',
      render: (approval) => (
        <p className="font-semibold text-gray-900">{approval.id}</p>
      )
    },
    {
      key: 'project_name',
      label: 'Project Name',
      render: (approval) => (
        <p className="font-medium text-gray-900">{approval.project_name}</p>
      )
    },
    {
      key: 'department',
      label: 'Department',
      render: (approval) => (
        <p className="font-medium text-gray-900">{approval.department}</p>
      )
    },
    {
      key: 'requested',
      label: 'Requested',
      render: (approval) => (
        <p className="font-medium text-gray-900">{approval.amount}</p>
      )
    },
    {
      key: 'available',
      label: 'Available',
      render: (approval) => (
        <p className="font-medium text-gray-900">{approval.budget_available}</p>
      )
    },
    {
      key: 'approval_status',
      label: 'Status',

      render: (approval) => (
        <StatusBadge status={approval.status as Status} />
      )
    },
    {
      key: 'days_pending',
      label: 'Days Pending',
      render: (approval) => (
        <p className={cn("font-medium", getPendingDaysColor(approval.days_pending))}>{approval.days_pending}d</p>
      )
    },
    {
      key: 'stage',
      label: 'Stage',

      render: (approval) => (
        <p className="text-muted-foreground truncate text-xs">{approval.current_stage}</p>
      )
    }
  ];

  return (
    <>
      <ApprovalsListFilter approvals={approvals} onFilterApprovals={onFilterApprovals} />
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
            <div className="flex justify-center gap-2 flex-wrap">
              {(approval.status === 'pending_approval' || approval.status === 'submitted' || approval.status === 'on_hold') && (
                <>
                  <When condition={shouldShowAction(approval, 'approve')}>
                    <Button
                      variant="ghost"
                      title="Approve"
                      size="icon"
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
              <Link href={`/approvals/${approval.id}`}>
                <Button
                  title="View"
                  variant="ghost"
                  size="icon"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Eye className="text-blue-500 hover:text-blue-600" />
                </Button>
              </Link>
            </div>
          )
        }}
      />
    </>
  );
}