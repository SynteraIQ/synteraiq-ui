'use client';

import { memo, useMemo } from 'react';

import { cn } from '@synteraiq/design-system/utils/cn';
import { Badge, Card } from '@synteraiq/design-system';
import { RowChatTrigger } from '@synteraiq/design-system/components/iq/row-chat/RowChatTrigger';
import { useDownloadProposalAttachments } from '@/src/features/playbooks/capex/proposals/api/useProposalsApi';
import { useParams } from 'next/navigation';

import type { ProposalDetailsCardProps } from './ProposalDetailsCard.types';

const STATUS_COLOR_MAP: Record<string, 'default' | 'success' | 'warning' | 'destructive' | 'outline'> = {
  approved: 'success',
  rejected: 'destructive',
  pending_approval: 'warning',
  submitted: 'warning',
  draft: 'outline',
};

export const ProposalDetailsCard = memo(function ProposalDetailsCard({
  data,
  className,
  rowChat,
  showActions = true,
}: ProposalDetailsCardProps) {
  const params = useParams();
  const playbookSlug = params.playbookSlug as string;
  const { downloadAll } = useDownloadProposalAttachments(playbookSlug);

  const {
    proposal_no,
    name,
    status,
    status_display,
    status_semantic,
    department_name,
    amount_display,
    total_cost_display,
    submitted_by_name,
    requester_name,
    justification,
  } = data;

  const statusLabel = status_display || status || 'Unknown';
  const statusKey = (status || '').toLowerCase();
  const badgeVariant: 'default' | 'success' | 'warning' | 'destructive' | 'outline' =
    (status_semantic && STATUS_COLOR_MAP[status_semantic]) ||
    STATUS_COLOR_MAP[statusKey] ||
    'outline';

  const primaryAmount = amount_display || total_cost_display || 'N/A';
  const requester = requester_name || submitted_by_name || 'Unknown';
  const proposalId = data.id;

  const rowContext = useMemo(
    () =>
      rowChat?.getContext
        ? rowChat.getContext(data)
        : proposal_no
        ? {
            contextType: 'proposal',
            contextId: proposal_no,
            title: name || proposal_no,
            subtitle: department_name || undefined,
            metadata: { proposal_no, name, status, department_name },
          }
        : null,
    [rowChat, data, proposal_no, name, department_name, status],
  );

  return (
    <Card className={cn('p-4 space-y-3 border-border/70 bg-card/95 backdrop-blur', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {proposal_no ? (
              <span className="text-xs font-mono uppercase text-muted-foreground">{proposal_no}</span>
            ) : null}
            <Badge variant={badgeVariant} className="text-[11px] font-medium tracking-wide">
              {statusLabel}
            </Badge>
          </div>
          {name ? (
            <h3 className="text-sm font-semibold text-foreground line-clamp-2">{name}</h3>
          ) : (
            <p className="text-sm font-medium text-muted-foreground">Proposal details</p>
          )}
          {department_name ? (
            <p className="text-xs text-muted-foreground">Department: {department_name}</p>
          ) : null}
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Budget</p>
            <p className="text-sm font-semibold text-foreground">{primaryAmount}</p>
          </div>
          {rowContext && (
            <RowChatTrigger
              context={rowContext}
              title={rowChat?.title ?? 'Discuss this proposal'}
              className="mt-1"
            />
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <div>
          <span className="font-medium text-foreground">Requester: </span>
          <span>{requester}</span>
        </div>
        {statusLabel ? (
          <div>
            <span className="font-medium text-foreground">Status: </span>
            <span className="capitalize">{statusLabel}</span>
          </div>
        ) : null}
      </div>

      {showActions && (
        <div className="pt-2 border-t border-border/60 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!proposalId}
            onClick={() => {
              if (!proposalId) return;
              try {
                const url = new URL(window.location.href);
                url.searchParams.set('view', 'details');
                url.searchParams.set('proposalId', proposalId);
                window.history.pushState({}, '', url.toString());
                window.dispatchEvent(new PopStateEvent('popstate'));
              } catch {
                // fallback
                window.location.href = `?view=details&proposalId=${proposalId}`;
              }
            }}
            className="inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted/50 disabled:opacity-50"
          >
            Open proposal
          </button>
          <button
            type="button"
            disabled={!proposalId}
            onClick={() => {
              if (!proposalId) return;
              try {
                const url = new URL(window.location.href);
                url.searchParams.set('view', 'workflow');
                url.searchParams.set('proposalId', proposalId);
                window.history.pushState({}, '', url.toString());
                window.dispatchEvent(new PopStateEvent('popstate'));
              } catch {
                window.location.href = `?view=workflow&proposalId=${proposalId}`;
              }
            }}
            className="inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted/50 disabled:opacity-50"
          >
            View workflow
          </button>
          <button
            type="button"
            disabled={!proposalId}
            onClick={async () => {
              if (!proposalId) return;
              try {
                await downloadAll(proposalId);
              } catch (error) {
                console.error('Failed to download attachments:', error);
              }
            }}
            className="inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted/50 disabled:opacity-50"
          >
            Download docs
          </button>
        </div>
      )}

      {justification ? (
        <div className="pt-2 border-t border-border/60">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">Justification</p>
          <p className="text-xs leading-relaxed text-foreground whitespace-pre-wrap">{justification}</p>
        </div>
      ) : null}
    </Card>
  );
});

export default ProposalDetailsCard;

