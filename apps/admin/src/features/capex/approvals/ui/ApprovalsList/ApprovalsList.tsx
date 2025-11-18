'use client';

import { Approval, ApprovalAction } from "@/src/features/capex/approvals/model/types";
import { shouldShowAction } from "@/src/features/capex/approvals/utils/actions";
import { usePermissions } from "@/src/features/shared/compliance/hooks/use-permissions";
import { ProposalStatus } from "@/src/features/capex/proposals/model/types";
import { ProposalBadge } from "@/src/features/capex/proposals/ui/ProposalBadge";
import { ProposalButton } from "@/src/features/capex/proposals/ui/ProposalButton";
import { AttachmentIconDropdown } from "@/src/features/capex/proposals/ui/AttachmentIconDropdown/AttachmentIconDropdown";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { Button, When, linearTokens, LinearTable, LinearTableColumn } from "@synteraiq/design-system";
import type { RowChatContext } from "@synteraiq/design-system";
import { Check, X, Pause, FileText, Info } from 'lucide-react';
import { downloadProposalAttachments } from '@/src/shared/utils/proposal-download-utils';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import React, { useState, useMemo } from 'react';

interface ApprovalsListProps {
  approvals?: Approval[];
  selectedApproval: Approval | null;
  onSelectApproval: (approval: Approval) => void;
  onHandleAction?: (approval: Approval, action: ApprovalAction) => void;
  isLoading?: boolean;
  onAskAboutApproval?: (approval: Approval) => void;
  showOnlyMyApprovals?: boolean;
  onToggleMyApprovals?: (show: boolean) => void;
  additionalActions?: React.ReactNode;
}

