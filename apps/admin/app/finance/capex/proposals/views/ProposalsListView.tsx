import { Button, Header, useIqPanel, When, IQPanelView } from '@synteraiq/design-system';
import { ChartBar, FileSignature } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useProposalIQ } from '@/app/finance/capex/proposals/ProposalIQContext';
import { ProposalsList } from '@/src/features/proposals/ui/ProposalsList/ProposalsList';
import { ProposalInsightsPanel } from '@/src/features/proposals/ui/ProposalInsightsPanel';
import { ProposalDetailsSidebar } from '../sidebars/ProposalDetailsSidebar';

export const ProposalsListView = () => {

    const quickActions = [
        {
            id: 'create-proposal',
            label: '📝 Create proposal',
            userPrompt: 'Create a new proposal',
            viewHref: 'create-proposal',
        },
        {
            id: 'list-approvals',
            label: '📝 List approvals',
            userPrompt: 'List approvals',
            href: '/finance/capex/approvals?view=list-approvals',
        }
    ];

    const sidebarTabs = [
        // { id: 'insights', label: 'Insights', component: <ProposalInsightsPanel sessionId={''} /> },
        { id: 'details', label: 'Details', component: <ProposalDetailsSidebar /> },
    ];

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
        <IQPanelView isSidebarOpenByDefault={false} quickActions={quickActions} sidebarTabs={sidebarTabs} inputPlaceholder="Ask about proposals, create new ones, or get insights..." >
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
                selectedProposal={selectedProposal}
                onSelectProposal={handleProposalClick}
            />
        </IQPanelView>
    );
}