import { Button, Header, useIqPanel, When } from '@synteraiq/design-system';
import { ChartBar, FileSignature } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useProposalIQ } from '@/app/finance/capex/proposals/ProposalIQContext';
import { ProposalsList } from '@/src/features/proposals/ui/ProposalsList/ProposalsList';

export const ProposalsListView = () => {

    const { proposals, selectedProposal, handleProposalClick } = useProposalIQ();
    const { isSidebarOpen, setIsSidebarOpen, setActiveSidebarTabById } = useIqPanel();
    const router = useRouter();

    const handleInsightsClick = () => {
        setIsSidebarOpen(true);
        setActiveSidebarTabById('insights');
    };

    const handleGoBack = () => {
        router.push('/iq');
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Header
                backButton
                onBack={handleGoBack}
                title="Proposal IQ"
                description="AI-powered CapEx proposal management"
                icon={<FileSignature className="h-4 w-4 text-blue-600" />}
                rightElements={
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
                }
            />
            <ProposalsList
                proposals={proposals}
                searchable={true}
                selectedProposalId={selectedProposal?.id}
                onProposalClick={handleProposalClick}
            />
        </div>
    );
}