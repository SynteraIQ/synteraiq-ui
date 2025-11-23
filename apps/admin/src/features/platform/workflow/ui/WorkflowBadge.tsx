import { Badge, beautifyText, cn } from '@synteraiq/design-system';
import { getWorkflowStyle } from '@/src/features/platform/workflow/utils/style';
import { WorkflowStatus } from '../model/types';
import { mapWorkflowStatusToProposalStatus } from '@/src/features/platform/workflow/model/mappers';
import { ProposalBadge } from '@/src/features/playbooks/capex/proposals/ui/ProposalBadge';
import { ComponentPropsWithoutRef } from 'react';

export const WorkflowBadge = ({ status, statusDisplay, className, ...props }: {
    status: WorkflowStatus,
    statusDisplay?: string,
    className?: string,
} & ComponentPropsWithoutRef<typeof Badge>) => {
    const proposalStatus = mapWorkflowStatusToProposalStatus(status);

    if (!proposalStatus) {
        const style = getWorkflowStyle(status);
        return <Badge {...props} className={cn(className, style.bg)}>
            {statusDisplay || beautifyText(status)}
        </Badge>
    }

    // Create a minimal proposal object with the status and status_display
    // Type assertion is safe here as ProposalBadge only uses status and status_display
    const proposal = {
        status: proposalStatus,
        status_display: statusDisplay
    } as Parameters<typeof ProposalBadge>[0]['proposal'];
    return <ProposalBadge proposal={proposal} className={className} {...props} />
};