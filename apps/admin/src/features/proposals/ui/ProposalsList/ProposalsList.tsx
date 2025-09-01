'use client';

import { Proposal, ProposalStatus } from "@/src/features/proposals/model/types";
import { WithPermission } from "@/src/features/rbac/ui/WithPermission/WithPermission";
import { Badge, Button, cn, Column, DataTable, formatCurrency, formatDate, When } from "@synteraiq/design-system";
import { AlertCircle, Building2, Clock, Edit2, ExternalLink, Eye, Timer, TrendingUp, User } from 'lucide-react';
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { ProposalListFilter } from "./ProposalsListFilters/ProposalListFilter";
import { ProposalBadge } from "../ProposalBadge";
import { priorityColors } from "@/src/features/approvals/utils/colors";
import { extractWorkflowProgress, extractStringField } from "@/src/utils/workflow-progress-utils";

interface ProposalsListProps {
  proposals: Proposal[];
  selectedProposal: Proposal | null;
  onSelectProposal: (proposal: Proposal) => void;
  currentPage?: number;
  totalPages?: number;
  page_size?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (page_size: number) => void;
  isLoading?: boolean;
  actions?: (proposal: Proposal) => React.ReactNode;
}

export function ProposalsList({
  proposals,
  selectedProposal,
  onSelectProposal,
  currentPage,
  totalPages,
  page_size,
  totalCount,
  onPageChange,
  onPageSizeChange,
  actions
}: ProposalsListProps) {

  const [filteredProposals, setFilteredProposals] = useState(proposals);
  const router = useRouter();

  // Update filtered proposals when proposals prop changes
  React.useEffect(() => {
    setFilteredProposals(proposals);
  }, [proposals]);

  // Check for duplicate IDs in proposals
  React.useEffect(() => {
    const ids = filteredProposals.map(p => p.id);
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    if (duplicates.length > 0) {
      console.warn('Duplicate proposal IDs found:', duplicates);
    }
  }, [filteredProposals]);

  const onFilterProposals = (filteredProposals: Proposal[]) => {
    setFilteredProposals(filteredProposals);
  };

  const handleNavigateToApproval = (proposalId: string) => {
    router.push(`/finance/capex/approvals?view=list-approvals&proposalId=${proposalId}`);
  };

  const handleNavigateToEditProposal = (proposalId: string) => {
    router.push(`/finance/capex/proposals?view=edit-proposal&proposalId=${proposalId}`);
  };

  const columns: Column<Proposal>[] = [
    {
      key: 'name',
      label: 'Proposal Name',
      render: (proposal) => (
        <div className="space-y-1">
          <p className="font-medium text-sm">{proposal.name}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {proposal.department && (
              <>
                <Building2 className="h-3 w-3" />
                <span>{extractStringField(proposal.department)}</span>
              </>
            )}
            {proposal.requester_name && (
              <>
                {proposal.department && <span className="text-muted-foreground/50">•</span>}
                <User className="h-3 w-3" />
                <span>{extractStringField(proposal.requester_name)}</span>
              </>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Budget Requested',
      render: (proposal) => {
        // Ensure we have a proper number value
        const amount = proposal.amount ?? (proposal.budget_requested ? parseFloat(proposal.budget_requested) : undefined) ?? (proposal.budget_base ? parseFloat(proposal.budget_base) : undefined);
        return (
          <span className="font-semibold text-primary">
            {formatCurrency(amount)}
          </span>
        );
      }
    },
    {
      key: 'approval_status',
      label: 'Status',
      render: (proposal) => (
        <div className="space-y-1">
          <ProposalBadge status={proposal.status} />
          {proposal.workflow_stage && (
            <p className="text-xs text-muted-foreground">
              {extractStringField(proposal.workflow_stage)}
            </p>
          )}
        </div>
      )
    },
    {
      key: 'progress',
      label: 'Progress',
      render: (proposal: any) => {
        // Only show progress if there's an actual workflow run
        if (!proposal.workflow_run_id) {
          if (proposal.status === 'draft') {
            return <span className="text-xs text-muted-foreground">Not started</span>;
          } else {
            return <span className="text-xs text-muted-foreground">Submitted</span>;
          }
        }

        // Use backend-calculated progress data
        const { currentStepNumber, currentStepName, totalSteps, completedSteps, progressPercentage } = extractWorkflowProgress(proposal);
        const progress = progressPercentage;

        if (totalSteps === 0) {
          return <span className="text-xs text-muted-foreground">In process</span>;
        }

        return (
          <div className="w-28">
            {/* Current step info */}
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Step {currentStepNumber}/{totalSteps}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            
            {/* Progress bar */}
            <div className="w-full bg-muted rounded-full h-1.5 mb-1">
              <div
                className="bg-primary h-1.5 rounded-full transition-all"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
            
            {/* Current step name */}
            {currentStepName && (
              <div className="text-xs text-muted-foreground truncate" title={currentStepName}>
                {currentStepName}
              </div>
            )}
          </div>
        );
      }
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (proposal: any) => {

        return (
          <Badge
            className={cn(
              'text-xs font-medium',
              priorityColors[proposal.priority] || priorityColors.medium
            )}
          >
            {proposal.priority_display || proposal.priority || 'Medium'}
          </Badge>
        );
      }
    },
    {
      key: 'submitted_at',
      label: 'Submitted',
      render: (proposal) => {
        if (!proposal.submitted_at) {
          return <span className="text-xs text-muted-foreground">Draft</span>;
        }
        return <span className="text-xs">{formatDate(proposal.submitted_at, { style: 'short' })}</span>;
      }
    },
    {
      key: 'tat',
      label: 'TAT',
      render: (proposal: any) => {
        // Only show TAT for submitted/in-progress proposals
        if (!proposal.submitted_at || proposal.status === 'draft') {
          return <span className="text-xs text-muted-foreground">—</span>;
        }

        if (!proposal.tat_metrics) {
          return (
            <div className="text-xs text-muted-foreground">
              No TAT data
            </div>
          );
        }

        const { total_elapsed_days, days_at_current_stage, sla_status, sla_percentage, target_days } = proposal.tat_metrics;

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

        // For completed proposals, show final TAT
        const isCompleted = proposal.status === 'approved' || proposal.status === 'rejected';

        return (
          <div className="space-y-1.5">
            {/* Total TAT */}
            <div className="flex items-center gap-1">
              <span className="text-xs font-medium">
                {isCompleted ? 'Final: ' : ''}{total_elapsed_days.toFixed(1)}d
              </span>
              {!isCompleted && (
                <span className="text-xs text-muted-foreground">
                  / {target_days}d
                </span>
              )}
            </div>

            {/* Current Stage Time (only for active proposals) */}
            {!isCompleted && days_at_current_stage > 0 && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3" />
                <span>{days_at_current_stage.toFixed(1)}d at stage</span>
              </div>
            )}

            {/* SLA Status */}
            <div className={cn('flex items-center gap-1', slaColors[sla_status] || slaColors.on_track)}>
              {slaIcons[sla_status] || slaIcons.on_track}
              <span className="text-xs font-medium">
                {isCompleted ? (
                  sla_status === 'on_track' ? 'Completed on time' : 'SLA breached'
                ) : (
                  `${sla_percentage.toFixed(0)}% SLA`
                )}
              </span>
            </div>
          </div>
        );
      }
    }
  ];

  return (
    <>
      <ProposalListFilter proposals={proposals} onFilterProposals={onFilterProposals} />
      <DataTable
        data={filteredProposals}
        columns={columns}
        selectedItem={selectedProposal}
        onSelectItem={onSelectProposal}
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={page_size}
        totalCount={totalCount}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        emptyMessage="No proposals found"
        getItemId={(proposal) => {
          if (!proposal.id) {
            console.warn('Proposal without ID found:', proposal);
            return `proposal-${proposal.proposal_no || 'unknown'}`;
          }
          return proposal.id;
        }}
        actions={{
          render: (proposal) => (
            <>
              <WithPermission
                key={`view-${proposal.id}`}
                module="proposal_management"
                action="read"
                context={{ owner_id: proposal.submitted_by || undefined, department: proposal.department }}
                denialMode="show-disabled"
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSelectProposal(proposal)}
                  title="View proposal details"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </WithPermission>
              <When key={`approve-${proposal.id}`} condition={proposal.status === 'pending_approval'}>
                <Button
                  size="sm"
                  variant="ghost"
                  title={`See it in approval's list`}
                  onClick={() => handleNavigateToApproval(proposal.id)}
                  className="text-xs"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </When>

              <When key={`edit-${proposal.id}`} condition={proposal.status === 'draft'}>
                <Button
                  size="sm"
                  variant="ghost"
                  title={`Edit proposal`}
                  onClick={() => handleNavigateToEditProposal(proposal.id)}
                  className="text-xs"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
              </When>
            </>

          )
        }}
      />
    </>
  );
}