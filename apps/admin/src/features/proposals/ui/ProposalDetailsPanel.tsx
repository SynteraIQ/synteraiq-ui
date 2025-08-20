import { Proposal } from '@/src/features/proposals/model/types';
import { Button, StatusBadge } from '@synteraiq/design-system';
import { Calendar, Download, FileText, Share2 } from 'lucide-react';
import { WorkflowVerticalStepsPanel } from '../../workflow/ui/WorkflowVerticalStepsPanel';
import { ReactNode } from 'react';

interface ProposalDetailsPanelProps {
  proposal?: Proposal | null;
  onSubmit?: (proposalId: string) => void;
}

const DetailItem = ({ label, value }: { label: string; value?: string | ReactNode | null }) => {
  return (
    <div className="mb-3">
      <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
      {typeof value === 'string' ? (
        <p className="text-xs">{value}</p>
      ) : (
        value
      )}
    </div>
  );
};

export function ProposalDetailsPanel({ proposal, onSubmit }: ProposalDetailsPanelProps) {
  if (!proposal) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select a proposal from the list to view details</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="grid grid-cols-3 gap-3">
          <DetailItem label="Proposal No." value={proposal.proposal_no} />
          <DetailItem label="Name" value={proposal.name} />
          <DetailItem label="Status" value={<StatusBadge status={proposal.status as any} />} />
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs">
          <DetailItem label="Amount" value={proposal.total_cost} />
          <DetailItem label="Department" value={proposal.department_name} />
          <DetailItem label="Category" value={proposal.category} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-2 border-b bg-muted/30">
        <div className="flex gap-2">
          {proposal.status === 'draft' && (
            <Button
              size="sm"
              variant="default"
              className="text-xs h-7"
              onClick={() => {
                // This will be handled by parent component
                if (onSubmit) {
                  onSubmit(proposal.id);
                }
              }}
            >
              Submit for Approval
            </Button>
          )}
          <Button size="sm" variant="ghost" className="text-xs h-7">
            <Download className="h-3 w-3 mr-1" />
            Download
          </Button>
          <Button size="sm" variant="ghost" className="text-xs h-7">
            <Share2 className="h-3 w-3 mr-1" />
            Share
          </Button>
        </div>
      </div>

      {/* Workflow Progress */}
      <div className="flex-1 overflow-y-auto p-4">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Approval Workflow
        </h4>

        <div className="space-y-4">
          <WorkflowVerticalStepsPanel workflowInstanceId={proposal.workflow_instance_id} />
        </div>

        {/* Additional Details */}
        {(proposal.justification) && (
          <div className="mt-6 pt-4 border-t">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Proposal Details
            </h4>

            <DetailItem label="Business Justification" value={proposal.justification} />


          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t bg-muted/30">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Submitted {proposal.submitted_at || 'Recently'}
          </span>
          <span>ID: {proposal.id}</span>
        </div>
      </div>
    </div>
  );
}