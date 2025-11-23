import { Badge, beautifyText, cn, getStatusBadgeVariant, getStatusStyle, type SemanticStatus } from '@synteraiq/design-system';
import { Proposal, ProposalStatus } from '@/src/features/playbooks/capex/proposals/model/types';
import { ComponentPropsWithoutRef } from 'react';

export const ProposalBadge = ({ proposal, className, ...props }: { proposal: Proposal, className?: string } & ComponentPropsWithoutRef<typeof Badge>) => {

    // Use semantic status from backend if available, otherwise use frontend styling
    const semantic: SemanticStatus = proposal.statusSemantic || 'neutral';

    // Use status_display if available, otherwise statusLabel, otherwise beautify the status
    let statusLabel = proposal.status_display || proposal.statusLabel || beautifyText(proposal.status);

    // Map "Running" to "In Progress" for better user experience (only if not using status_display)
    if (!proposal.status_display && statusLabel === 'Running') {
        statusLabel = 'In Progress';
    }
    
    // Get consistent status styling from design system
    const statusStyle = getStatusStyle(proposal.status);
    
    // If backend provides semantic status, use that with our consistent colors
    if (proposal.statusSemantic) {
        return (
            <Badge 
                {...props} 
                variant={getStatusBadgeVariant(semantic)} 
                className={cn(className, statusStyle.bg, statusStyle.text, statusStyle.border)}
            >
                {statusLabel}
            </Badge>
        );
    }
    
    // Use consistent status colors from design system
    return (
        <Badge 
            {...props} 
            variant="outline"
            className={cn(className, statusStyle.bg, statusStyle.text, statusStyle.border)}
        >
            {statusLabel}
        </Badge>
    );
}