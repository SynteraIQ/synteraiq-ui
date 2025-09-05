import { Badge, beautifyText, cn, getStatusBadgeVariant, type SemanticStatus } from '@synteraiq/design-system';
import { Proposal, ProposalStatus } from '@/src/features/proposals/model/types';
import { getProposalStyle } from '@/src/features/proposals/utils/style';

export const ProposalBadge = ({ proposal, className, ...props }: { proposal: Proposal, className?: string, props?: any }) => {

    // Use semantic status from backend if available, otherwise use frontend styling
    const semantic: SemanticStatus = proposal.statusSemantic || 'neutral';
    
    // Map "Running" to "In Progress" for better user experience
    let statusLabel = proposal.statusLabel || beautifyText(proposal.status);
    if (statusLabel === 'Running') {
        statusLabel = 'In Progress';
    }
    
    // If backend provides semantic status, use that; otherwise fall back to frontend style mapping
    if (proposal.statusSemantic) {
        return (
            <Badge {...props} variant={getStatusBadgeVariant(semantic)} className={cn(className)}>
                {statusLabel}
            </Badge>
        );
    }
    
    // Fallback to frontend style mapping for backward compatibility
    const style = getProposalStyle(proposal.status as ProposalStatus);
    return (
        <Badge {...props} className={cn(className, style.bg, style.text)}>
            {statusLabel}
        </Badge>
    );
}