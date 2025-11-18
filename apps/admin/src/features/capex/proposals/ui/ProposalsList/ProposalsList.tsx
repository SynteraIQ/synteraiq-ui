'use client';

import { Proposal, ProposalStatus } from "@/src/features/capex/proposals/model/types";
import { Button, useChat, linearTokens, LinearTable, LinearTableColumn, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import type { RowChatContext } from "@synteraiq/design-system";
import { Edit2, FileSignature, FileText, MoreVertical, Trash2, Search, X } from 'lucide-react';
import { useRouter, useParams } from "next/navigation";
import React, { useState, useMemo, useCallback } from "react";
import { ProposalBadge } from "../ProposalBadge";
import { toast } from "sonner";
import { useMutateDeleteProposal } from "../../api/useMutateDeleteProposal";
import { useCurrencySymbol } from '@/src/shared/hooks/useAccountSettings';
import { AttachmentIconDropdown } from "../AttachmentIconDropdown/AttachmentIconDropdown";
import { downloadProposalAttachments } from '@/src/shared/utils/proposal-download-utils';

interface ProposalsListProps {
  proposals?: Proposal[];
  selectedProposal: Proposal | null;
  onSelectProposal: (proposal: Proposal) => void;
  isLoading?: boolean;
  actions?: (proposal: Proposal) => React.ReactNode;
  onAskAboutProposal?: (proposal: Proposal) => void;
  onEditProposal?: (proposalId: string) => void;
  additionalActions?: React.ReactNode;
}

export function ProposalsList({
  proposals = [],
  selectedProposal,
  onSelectProposal,
  actions,
  onAskAboutProposal,
  onEditProposal,
  additionalActions
}: ProposalsListProps) {

  const currencySymbol = useCurrencySymbol();
  const router = useRouter();
  const params = useParams();
  const { sendMessage, setIsOpen, setIsFloating } = useChat();
  const deleteMutation = useMutateDeleteProposal();

  // Extract route params
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string;

  // Ensure proposals is always an array
  const safeProposals = Array.isArray(proposals) ? proposals : [];

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [crossUtilFilter, setCrossUtilFilter] = useState<string>('all');

  // Infinite scroll state (Linear-style)
  const [itemsToShow, setItemsToShow] = useState<number>(50);

  // Extract unique filter values from proposals
  const filterOptions = useMemo(() => {
    const departments = new Set<string>();
    const statuses = new Set<string>();
    const priorities = new Set<string>();
    const categories = new Set<string>();
    const crossUtilTypes = new Set<string>();

    safeProposals.forEach(proposal => {
      if (proposal.department_name || proposal.department) {
        departments.add(proposal.department_name || proposal.department || '');
      }
      if (proposal.status) {
        statuses.add(proposal.status);
      }
      if (proposal.priority) {
        priorities.add(proposal.priority);
      }
      if (proposal.category) {
        categories.add(proposal.category);
      }
      if (proposal.cross_util_type && proposal.cross_util_type !== 'none') {
        crossUtilTypes.add(proposal.cross_util_type);
      }
    });

    return {
      departments: Array.from(departments).sort(),
      statuses: Array.from(statuses).sort(),
      priorities: Array.from(priorities).sort(),
      categories: Array.from(categories).sort(),
      crossUtilTypes: Array.from(crossUtilTypes).sort(),
    };
  }, [safeProposals]);

  // Filter proposals based on filter state
  const filteredProposals = useMemo(() => {
    return safeProposals.filter(proposal => {
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesSearch = 
          proposal.name?.toLowerCase().includes(query) ||
          proposal.proposal_no?.toLowerCase().includes(query) ||
          proposal.description?.toLowerCase().includes(query) ||
          (proposal.department_name || proposal.department)?.toLowerCase().includes(query) ||
          proposal.submitted_by_name?.toLowerCase().includes(query) ||
          proposal.submitter_name?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Department filter
      if (departmentFilter !== 'all') {
        const dept = proposal.department_name || proposal.department;
        if (dept !== departmentFilter) return false;
      }

      // Status filter
      if (statusFilter !== 'all') {
        if (proposal.status !== statusFilter) return false;
      }

      // Priority filter
      if (priorityFilter !== 'all') {
        if (proposal.priority !== priorityFilter) return false;
      }

      // Category filter
      if (categoryFilter !== 'all') {
        if (proposal.category !== categoryFilter) return false;
      }

      // Cross-util type filter
      if (crossUtilFilter !== 'all') {
        const crossUtil = proposal.cross_util_type || 'none';
        if (crossUtil !== crossUtilFilter) return false;
      }

      return true;
    });
  }, [safeProposals, searchQuery, departmentFilter, statusFilter, priorityFilter, categoryFilter, crossUtilFilter]);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setDepartmentFilter('all');
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setCrossUtilFilter('all');
  }, []);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return searchQuery.trim() !== '' ||
      departmentFilter !== 'all' ||
      statusFilter !== 'all' ||
      priorityFilter !== 'all' ||
      categoryFilter !== 'all' ||
      crossUtilFilter !== 'all';
  }, [searchQuery, departmentFilter, statusFilter, priorityFilter, categoryFilter, crossUtilFilter]);

  // Reset infinite scroll when filters change
  React.useEffect(() => {
    setItemsToShow(50);
  }, [searchQuery, departmentFilter, statusFilter, priorityFilter, categoryFilter, crossUtilFilter]);

  // Infinite scroll on filtered results
  const displayedProposals = React.useMemo(() => {
    return filteredProposals.slice(0, itemsToShow);
  }, [filteredProposals, itemsToShow]);

  const hasMore = displayedProposals.length < filteredProposals.length;
  const totalCount = filteredProposals.length;

  const handleNavigateToApproval = (proposalId: string) => {
    // Navigate to approvals page within playbook context
    router.push(`/${slug}/playbooks/${playbookSlug || 'capex'}/approvals`);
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
    // Use IQ Panel system if callback provided (preferred method)
    if (onEditProposal) {
      onEditProposal(proposalId);
      return;
    }

    // Fallback: Navigate within playbook context using URL params
    if (slug && playbookSlug) {
      const url = `/${slug}/playbooks/${playbookSlug}/proposals?view=edit-proposal&proposalId=${proposalId}`;
      router.push(url);
    } else {
      // Fallback for non-playbook context
      const searchParams = new URLSearchParams(window.location.search);
      const playbookId = searchParams.get('playbook_id');
      const url = playbookId
        ? `/finance/capex/proposals?view=edit-proposal&proposalId=${proposalId}&playbook_id=${playbookId}`
        : `/finance/capex/proposals?view=edit-proposal&proposalId=${proposalId}`;
      router.push(url);
    }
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
      const fallbackText = `Proposal: ${proposal.name}\nNo: ${proposal.proposal_no}\nStatus: ${proposal.status_display || proposal.status}\nBudget: ${proposal.amount_display || 'N/A'}`;
      navigator.clipboard.writeText(fallbackText);
      alert('Proposal context copied to clipboard.');
    }
  };
  
  // Format status for display
  const formatStatus = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const buildProposalRowChatContext = (proposal: Proposal): RowChatContext | null => {
    // Use proposal_no as the canonical identifier (unique, not duplicated like names)
    // Fallback to id only if proposal_no is missing
    const contextId = proposal.proposal_no || proposal.id;
    if (!contextId) {
      return null;
    }

    const statusLabel = proposal.status_display || (proposal.status ? formatStatus(proposal.status) : undefined);
    const subtitle = [proposal.department_name, statusLabel].filter(Boolean).join(' • ') || undefined;

    return {
      contextType: 'proposal',
      contextId: String(contextId),
      title: proposal.name || proposal.proposal_no || 'Proposal',
      subtitle,
      metadata: {
        proposal_id: proposal.id,
        proposal_no: proposal.proposal_no,
        status: proposal.status,
        status_display: statusLabel,
        amount: proposal.amount_display || proposal.amountDisplay || proposal.budgetDisplay,
        department: proposal.department_name,
        requester: proposal.submitted_by_name || proposal.submitter_name,
      },
    };
  };

  const columns: LinearTableColumn<Proposal>[] = [
    {
      key: 'name',
      label: 'Proposal',
      truncate: true,
      maxWidth: 'max-w-sm',
      getTooltip: (proposal: Proposal) => proposal.name,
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
          {proposal.amount_display || proposal.amountDisplay || proposal.budgetDisplay || `${currencySymbol}0`}
        </span>
      )
    },
    {
      key: 'budget_available',
      label: 'Available',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {proposal.budget_available_display || '—'}
        </span>
      )
    },
    {
      key: 'budget_allocated',
      label: 'Allocated',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {proposal.budget_allocated_display || '—'}
        </span>
      )
    },
    {
      key: 'budget_reserved',
      label: 'Reserved',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {proposal.budget_reserved_display || '—'}
        </span>
      )
    },
    {
      key: 'cross_util_type',
      label: 'Type',
      render: (proposal: Proposal) => {
        const type = proposal.cross_util_type;
        if (!type || type === 'none') {
          return <span className="text-xs text-muted-foreground">Regular</span>;
        }
        return (
          <span className="text-xs text-foreground">
            {type === 'internal' ? 'Cross-Util (Internal)' : 'Cross-Util (External)'}
          </span>
        );
      }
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
      key: 'approval_status',
      label: 'Status',
      render: (proposal: Proposal) => (
        <ProposalBadge proposal={proposal} />
      )
    },
    {
      key: 'attachments',
      label: '',
      className: 'w-12 text-center',
      render: (proposal: Proposal) => {
        const attachmentCount = proposal.attachment_count || (proposal.attachments?.length || 0);
        if (attachmentCount === 0) return null;
        
        return (
          <AttachmentIconDropdown
            attachmentCount={attachmentCount}
            proposalId={proposal.id}
            playbookSlug={playbookSlug || 'capex'}
            onViewAll={() => {
              // Navigate to sidebar by selecting proposal
              onSelectProposal(proposal);
            }}
            onDownloadAll={() => {
              // Download all attachments as ZIP
              downloadProposalAttachments(proposal.id, playbookSlug || 'capex');
            }}
          />
        );
      }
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
      {/* Filter Bar */}
      {safeProposals.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 p-4 bg-muted/30 rounded-lg border border-border/40">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search proposals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>

          {/* Department Filter */}
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-[140px] h-8 text-sm">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {filterOptions.departments.map(dept => (
                <SelectItem key={dept} value={dept}>{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] h-8 text-sm">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {filterOptions.statuses.map(status => (
                <SelectItem key={status} value={status}>
                  {status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Priority Filter */}
          {filterOptions.priorities.length > 0 && (
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[120px] h-8 text-sm">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                {filterOptions.priorities.map(priority => (
                  <SelectItem key={priority} value={priority}>
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Category Filter */}
          {filterOptions.categories.length > 0 && (
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[120px] h-8 text-sm">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {filterOptions.categories.map(category => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Cross-Util Type Filter */}
          {filterOptions.crossUtilTypes.length > 0 && (
            <Select value={crossUtilFilter} onValueChange={setCrossUtilFilter}>
              <SelectTrigger className="w-[140px] h-8 text-sm">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="none">Regular</SelectItem>
                {filterOptions.crossUtilTypes.map(type => (
                  <SelectItem key={type} value={type}>
                    {type === 'internal' ? 'Cross-Util (Internal)' : 'Cross-Util (External)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-8 text-xs"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Clear
            </Button>
          )}

          {/* Results Count */}
          <div className="text-xs text-muted-foreground ml-auto">
            {filteredProposals.length} of {safeProposals.length} proposals
          </div>
        </div>
      )}

      {/* Empty State */}
      {safeProposals.length === 0 ? (
        <>
          {/* Header Actions - Show when list is empty */}
          {additionalActions && (
            <div className="flex items-center justify-end gap-1.5 mb-4">
              {additionalActions}
            </div>
          )}
          <div className="p-16 text-center">
            <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className={`${linearTokens.text.body.primary} mb-2`}>
              No proposals yet
            </h3>
            <p className={linearTokens.text.body.secondary}>
              Create your first proposal to get started
            </p>
          </div>
        </>
      ) : (
        <>
          {/* Empty State for Filtered Results */}
          {filteredProposals.length === 0 && (
            <div className="flex items-center justify-center py-12 border border-border/40 rounded-lg bg-background">
              <div className="text-center">
                <div className="text-sm font-medium text-foreground mb-1">No proposals match your filters</div>
                <div className="text-xs text-muted-foreground mb-3">Try adjusting your search or filter criteria</div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="h-7 text-xs"
                >
                  Clear all filters
                </Button>
              </div>
            </div>
          )}

          {/* Proposals Table */}
          {filteredProposals.length > 0 && (
            <>
              <LinearTable
                data={displayedProposals}
                columns={columns}
                itemName="proposals"
                onRowClick={onSelectProposal}
                selectedItem={selectedProposal}
                getItemId={(proposal) => proposal.id || `proposal-${proposal.proposal_no || 'unknown'}`}
                headerActions={additionalActions}
                rowChat={{
                  title: 'Chat about this proposal',
                  getContext: (proposal) => buildProposalRowChatContext(proposal),
                  onOpen: onAskAboutProposal
                    ? (proposal) => {
                        onAskAboutProposal(proposal);
                      }
                    : undefined,
                }}
              />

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
                  Showing {displayedProposals.length} of {totalCount} proposals
                </span>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}