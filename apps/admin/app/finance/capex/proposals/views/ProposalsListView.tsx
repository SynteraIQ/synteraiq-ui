import { useProposalIQ } from '@/app/finance/capex/proposals/ProposalIQContext';
import { ProposalsList } from '@/src/features/proposals/ui/ProposalsList/ProposalsList';
import { Button, Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { FileSignature, PlusIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ProposalInsightsSidebar } from '../sidebars/ProposalInsightsSidebar';
import { ProposalWorkflowSidebar } from '../sidebars/ProposalWorkflowSidebar';
import { ProposalDetailsSidebar } from '../sidebars/ProposalDetailsSidebar';

export const ProposalsListView = () => {



    const { proposals, selectedProposal, handleProposalClick } = useProposalIQ();
    const { isSidebarOpen, setIsSidebarOpen, updateActiveView, setActiveSidebarTabById, SidebarButton } = useIqPanel();
    const router = useRouter();

    const handleInsightsClick = () => {
        setIsSidebarOpen(true);
        setActiveSidebarTabById('insights');
    };

    const handleGoBack = () => {
        router.push('/iq');
    };

    const quickActions = [
        {
            id: 'create-proposal',
            label: '📝 Create proposal',
            viewHref: 'create-proposal',
        },
        {
            id: 'list-approvals',
            label: '📝 List approvals',
            href: '/finance/capex/approvals?view=list-approvals',
        }
    ];

    const sidebarTabs = [
        { id: 'insights', label: 'Insights', component: <ProposalInsightsSidebar /> },
        { id: 'workflow', label: 'Workflow', component: <ProposalWorkflowSidebar /> },
        { id: 'details', label: 'Details', component: <ProposalDetailsSidebar /> },
    ];

    return (
        <IQPanelView quickActions={quickActions} sidebarTabs={sidebarTabs} inputPlaceholder="Ask about proposals, create new ones, or get insights..." >
            <Header
                backButton
                onBack={handleGoBack}
                title="Proposal IQ"
                description="AI-powered CapEx proposal management"
                icon={<FileSignature className="h-4 w-4 text-blue-600" />}
                rightElements={
                    <>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateActiveView('create-proposal')}
                            className="text-xs"
                        >
                            <PlusIcon className="h-4 w-4 mr-1" />
                            Create Proposal
                        </Button>
                        <SidebarButton />
                    </>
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