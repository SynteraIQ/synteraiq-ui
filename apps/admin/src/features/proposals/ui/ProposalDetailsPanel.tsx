import { Proposal } from '@/src/features/proposals/model/types';
import { Button, StatusBadge, Separator, formatDate, beautifyText } from '@synteraiq/design-system';
import { formatCurrency } from '@synteraiq/design-system';
import {
  Calendar,
  FileText,
  DollarSign,
  Building2,
  Tag,
  Clock,
  ArrowRight
} from 'lucide-react';
import { WorkflowVerticalStepsPanel } from '../../workflow/ui/WorkflowVerticalStepsPanel';

interface ProposalDetailsPanelProps {
  proposal?: Proposal | null;
  onSubmit?: (proposalId: string) => void;
}

export function ProposalDetailsPanel({ proposal, onSubmit }: ProposalDetailsPanelProps) {
  if (!proposal) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-muted/5">
        <FileText className="h-12 w-12 text-muted-foreground/20 mb-4" />
        <p className="text-sm font-medium text-muted-foreground">No proposal selected</p>
        <p className="text-xs text-muted-foreground/60 mt-1">Choose a proposal to view its details</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header with Title and Status */}
      <div className="flex-shrink-0 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground line-clamp-2">
            {proposal.name}
          </h2>
          <div className="flex items-center pt-2 justify-between">
            <span className="text-xs text-muted-foreground font-mono">
              Proposal No. {proposal.proposal_no}
            </span>
            <StatusBadge status={proposal.status as any} compact />
          </div>
        </div>

        {/* Submit Button for Draft */}
        {proposal.status === 'draft' && (
          <Button
            className="w-full"
            size="sm"
            onClick={() => onSubmit?.(proposal.id)}
          >
            <ArrowRight className="h-4 w-4 mr-2" />
            Submit for Approval
          </Button>
        )}

        <Separator />

        {/* Key Information Grid */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          <div>
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <DollarSign className="h-3.5 w-3.5" />
              <span className="text-xs">Total Amount</span>
            </div>
            <p className="text-xs font-semibold">
              {formatCurrency(proposal.total_cost)}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Building2 className="h-3.5 w-3.5" />
              <span className="text-xs">Department</span>
            </div>
            <p className="text-xs font-semibold">
              {proposal.department_name || '—'}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Tag className="h-3.5 w-3.5" />
              <span className="text-xs">Category</span>
            </div>
            <p className="text-xs font-semibold">
              {beautifyText(proposal.category) || '—'}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Calendar className="h-3.5 w-3.5" />
              <span className="text-xs">Created</span>
            </div>
            <p className="text-xs font-semibold">
              {proposal.created_at
                ? new Date(proposal.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })
                : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto py-6">
        {/* Business Justification */}
        {proposal.justification && (
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Business Justification
            </h3>
            <p className="text-sm text-foreground/90 leading-relaxed">
              {proposal.justification}
            </p>
          </div>
        )}

        {/* Approval Workflow */}
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Approval Workflow
          </h3>
          <WorkflowVerticalStepsPanel workflowInstanceId={proposal.workflow_instance_id} />
        </div>
      </div>

      {/* Footer - Fixed at Bottom */}
      <div className="flex-shrink-0 border-t bg-muted/5 py-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            {proposal.submitted_at && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Submitted {formatDate(proposal.submitted_at, { includeTime: true })}
              </span>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}