export function ApprovalsList({
  approvals = [],
  selectedApproval,
  onSelectApproval,
  onHandleAction,
  isLoading,
  onAskAboutApproval,
  showOnlyMyApprovals = true,
  onToggleMyApprovals,
  additionalActions
}: ApprovalsListProps) {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { WithPermissions, hasPermissions } = usePermissions();

  // Extract route params
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string;

  // Ensure approvals is always an array
  const safeApprovals = Array.isArray(approvals) ? approvals : [];

  // Infinite scroll state (Linear-style)
  const [itemsToShow, setItemsToShow] = useState<number>(50);

  // Infinite scroll
  const displayedApprovals = useMemo(() => {
    return safeApprovals.slice(0, itemsToShow);
  }, [safeApprovals, itemsToShow]);

  const hasMore = displayedApprovals.length < safeApprovals.length;
  const totalCount = safeApprovals.length;

  const handleAction = (approval: Approval, action: ApprovalAction) => {
    onHandleAction?.(approval, action);
  };

  const buildApprovalRowChatContext = (approval: Approval): RowChatContext | null => {
    const contextId = approval.id || approval.approval_id || approval.proposal_id;
    if (!contextId) {
      return null;
    }

    const statusLabel = approval.approval_status_display || approval.approval_status || approval.status;
    const subtitle = [approval.queue_name || approval.stage_name, statusLabel].filter(Boolean).join(" • ") || undefined;

    return {
      contextType: "approval",
      contextId: String(contextId),
      title: approval.proposal_name || `Approval ${contextId}`,
      subtitle,
      metadata: {
        approval_id: approval.id,
        proposal_id: approval.proposal_id,
        status: statusLabel,
        amount: approval.amount_display,
        department: approval.department,
        requester: approval.requester_name,
        queue: approval.queue_name,
      },
    };
  };

  const columns: LinearTableColumn<Approval>[] = [
    {
      key: 'proposal_name',
      label: 'Proposal',
      truncate: true,
      maxWidth: 'max-w-sm',
      getTooltip: (approval: Approval) => approval.proposal_name,
      render: (approval: Approval) => (
        <div className={linearTokens.table.column.iconText.textContainer}>
          <p className={linearTokens.table.column.iconText.primary}>{approval.proposal_name}</p>
          <p className={linearTokens.table.column.iconText.secondary}>
            {approval.proposal_details?.proposal_no || 'No ID'} • {approval.department || 'No Dept'}
          </p>
        </div>
      )
    },
    {
      key: 'requested',
      label: 'Amount',
      render: (approval: Approval) => (
        <span className="text-sm font-medium text-foreground">{approval.amount_display}</span>
      )
    },
    {
      key: 'approval_status',
      label: 'Status',
      render: (approval: Approval) => (
        <ProposalBadge proposal={approval as any} />
      )
    },
    {
      key: 'requester',
      label: 'Requested By',
      render: (approval: Approval) => (
        <span className={linearTokens.table.column.text.primary}>
          {approval.requester_name || '—'}
        </span>
      )
    },
    {
      key: 'attachments',
      label: '',
      className: 'w-12 text-center',
      render: (approval: Approval) => {
        // Approvals use proposal attachments via proposal_id
        const proposalId = approval.proposal_id || approval.id;
        const attachmentCount = approval.attachment_count || 
                                approval.proposal_details?.attachment_count || 
                                (approval.proposal_details?.attachments?.length || 0);
        
        if (!proposalId || attachmentCount === 0) return null;
        
        return (
          <AttachmentIconDropdown
            attachmentCount={attachmentCount}
            proposalId={proposalId}
            playbookSlug={playbookSlug || 'capex'}
            onViewAll={() => {
              // Navigate to sidebar by selecting approval
              onSelectApproval(approval);
            }}
            onDownloadAll={() => {
              // Download all attachments as ZIP (using proposal_id)
              downloadProposalAttachments(proposalId, playbookSlug || 'capex');
            }}
          />
        );
      }
    },
    {
      key: 'actions',
      label: '',
      className: 'text-right',
      render: (approval: Approval) => {
        return (
          <div className={linearTokens.table.actions.containerVisible}>
            {/* Go to Proposal button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                const proposalId = approval.proposal_id || approval.id;
                if (slug && playbookSlug) {
                  router.push(`/${slug}/playbooks/${playbookSlug}/proposals?view=list-proposals&proposalId=${proposalId}`);
                }
              }}
              title="Go to Proposal"
              className={linearTokens.table.actions.button}
            >
              <FileText className={linearTokens.table.actions.icon} />
            </Button>
          </div>
        );
      }
    }
  ];

  // Prepare header actions
  const headerActionsContent = (
    <>
      {/* Toggle Button */}
      {onToggleMyApprovals && (
        <Button
          variant={showOnlyMyApprovals ? "default" : "outline"}
          size="sm"
          onClick={() => onToggleMyApprovals(!showOnlyMyApprovals)}
          className="h-7 px-2 text-xs"
        >
          {showOnlyMyApprovals ? 'My Approvals' : 'All Approvals'}
        </Button>
      )}
      {/* Additional Actions */}
      {additionalActions}
    </>
  );

  return (
    <div className="space-y-3">
      {/* Empty State */}
      {safeApprovals.length === 0 ? (
        <div className="p-16 text-center">
          <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className={`${linearTokens.text.body.primary} mb-2`}>
            {showOnlyMyApprovals ? 'No approvals assigned to you' : 'No approvals yet'}
          </h3>
          <p className={linearTokens.text.body.secondary}>
            {showOnlyMyApprovals
              ? 'You have no pending approvals at this time'
              : 'Approvals will appear here when proposals are submitted'}
          </p>
        </div>
      ) : (
        <>
          {/* Approvals Table */}
          <LinearTable
            data={displayedApprovals}
            columns={columns}
            itemName="approvals"
            onRowClick={onSelectApproval}
            selectedItem={selectedApproval}
            getItemId={(approval) => approval.id}
            headerActions={(additionalActions || onToggleMyApprovals) ? headerActionsContent : undefined}
            rowChat={{
              title: 'Chat about this approval',
              getContext: (approval) => buildApprovalRowChatContext(approval),
              onOpen: onAskAboutApproval
                ? (approval) => {
                    onAskAboutApproval(approval);
                  }
                : undefined,
            }}
          />

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center py-4">
              <Button
                variant="outline"
                onClick={() => setItemsToShow(prev => prev + 50)}
                className="h-9 text-sm"
              >
                Load more ({safeApprovals.length - displayedApprovals.length} remaining)
              </Button>
            </div>
          )}

          {/* Summary */}
          <div className="flex justify-center">
            <span className={linearTokens.text.body.small}>
              Showing {displayedApprovals.length} of {totalCount} approvals
            </span>
          </div>
        </>
      )}
    </div>
  );
}