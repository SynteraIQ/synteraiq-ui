import { Badge, beautifyText, cn } from '@synteraiq/design-system';
import { getProposalStyle } from '@/src/features/proposals/utils/style';
import { ProposalStatus } from '@/src/features/proposals/model/types';

export const ProposalBadge = ({ status, className, ...props }: { status: ProposalStatus, className?: string, props?: any }) => {

    const style = getProposalStyle(status);

    return (
        <Badge {...props} className={cn(className, style.bg, style.text)}>
            {beautifyText(status)}
        </Badge>
    )
}