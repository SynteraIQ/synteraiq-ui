import { Badge, beautifyText, cn } from '@synteraiq/design-system';
import { getWorkflowStyle } from '@/src/features/workflow/utils/style';
import { WorkflowStatus } from '../model/types';
import { mapWorkflowStatusToProposalStatus } from '@/src/features/workflow/model/mappers';
import { ProposalBadge } from '@/src/features/proposals/ui/ProposalBadge';

export const WorkflowBadge = ({ status, statusDisplay, className, ...props }: {
    status: WorkflowStatus,
    statusDisplay?: string,
    className?: string,
    props?: any
}) => {
    const proposalStatus = mapWorkflowStatusToProposalStatus(status);

    if (!proposalStatus) {
        const style = getWorkflowStyle(status);
        return <Badge {...props} className={cn(className, style.bg)}>
            {statusDisplay || beautifyText(status)}
        </Badge>
    }

    // Create a minimal proposal object with the status and status_display
    const proposal = {
        status: proposalStatus,
        status_display: statusDisplay
    } as any;
    return <ProposalBadge proposal={proposal} className={className} {...props} />
};