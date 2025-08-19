import { Button, useIqPanel, When } from '@synteraiq/design-system';
import { ChartBar, FileSignature } from 'lucide-react';
import { useProposalIQ } from '../../context/ProposalIQContext';
import { ProposalsList } from './ProposalsList';

export const ProposalsListView = () => {

    const { proposals, selectedProposal, handleProposalClick } = useProposalIQ();
    const { isSidebarOpen, setIsSidebarOpen, setActiveSidebarTabById } = useIqPanel();

    const handleInsightsClick = () => {
        setIsSidebarOpen(true);
        setActiveSidebarTabById('insights');
    };

    return (
        <div className=" animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg">
                        <FileSignature className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold">Proposal IQ</h2>
                        <p className="text-xs text-muted-foreground">
                            AI-powered CapEx proposal management
                        </p>
                    </div>
                </div>
                <When condition={!isSidebarOpen}>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={handleInsightsClick}
                        className="text-xs"
                    >
                        <ChartBar className="h-4 w-4 mr-1" />
                        Insights
                    </Button>
                </When>
            </div>
            <ProposalsList
                proposals={proposals}
                searchable={true}
                selectedProposalId={selectedProposal?.id}
                onProposalClick={handleProposalClick}
            />
        </div>
    );
}