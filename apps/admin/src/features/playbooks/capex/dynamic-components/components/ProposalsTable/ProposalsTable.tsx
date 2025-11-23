'use client';

/**
 * ProposalsTable Component
 *
 * A compact table optimized for displaying proposal summaries in dynamic dashboards.
 * Maps CAPEX proposal fields (name, proposal_no, department_name, amount_display, status_display, requester_name)
 * to design-system primitives while gracefully handling partial data.
 */

import React, { useMemo } from 'react';
import { Check, Eye } from 'lucide-react';
import { LinearTable, type LinearTableColumn, Badge, Button, Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@synteraiq/design-system';
import type { ProposalsTableProps, ProposalRecord } from './ProposalsTable.types';
import { AttachmentIconDropdown } from '@/src/features/playbooks/capex/proposals/ui/AttachmentIconDropdown/AttachmentIconDropdown';
import { downloadProposalAttachments } from '@/src/features/playbooks/capex/proposals/utils/proposal-download-utils';

const badgeVariants = ['default', 'secondary', 'outline', 'destructive', 'success'] as const;
type BadgeVariant = (typeof badgeVariants)[number];

const semanticVariantMap: Record<string, BadgeVariant> = {
    success: 'success',
    approved: 'success',
    completed: 'success',
    warning: 'secondary',
    pending: 'secondary',
    draft: 'outline',
    info: 'secondary',
    neutral: 'secondary',
    error: 'destructive',
    danger: 'destructive',
    rejected: 'destructive',
    failed: 'destructive',
};

const statusVariantFallbackMap: Record<string, BadgeVariant> = {
    approved: 'success',
    pending: 'secondary',
    submitted: 'secondary',
    draft: 'outline',
    rejected: 'destructive',
    cancelled: 'destructive',
};

const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
});

function formatAmount(amount: ProposalRecord['amount']): string {
    if (amount == null) {
        return '';
    }

    if (typeof amount === 'number') {
        return currencyFormatter.format(amount);
    }

    const numericValue = Number(amount);
    if (!Number.isNaN(numericValue)) {
        return currencyFormatter.format(numericValue);
    }

    return String(amount);
}

function resolveAmountDisplay(row: ProposalRecord): string {
    return (
        row.amount_display ??
        row.amountDisplay ??
        row.amount_display_full ??
        row.total_cost_display ??
        row.budgetDisplay ??
        formatAmount(row.amount) ??
        '—'
    );
}

function resolveStatusText(row: ProposalRecord): string {
    return row.status_display ?? row.statusDisplay ?? row.status ?? 'Unknown';
}

function resolveStatusVariant(row: ProposalRecord): BadgeVariant {
    const semantic = row.status_semantic?.toLowerCase();
    if (semantic && semanticVariantMap[semantic]) {
        return semanticVariantMap[semantic];
    }

    const status = row.status?.toLowerCase();
    if (status && statusVariantFallbackMap[status]) {
        return statusVariantFallbackMap[status];
    }

    return 'outline';
}

function resolveRequester(row: ProposalRecord): string {
    return (
        row.requester_name ??
        row.submitted_by_name ??
        row.submitter_name ??
        row.submitted_by ??
        '—'
    );
}

function resolveSecondaryText(row: ProposalRecord): string {
    const proposalId = row.proposal_no || row.id;
    const department = row.department_name;

    if (proposalId && department) {
        return `${proposalId} • ${department}`;
    }
    if (proposalId) {
        return proposalId;
    }
    if (department) {
        return department;
    }
    return '';
}

function resolvePrimaryTitle(row: ProposalRecord): string {
    return (
        row.name ??
        row.title ??
        row.proposal ??
        row.proposal_no ??
        row.id ??
        'Untitled Proposal'
    );
}

/**
 * ProposalsTable - Displays proposals with amount, status, and requester details.
 */
export function ProposalsTable({
    data,
    actions,
    onCallback,
}: ProposalsTableProps) {
    const rows = useMemo<ProposalRecord[]>(() => {
        if (Array.isArray(data)) {
            return data;
        }
        return [];
    }, [data]);

    const columns = useMemo<LinearTableColumn<ProposalRecord>[]>(() => [
        {
            key: 'proposal',
            label: 'Proposal',
            render: (item) => (
                <div className="flex flex-col">
                    <span className="text-sm font-medium text-foreground">
                        {resolvePrimaryTitle(item)}
                    </span>
                    {resolveSecondaryText(item) && (
                        <span className="text-xs text-muted-foreground">
                            {resolveSecondaryText(item)}
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: 'amount',
            label: 'Amount',
            render: (item) => (
                <span className="text-sm text-foreground font-medium">
                    {resolveAmountDisplay(item)}
                </span>
            ),
            className: 'w-32',
        },
        {
            key: 'status',
            label: 'Status',
            render: (item) => (
                <Badge variant={resolveStatusVariant(item)}>
                    {resolveStatusText(item)}
                </Badge>
            ),
            className: 'w-28',
        },
        {
            key: 'requestedBy',
            label: 'Requested By',
            render: (item) => (
                <span className="text-sm text-muted-foreground">
                    {resolveRequester(item)}
                </span>
            ),
        },
        {
            key: 'attachments',
            label: '',
            className: 'w-12 text-center',
            render: (item: ProposalRecord) => {
                const proposalId = item.id || (item as any).proposal_id;
                const attachmentCount = (item as any).attachment_count || 
                                      ((item as any).attachments?.length || 0);
                
                if (!proposalId || attachmentCount === 0) return null;
                
                // For dynamic components, "View All" triggers chat callback
                return (
                    <AttachmentIconDropdown
                        attachmentCount={attachmentCount}
                        proposalId={proposalId}
                        playbookSlug="capex"
                        onViewAll={() => {
                            const proposalName = resolvePrimaryTitle(item);
                            onCallback?.('chat_message', `Show me the details for the proposal: "${proposalName}"`);
                        }}
                        onDownloadAll={() => {
                            downloadProposalAttachments(proposalId, "capex");
                        }}
                    />
                );
            },
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (item) => (
                <div className="flex items-center gap-2">
                    {actions?.includes('approval') && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        const proposalName = resolvePrimaryTitle(item);
                                        onCallback?.('chat_message', `Show approval actions for the proposal: "${proposalName}"`);
                                    }}
                                    className="h-8 w-8 p-0"
                                >
                                    <Check className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                Show approval actions
                            </TooltipContent>
                        </Tooltip>
                    )}
                    {actions?.includes('details') && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        const proposalName = resolvePrimaryTitle(item);
                                        onCallback?.('chat_message', `Show me the details for the proposal: "${proposalName}"`);
                                    }}
                                    className="h-8 w-8 p-0"
                                >
                                    <Eye className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                Show proposal details
                            </TooltipContent>
                        </Tooltip>
                    )}
                </div>
            ),
            className: 'w-20',
        },
    ], [onCallback, actions]);

    return (
        <TooltipProvider>
            <div>
                <LinearTable
                    data={rows}
                    columns={columns}
                    itemName="proposals"
                />
                {rows.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                        No proposals found
                    </div>
                )}
            </div>
        </TooltipProvider>
    );
}

export type { ProposalsTableProps, ProposalRecord } from './ProposalsTable.types';

