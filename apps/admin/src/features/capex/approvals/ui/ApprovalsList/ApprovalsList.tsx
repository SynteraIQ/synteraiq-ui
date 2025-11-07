'use client';

import { Approval, ApprovalAction } from "@/src/features/capex/approvals/model/types";
import { shouldShowAction } from "@/src/features/capex/approvals/utils/actions";
import { usePermissions } from "@/src/features/shared/compliance/hooks/use-permissions";
import { ProposalStatus } from "@/src/features/capex/proposals/model/types";
import { ProposalBadge } from "@/src/features/capex/proposals/ui/ProposalBadge";
import { ProposalButton } from "@/src/features/capex/proposals/ui/ProposalButton";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { Button, When, linearTokens, LinearTableColumn } from "@synteraiq/design-system";
import { Check, X, Pause, FileText, MessageCircle, Info } from 'lucide-react';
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
}

export function ApprovalsList({
  approvals = [],
  selectedApproval,
  onSelectApproval,
  onHandleAction,
  isLoading,
  onAskAboutApproval,
  showOnlyMyApprovals = true,
  onToggleMyApprovals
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

  const columns: LinearTableColumn<Approval>[] = [
    {
      key: 'proposal_name',
      label: 'Proposal',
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
      key: 'actions',
      label: '',
      className: 'text-right',
      render: (approval: Approval) => {
        return (
          <div className={linearTokens.table.actions.containerVisible}>
            {/* Ask button - for contextual help */}
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onAskAboutApproval?.(approval);
              }}
              title="Ask about this approval"
              className={linearTokens.table.actions.button}
            >
              <MessageCircle className={linearTokens.table.actions.icon} />
            </Button>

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

  return (
    <div className="space-y-3">
      {/* Top Filter Bar (Linear-style) */}
      <div className="flex items-center justify-between gap-3">
        {/* Left: Info + count */}
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
          <p className={linearTokens.text.body.small}>
            {totalCount} {showOnlyMyApprovals ? 'my approvals' : 'approvals'}
          </p>
        </div>

        {/* Right: Toggle */}
        {onToggleMyApprovals && (
          <Button
            variant={showOnlyMyApprovals ? "default" : "outline"}
            size="sm"
            onClick={() => onToggleMyApprovals(!showOnlyMyApprovals)}
            className="h-7 text-xs"
          >
            {showOnlyMyApprovals ? 'My Approvals' : 'All Approvals'}
          </Button>
        )}
      </div>

      {/* Approvals Table */}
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
        <div className="space-y-3">
          {/* Table */}
          <div className="border border-border/40 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border/40">
                <tr>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Proposal</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Amount</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Requested By</th>
                  <th className="text-right px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedApprovals.map((approval) => (
                  <tr 
                    key={approval.id}
                    onClick={() => onSelectApproval(approval)}
                    className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors ${
                      selectedApproval?.id === approval.id ? 'bg-muted/50' : ''
                    }`}
                  >
                    <td className="px-0 py-2">{columns[0]?.render?.(approval)}</td>
                    <td className="px-0 py-2">{columns[1]?.render?.(approval)}</td>
                    <td className="px-0 py-2">{columns[2]?.render?.(approval)}</td>
                    <td className="px-0 py-2">{columns[3]?.render?.(approval)}</td>
                    <td className="px-4 py-3 text-right">{columns[4]?.render?.(approval)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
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
        </div>
      )}
    </div>
  );
}