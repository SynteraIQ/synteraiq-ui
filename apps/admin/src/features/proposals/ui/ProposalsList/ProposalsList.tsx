'use client';

import { Proposal, ProposalStatus } from "@/src/features/proposals/model/types";
import { Button, useChat, linearTokens, LinearTableColumn, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@synteraiq/design-system";
import { Edit2, FileSignature, MessageCircle, Info, FileText, MoreVertical, Trash2 } from 'lucide-react';
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { ProposalBadge } from "../ProposalBadge";
import { toast } from "sonner";
import { useMutateDeleteProposal } from "../../api/useMutateDeleteProposal";

interface ProposalsListProps {
  proposals: Proposal[];
  selectedProposal: Proposal | null;
  onSelectProposal: (proposal: Proposal) => void;
  isLoading?: boolean;
  actions?: (proposal: Proposal) => React.ReactNode;
  onAskAboutProposal?: (proposal: Proposal) => void;
}

export function ProposalsList({
  proposals,
  selectedProposal,
  onSelectProposal,
  actions,
  onAskAboutProposal
}: ProposalsListProps) {

  const router = useRouter();
  const { sendMessage, setIsOpen, setIsFloating } = useChat();
  const deleteMutation = useMutateDeleteProposal();
  
  // Infinite scroll state (Linear-style)
  const [itemsToShow, setItemsToShow] = useState<number>(50);
  
  // Filter state
  const [timeFilter, setTimeFilter] = useState<string>('30'); // Last 30 days default
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Client-side filtering (Linear-style)
  const filteredProposals = React.useMemo(() => {
    let filtered = proposals || [];
    
    // Time filter
    if (timeFilter !== 'all') {
      const daysAgo = parseInt(timeFilter);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - daysAgo);
      filtered = filtered.filter(p => {
        const createdDate = p.created_at ? new Date(p.created_at) : new Date();
        return createdDate >= cutoff;
      });
    }
    
    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(p => p.status === statusFilter);
    }
    
    // Category filter
    if (categoryFilter) {
      filtered = filtered.filter(p => p.category === categoryFilter);
    }
    
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.proposal_no?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.submitter_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.department_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filtered;
  }, [proposals, timeFilter, statusFilter, categoryFilter, searchQuery]);
  
  // Infinite scroll
  const displayedProposals = React.useMemo(() => {
    return filteredProposals.slice(0, itemsToShow);
  }, [filteredProposals, itemsToShow]);
  
  const hasMore = displayedProposals.length < filteredProposals.length;
  const totalCount = proposals.length;
  const totalFilteredCount = filteredProposals.length;
  
  // Reset scroll when filters change
  const resetScroll = () => setItemsToShow(50);
  
  // Extract unique values for filters
  const uniqueStatuses = React.useMemo(() => {
    return Array.from(new Set(proposals.map(p => p.status))).filter(Boolean);
  }, [proposals]);
  
  const uniqueCategories = React.useMemo(() => {
    return Array.from(new Set(proposals.map(p => p.category))).filter(Boolean);
  }, [proposals]);

  const handleNavigateToApproval = (proposalId: string) => {
    // Get playbook_id from current URL to preserve it
    const params = new URLSearchParams(window.location.search);
    const playbookId = params.get('playbook_id');
    const playbookVersion = params.get('playbook_version');
    
    // Build URL with only playbook params (no view or proposalId)
    const queryParams = new URLSearchParams();
    if (playbookId) {
      queryParams.set('playbook_id', playbookId);
      if (playbookVersion) {
        queryParams.set('playbook_version', playbookVersion);
      }
    }
    
    // Navigate to approvals page - the ApprovalIQ context will handle selection
    router.push(`/finance/capex/approvals${queryParams.toString() ? `?${queryParams.toString()}` : ''}`);
  };

  const handleDeleteProposal = async (proposalId: string, proposalName: string) => {
    if (!confirm(`Are you sure you want to delete "${proposalName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteMutation.mutateAsync({ proposalId });
      toast.success('Proposal deleted successfully');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      toast.error('Failed to delete proposal', {
        description: errorMessage
      });
    }
  };

  const handleNavigateToEditProposal = (proposalId: string) => {
    console.log('[ProposalsList] Navigating to edit proposal:', proposalId);
    const currentParams = new URLSearchParams(window.location.search);
    const playbookId = currentParams.get('playbook_id');
    const url = playbookId 
      ? `/finance/capex/proposals?view=edit-proposal&proposalId=${proposalId}&playbook_id=${playbookId}`
      : `/finance/capex/proposals?view=edit-proposal&proposalId=${proposalId}`;
    console.log('[ProposalsList] Navigation URL:', url);
    router.push(url);
  };

  const handleAskAboutProposal = async (proposal: Proposal) => {
    if (onAskAboutProposal) {
      onAskAboutProposal(proposal);
      return;
    }

    const proposalContext = `Tell me about proposal "${proposal.name}" (${proposal.proposal_no}). Status: ${proposal.status_display || proposal.status}, Budget: ${proposal.amount_display || proposal.budgetDisplay || 'N/A'}, Department: ${proposal.department_name || 'N/A'}`;

    try {
      setIsOpen(true);
      setIsFloating(false);
      setTimeout(() => sendMessage(proposalContext), 100);
    } catch (error) {
      console.error('Error opening chat:', error);
      const fallbackText = `Proposal: ${proposal.name}\nNo: ${proposal.proposal_no}\nStatus: ${proposal.status_display || proposal.status}\nBudget: ${proposal.amount_display || 'N/A'}`;
      navigator.clipboard.writeText(fallbackText);
      alert('Proposal context copied to clipboard.');
    }
  };
  
  // Format status for display
  const formatStatus = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const columns: LinearTableColumn<Proposal>[] = [
    {
      key: 'name',
      label: 'Proposal',
      render: (proposal: Proposal) => (
        <div className={linearTokens.table.column.iconText.textContainer}>
          <p className={linearTokens.table.column.iconText.primary}>{proposal.name}</p>
          <p className={linearTokens.table.column.iconText.secondary}>
            {proposal.proposal_no || 'No ID'} • {proposal.department_name || 'No Dept'}
          </p>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (proposal: Proposal) => (
        <span className="text-sm font-medium text-foreground">
          {proposal.amount_display || proposal.amountDisplay || proposal.budgetDisplay || '₹0'}
        </span>
      )
    },
    {
      key: 'approval_status',
      label: 'Status',
      render: (proposal: Proposal) => (
        <ProposalBadge proposal={proposal} />
      )
    },
    {
      key: 'submitter',
      label: 'Requested By',
      render: (proposal: Proposal) => (
        <span className={linearTokens.table.column.text.primary}>
          {proposal.submitted_by_name || proposal.submitter_name || '—'}
        </span>
      )
    },
    {
      key: 'actions',
      label: '',
      className: 'text-right',
      render: (proposal: Proposal) => renderActions(proposal)
    }
  ];

  const renderActions = (proposal: Proposal) => {
    // Determine action color based on status
    const getActionColor = () => {
      if (proposal.status === ProposalStatus.PENDING_APPROVAL || proposal.status === ProposalStatus.SUBMITTED) {
        return linearTokens.table.prominentActions.colors.urgent;
      }
      if (proposal.status === ProposalStatus.DRAFT) {
        return linearTokens.table.prominentActions.colors.draft;
      }
      if (proposal.status === ProposalStatus.APPROVED) {
        return linearTokens.table.prominentActions.colors.approved;
      }
      return linearTokens.table.prominentActions.colors.info;
    };

    // Determine primary action based on status
    const getPrimaryAction = () => {
      if (proposal.status === ProposalStatus.PENDING_APPROVAL || proposal.status === ProposalStatus.SUBMITTED) {
        return (
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleNavigateToApproval(proposal.id);
            }}
            title="Review approval"
            className={`${linearTokens.table.prominentActions.primary.base} ${getActionColor()}`}
          >
            <FileSignature className={linearTokens.table.prominentActions.primary.icon} />
            Review
          </Button>
        );
      }
      if (proposal.status === ProposalStatus.DRAFT) {
        return (
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleNavigateToEditProposal(proposal.id);
            }}
            title="Edit proposal"
            className={`${linearTokens.table.prominentActions.primary.base} ${getActionColor()}`}
          >
            <Edit2 className={linearTokens.table.prominentActions.primary.icon} />
            Edit
          </Button>
        );
      }
      return null;
    };

    return (
      <div className={linearTokens.table.actions.containerVisible}>
        {/* Ask button - always visible */}
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleAskAboutProposal(proposal);
          }}
          title="Ask about this proposal"
          className={linearTokens.table.actions.button}
        >
          <MessageCircle className={linearTokens.table.actions.icon} />
        </Button>
        {/* Primary action - contextual, always visible */}
        {getPrimaryAction()}
        {/* Three-dot menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => e.stopPropagation()}
              title="More actions"
              className={linearTokens.table.actions.button}
            >
              <MoreVertical className={linearTokens.table.actions.icon} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteProposal(proposal.id, proposal.name);
              }}
              className="text-red-600 focus:text-red-600"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Top Filter Bar (Linear-style) */}
      <div className="flex items-center justify-between gap-3">
        {/* Left: Info + count */}
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
          <p className={linearTokens.text.body.small}>
            {totalFilteredCount === totalCount 
              ? `${totalCount} proposals` 
              : `Showing ${totalFilteredCount} of ${totalCount} proposals`}
            {(statusFilter || categoryFilter || timeFilter !== '30' || searchQuery) && (
              <span className="text-primary ml-1">
                • {[statusFilter, categoryFilter, timeFilter !== '30' ? true : null, searchQuery ? true : null].filter(Boolean).length} filter(s) active
              </span>
            )}
          </p>
        </div>
        
        {/* Right: Filters */}
        <div className="flex items-center gap-2">
          {/* Search Input */}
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
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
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
              <option key={category} value={category}>
                {formatStatus(category)}
              </option>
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

      {/* Proposals Table (Linear-style infinite scroll) */}
      {filteredProposals.length === 0 ? (
        <div className="p-16 text-center">
          <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className={`${linearTokens.text.body.primary} mb-2`}>
            {searchQuery || statusFilter || categoryFilter ? 'No proposals match your filters' : 'No proposals yet'}
          </h3>
          <p className={linearTokens.text.body.secondary}>
            {searchQuery || statusFilter || categoryFilter 
              ? 'Try adjusting your filters or clearing them' 
              : 'Create your first proposal to get started'}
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
                {displayedProposals.map((proposal) => (
                  <tr 
                    key={proposal.id || `proposal-${proposal.proposal_no || 'unknown'}`}
                    onClick={() => onSelectProposal(proposal)}
                    className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors ${
                      selectedProposal?.id === proposal.id ? 'bg-muted/50' : ''
                    }`}
                  >
                    {/* Proposal Name */}
                    <td className="px-0 py-2">
                      {columns[0]?.render?.(proposal)}
                    </td>
                    
                    {/* Amount */}
                    <td className="px-0 py-2">
                      {columns[1]?.render?.(proposal)}
                    </td>
                    
                    {/* Status */}
                    <td className="px-0 py-2">
                      {columns[2]?.render?.(proposal)}
                    </td>
                    
                    {/* Requested By */}
                    <td className="px-0 py-2">
                      {columns[3]?.render?.(proposal)}
                    </td>
                    
                    {/* Actions */}
                    <td className="px-0 py-2 text-right">
                      {columns[4]?.render?.(proposal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Load More Button (Linear-style) */}
          {hasMore && (
            <div className="flex justify-center py-4">
              <Button
                variant="outline"
                onClick={() => setItemsToShow(prev => prev + 50)}
                className="h-9 text-sm"
              >
                Load more ({filteredProposals.length - displayedProposals.length} remaining)
              </Button>
            </div>
          )}
          
          {/* Summary */}
          <div className="flex justify-center">
            <span className={linearTokens.text.body.small}>
              Showing {displayedProposals.length} of {totalFilteredCount} proposals
            </span>
          </div>
        </div>
      )}
    </div>
  );
}