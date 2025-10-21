'use client';

import { Approval, ApprovalAction } from "@/src/features/approvals/model/types";
import { shouldShowAction } from "@/src/features/approvals/utils/actions";
import { usePermissions } from "@/src/features/compliance/hooks/use-permissions";
import { ProposalStatus } from "@/src/features/proposals/model/types";
import { ProposalBadge } from "@/src/features/proposals/ui/ProposalBadge";
import { ProposalButton } from "@/src/features/proposals/ui/ProposalButton";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { Button, When, linearTokens } from "@synteraiq/design-system";
import { Check, X, Pause, FileText, MessageCircle, Info } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState, useMemo } from 'react';

// Column type definition
interface Column<T> {
  key: string;
  label: string;
  width?: string;
  className?: string;
  render: (item: T) => React.ReactNode;
}

interface ApprovalsListProps {
  approvals: Approval[];
  selectedApproval: Approval | null;
  onSelectApproval: (approval: Approval) => void;
  onHandleAction?: (approval: Approval, action: ApprovalAction) => void;
  isLoading?: boolean;
  onAskAboutApproval?: (approval: Approval) => void;
}

export function ApprovalsList({
  approvals,
  selectedApproval,
  onSelectApproval,
  onHandleAction,
  isLoading,
  onAskAboutApproval
}: ApprovalsListProps) {
  const router = useRouter();
  const { WithPermissions, hasPermissions } = usePermissions();
  
  // Debug logging
  console.log('ApprovalsList received approvals:', approvals?.length, approvals);
  
  // Infinite scroll state (Linear-style)
  const [itemsToShow, setItemsToShow] = useState<number>(50);
  
  // Filter state
  const [timeFilter, setTimeFilter] = useState<string>('30');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Client-side filtering
  const filteredApprovals = useMemo(() => {
    console.log('🔍 Starting filtering - approvals:', approvals?.length);
    let filtered = approvals;
    
    // Time filter
    if (timeFilter !== 'all') {
      const daysAgo = parseInt(timeFilter);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - daysAgo);
      console.log('🔍 Time filter - cutoff date:', cutoff, 'daysAgo:', daysAgo);
      filtered = filtered.filter(a => {
        // Parse DD/MM/YYYY format from backend
        let createdDate = new Date();
        if (a.created_at) {
          const parts = a.created_at.split('/');
          if (parts.length === 3) {
            // Format is DD/MM/YYYY, convert to YYYY-MM-DD for proper parsing
            createdDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
          }
        }
        console.log('🔍 Approval created_at:', a.created_at, 'parsed:', createdDate, 'passes?:', createdDate >= cutoff);
        return createdDate >= cutoff;
      });
      console.log('🔍 After time filter:', filtered.length);
    }
    
    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(a => a.status === statusFilter);
      console.log('🔍 After status filter:', filtered.length);
    }
    
    // Category filter (from proposal_details)
    if (categoryFilter) {
      filtered = filtered.filter(a => a.proposal_details?.category === categoryFilter);
      console.log('🔍 After category filter:', filtered.length);
    }
    
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(a =>
        a.proposal_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.proposal_details?.proposal_no?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.requester_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.department?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      console.log('🔍 After search filter:', filtered.length);
    }
    
    console.log('🔍 Final filtered:', filtered.length, filtered);
    return filtered;
  }, [approvals, timeFilter, statusFilter, categoryFilter, searchQuery]);
  
  // Infinite scroll
  const displayedApprovals = useMemo(() => {
    return filteredApprovals.slice(0, itemsToShow);
  }, [filteredApprovals, itemsToShow]);
  
  const hasMore = displayedApprovals.length < filteredApprovals.length;
  const totalCount = approvals.length;
  const totalFilteredCount = filteredApprovals.length;
  
  // Reset scroll when filters change
  const resetScroll = () => setItemsToShow(50);
  
  // Extract unique values
  const uniqueStatuses = useMemo(() => {
    return Array.from(new Set(approvals.map(a => a.status))).filter(Boolean);
  }, [approvals]);
  
  const uniqueCategories = useMemo(() => {
    return Array.from(new Set(approvals.map(a => a.proposal_details?.category).filter(Boolean)));
  }, [approvals]);
  
  // Format status for display
  const formatStatus = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const handleAction = (approval: Approval, action: ApprovalAction) => {
    onHandleAction?.(approval, action);
  };

  const columns: Column<Approval>[] = [
    {
      key: 'proposal_name',
      label: 'Proposal',
      width: linearTokens.table.widths.primary,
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
      width: linearTokens.table.widths.secondary,
      render: (approval: Approval) => (
        <span className="text-sm font-medium text-foreground">{approval.amount_display}</span>
      )
    },
    {
      key: 'approval_status',
      label: 'Status',
      width: linearTokens.table.widths.small,
      render: (approval: Approval) => (
        <ProposalBadge proposal={approval as any} />
      )
    },
    {
      key: 'requester',
      label: 'Requested By',
      width: linearTokens.table.widths.secondary,
      render: (approval: Approval) => (
        <span className={linearTokens.table.column.text.primary}>
          {approval.requester_name || '—'}
        </span>
      )
    },
    {
      key: 'actions',
      label: '',
      width: '240px',
      className: 'text-right',
      render: (approval: Approval) => (
        <div className={linearTokens.table.actions.containerVisible}>
          {/* Ask button - always visible */}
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
          
          {/* Workflow actions - contextual based on status */}
          {shouldShowAction(approval, 'approve') && hasPermissions(PERMISSIONS.CAPEX_APPROVAL.APPROVE) && (
            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleAction(approval, 'approve');
              }}
              title="Approve"
              className={`${linearTokens.table.prominentActions.primary.base} ${linearTokens.table.prominentActions.colors.approved}`}
            >
              Approve
            </Button>
          )}
          
          {shouldShowAction(approval, 'reject') && hasPermissions(PERMISSIONS.CAPEX_APPROVAL.REJECT) && (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                handleAction(approval, 'reject');
              }}
              title="Reject"
              className="h-7 px-2.5 text-xs font-medium border-red-200 text-red-700 hover:bg-red-50"
            >
              Reject
            </Button>
          )}
          
          {shouldShowAction(approval, 'hold') && hasPermissions(PERMISSIONS.CAPEX_APPROVAL.HOLD) && (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                handleAction(approval, 'hold');
              }}
              title="Hold"
              className="h-7 px-2.5 text-xs font-medium border-amber-200 text-amber-700 hover:bg-amber-50"
            >
              Hold
            </Button>
          )}
        </div>
      )
    }
  ];

  const renderActions = (approval: Approval) => (
    <div className="flex justify-center gap-1 flex-wrap">
      {(shouldShowAction(approval, 'approve') || shouldShowAction(approval, 'reject') || shouldShowAction(approval, 'hold')) && (
        <>
          <When condition={shouldShowAction(approval, 'approve')}>
            <WithPermissions
              requiredPermissions={[PERMISSIONS.CAPEX_APPROVAL.APPROVE]}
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
            </WithPermissions>
          </When>
          <When condition={shouldShowAction(approval, 'reject')}>
            <WithPermissions
              requiredPermissions={[PERMISSIONS.CAPEX_APPROVAL.REJECT]}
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
            </WithPermissions>
          </When>
          <When condition={shouldShowAction(approval, 'hold')}>
            <WithPermissions
              requiredPermissions={[PERMISSIONS.CAPEX_APPROVAL.HOLD]}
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
            </WithPermissions>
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

      {/* Go to Proposal link */}
      <Button
        variant="ghost"
        size="icon"
        onClick={(e) => {
          e.stopPropagation();
          // Navigate to proposals page with the proposal selected
          router.push(`/finance/capex/proposals?view=list-proposals&proposalId=${approval.proposal_id || approval.id}`);
        }}
        title="Go to Proposal"
        className="text-blue-600 hover:text-blue-800"
      >
        <FileText className="h-4 w-4" />
      </Button>

      {/* Ask button for chat context */}
      {onAskAboutApproval && (
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onAskAboutApproval(approval);
          }}
          title="Ask about this approval"
          className="text-primary hover:text-primary/80"
        >
          <MessageCircle className="h-4 w-4" />
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-3">
      {/* Top Filter Bar (Linear-style) */}
      <div className="flex items-center justify-between gap-3">
        {/* Left: Info + count */}
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
          <p className={linearTokens.text.body.small}>
            {totalFilteredCount === totalCount 
              ? `${totalCount} approvals` 
              : `Showing ${totalFilteredCount} of ${totalCount} approvals`}
            {(statusFilter || categoryFilter || timeFilter !== '30' || searchQuery) && (
              <span className="text-primary ml-1">
                • {[statusFilter, categoryFilter, timeFilter !== '30' ? true : null, searchQuery ? true : null].filter(Boolean).length} filter(s) active
              </span>
            )}
          </p>
        </div>
        
        {/* Right: Filters */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors w-48"
          />
          
          {/* Time Filter */}
          <select
            value={timeFilter}
            onChange={(e) => { setTimeFilter(e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="all">All time</option>
          </select>
          
          {/* Status Filter */}
          <select
            value={statusFilter || 'all'}
            onChange={(e) => { setStatusFilter(e.target.value === 'all' ? null : e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <option value="all">All Status</option>
            {uniqueStatuses.map((status) => (
              <option key={status} value={status}>{formatStatus(status)}</option>
            ))}
          </select>
          
          {/* Category Filter */}
          <select
            value={categoryFilter || 'all'}
            onChange={(e) => { setCategoryFilter(e.target.value === 'all' ? null : e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <option value="all">All Categories</option>
            {uniqueCategories.map((category) => (
              <option key={category || 'unknown'} value={category || 'unknown'}>{formatStatus(category || 'unknown')}</option>
            ))}
          </select>
          
          {/* Clear Button */}
          {(statusFilter || categoryFilter || timeFilter !== '30' || searchQuery) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTimeFilter('30');
                setStatusFilter(null);
                setCategoryFilter(null);
                setSearchQuery('');
                resetScroll();
              }}
              className="h-8 text-xs"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Approvals Table */}
      {filteredApprovals.length === 0 ? (
        <div className="p-16 text-center">
          <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className={`${linearTokens.text.body.primary} mb-2`}>
            {searchQuery || statusFilter || categoryFilter ? 'No approvals match your filters' : 'No approvals yet'}
          </h3>
          <p className={linearTokens.text.body.secondary}>
            {searchQuery || statusFilter || categoryFilter 
              ? 'Try adjusting your filters' 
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
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '300px'}}>Proposal</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '140px'}}>Amount</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '120px'}}>Status</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '160px'}}>Requested By</th>
                  <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '240px'}}>Actions</th>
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
                    <td className="px-4 py-3">{columns[0]?.render?.(approval)}</td>
                    <td className="px-4 py-3">{columns[1]?.render?.(approval)}</td>
                    <td className="px-4 py-3">{columns[2]?.render?.(approval)}</td>
                    <td className="px-4 py-3">{columns[3]?.render?.(approval)}</td>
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
                Load more ({filteredApprovals.length - displayedApprovals.length} remaining)
              </Button>
            </div>
          )}
          
          {/* Summary */}
          <div className="flex justify-center">
            <span className={linearTokens.text.body.small}>
              Showing {displayedApprovals.length} of {totalFilteredCount} approvals
            </span>
          </div>
        </div>
      )}
    </div>
  );
}