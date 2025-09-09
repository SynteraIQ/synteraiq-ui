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
import { AlertCircle, Clock, Play, Timer, MessageCircle } from 'lucide-react';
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
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onAskAboutApproval?: (approval: Approval) => void;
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
  isLoading,
  searchQuery,
  onSearchChange,
  onAskAboutApproval
}: ApprovalsListProps) {

  // Feature flag to use dynamic filters from API
  // Set to true to use API-driven filters, false to use static/hardcoded filters
  const USE_DYNAMIC_FILTERS = true; // Change this to false to use old filters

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
            {approval.department && <span>{approval.department}</span>}
            {approval.requester_name && (
              <>
                {approval.department && <span className="text-muted-foreground/50">•</span>}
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
          return <span className="font-medium">{approval.amount_display}</span>;
        
      }
    },
    {
      key: 'approval_status',
      label: 'Status',
      render: (approval: any) => {
        // Show the actual status of the approval/step
        return <ProposalBadge proposal={approval as any} />;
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

        // Use backend-provided tat_display field
        const tatDisplay = approval.tat_display || approval.proposal_details?.tat_display;
        
        if (!tatDisplay) {
          return (
            <div className="text-xs text-muted-foreground">
              —
            </div>
          );
        }

        const isCompleted = approval.status === 'approved' || approval.status === 'rejected';
        
        // Parse the TAT display to determine status color
        let tatDays = 0;
        const dayMatch = tatDisplay.match(/(\d+)d/);
        const hourMatch = tatDisplay.match(/(\d+)h/);
        if (dayMatch) {
          tatDays = parseInt(dayMatch[1]);
        } else if (hourMatch) {
          tatDays = parseInt(hourMatch[1]) / 24;
        }
        
        // Determine status based on days
        const getStatusColor = () => {
          if (tatDays <= 5) return 'text-green-600 dark:text-green-400';
          if (tatDays <= 10) return 'text-amber-600 dark:text-amber-400';
          return 'text-red-600 dark:text-red-400';
        };
        
        const getStatusIcon = () => {
          if (tatDays <= 5) return <Clock className="h-3 w-3" />;
          if (tatDays <= 10) return <AlertCircle className="h-3 w-3" />;
          return <Timer className="h-3 w-3" />;
        };

        return (
          <div className="flex items-center gap-1.5">
            <div className={cn('flex items-center gap-1', getStatusColor())}>
              {getStatusIcon()}
              <span className="text-xs font-medium">
                {tatDisplay}
              </span>
            </div>
            {isCompleted && (
              <span className="text-xs text-muted-foreground">
                (Final)
              </span>
            )}
          </div>
        );
      }
    }
  ];

  const renderTAT = (approval: any) => {
    // Only show TAT for submitted/in-progress approvals
    if (!approval.submitted_at || approval.status === 'draft') {
      return <span className="text-xs text-muted-foreground">—</span>;
    }

    // Use backend-provided tat_display field
    const tatDisplay = approval.tat_display || approval.proposal_details?.tat_display;
    
    if (!tatDisplay) {
      return (
        <div className="text-xs text-muted-foreground">
          —
        </div>
      );
    }

    const isCompleted = approval.status === 'approved' || approval.status === 'rejected';
    
    // Parse the TAT display to determine status color
    let tatDays = 0;
    const dayMatch = tatDisplay.match(/(\d+)d/);
    const hourMatch = tatDisplay.match(/(\d+)h/);
    if (dayMatch) {
      tatDays = parseInt(dayMatch[1]);
    } else if (hourMatch) {
      tatDays = parseInt(hourMatch[1]) / 24;
    }
    
    // Determine status based on days
    const getStatusColor = () => {
      if (tatDays <= 5) return 'text-green-600 dark:text-green-400';
      if (tatDays <= 10) return 'text-amber-600 dark:text-amber-400';
      return 'text-red-600 dark:text-red-400';
    };
    
    const getStatusIcon = () => {
      if (tatDays <= 5) return <Clock className="h-3 w-3" />;
      if (tatDays <= 10) return <AlertCircle className="h-3 w-3" />;
      return <Timer className="h-3 w-3" />;
    };

    return (
      <div className="flex items-center gap-1.5">
        <div className={cn('flex items-center gap-1', getStatusColor())}>
          {getStatusIcon()}
          <span className="text-xs font-medium">
            {tatDisplay}
          </span>
        </div>
        {isCompleted && (
          <span className="text-xs text-muted-foreground">
            (Final)
          </span>
        )}
      </div>
    );
  };

  const renderActions = (approval: Approval) => (
    <div className="flex justify-center gap-1 flex-wrap">
      {(shouldShowAction(approval, 'approve') || shouldShowAction(approval, 'reject') || shouldShowAction(approval, 'hold')) && (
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
      {shouldShowAction(approval, 'release') && (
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
      
      {/* Ask button for chat context */}
      {onAskAboutApproval && (
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onAskAboutApproval(approval);
          }}
          title={`Ask about this approval${((approval as any).attachment_count || approval.proposal_details?.attachment_count) ? ` (${(approval as any).attachment_count || approval.proposal_details?.attachment_count} attachments)` : ''}`}
          className="text-primary hover:text-primary/80 relative"
        >
          <MessageCircle className="h-4 w-4" />
          {(() => {
            const attachmentCount = (approval as any).attachment_count || approval.proposal_details?.attachment_count;
            if (attachmentCount && attachmentCount > 0) {
              return (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[9px] rounded-full h-3.5 w-3.5 flex items-center justify-center font-semibold">
                  {attachmentCount}
                </span>
              );
            }
            return null;
          })()}
        </Button>
      )}
    </div>
  );

  return (
    <>
      {USE_DYNAMIC_FILTERS ? (
        <ApprovalsListFilterDynamic
          approvals={approvals}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />
      ) : (
        <ApprovalsListFilter
          approvals={approvals}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />
      )}
      
      {/* Mobile: Cards View */}
      <div className="block sm:hidden space-y-3">
        {approvals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No approvals found
          </div>
        ) : (
          approvals.map((approval) => (
            <div
              key={approval.id}
              className={cn(
                "p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md",
                selectedApproval?.id === approval.id 
                  ? "border-primary bg-primary/5 shadow-sm" 
                  : "border-border bg-card hover:border-border/60"
              )}
              onClick={() => onSelectApproval(approval)}
            >
              {/* Header: Proposal Name and Status */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm leading-tight mb-1 truncate">
                    {approval.proposal_name}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {approval.department && <span>{approval.department}</span>}
                    {approval.requester_name && (
                      <>
                        {approval.department && <span className="text-muted-foreground/50">•</span>}
                        <span>{approval.requester_name}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <ProposalBadge proposal={approval as any} />
                </div>
              </div>

              {/* Content Grid */}
              <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Amount</div>
                  <div className="font-medium">
                    {approval.amount_display}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">TAT</div>
                  <div>{renderTAT(approval)}</div>
                </div>
                {approval.current_step_name && (
                  <div className="col-span-2">
                    <div className="text-xs text-muted-foreground mb-1">Current Step</div>
                    <div className="text-xs">{approval.current_step_name}</div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-1 pt-2 border-t">
                {renderActions(approval)}
              </div>
            </div>
          ))
        )}
        
        {/* Mobile Pagination */}
        {totalPages && totalPages > 1 && (
          <div className="flex items-center justify-between pt-4">
            <div className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => onPageChange?.(currentPage! - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => onPageChange?.(currentPage! + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop: Table View */}
      <div className="hidden sm:block">
        <DataTable
          data={approvals}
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
            render: renderActions
          }}
        />
      </div>
    </>
  );
}