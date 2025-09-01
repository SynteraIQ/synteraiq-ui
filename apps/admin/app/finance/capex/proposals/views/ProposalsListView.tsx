import { useProposalIQ } from '@/src/providers/ProposalIQContext';
import { ProposalsList } from '@/src/features/proposals/ui/ProposalsList/ProposalsList';
import { Button, Header, IQPanelView, useIqPanel, When } from '@synteraiq/design-system';
import { FileSignature, Link, PlusIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { WithPermission } from '@/src/features/rbac/ui/WithPermission/WithPermission';
import { ProposalInsightsSidebar } from '../sidebars/ProposalInsightsSidebar';
import { ProposalWorkflowSidebar } from '../sidebars/ProposalWorkflowSidebar';
import { ProposalDetailsSidebar } from '../sidebars/ProposalDetailsSidebar';
import { Proposal } from '@/src/features/proposals/model/types';
import { getQuickActionsForIQ } from '@/src/config/iq-quick-actions';

export const ProposalsListView = () => {
    const { 
        paginatedProposals, 
        selectedProposal, 
        handleProposalClick,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        handlePageChange,
        handlePageSizeChange
    } = useProposalIQ();
    const { updateActiveView, SidebarButton } = useIqPanel();
    const router = useRouter();


    const handleGoBack = () => {
        router.push('/synteraiq');
    };

    // Get rich quick actions for Proposal IQ
    const quickActions = getQuickActionsForIQ('proposal');

    const sidebarTabs = [
        { id: 'insights', label: 'Insights', component: <ProposalInsightsSidebar /> },
        { id: 'workflow', label: 'Workflow', component: <ProposalWorkflowSidebar /> },
        { id: 'details', label: 'Details', component: <ProposalDetailsSidebar /> },
    ];

    return (
        <IQPanelView quickActions={quickActions} sidebarTabs={sidebarTabs} inputPlaceholder="Ask about proposals, templates, workflows, or get best practices..." >
            <Header
                backButton
                onBack={handleGoBack}
                title="Proposal IQ"
                description="Intelligent proposal creation and workflow automation"
                icon={<FileSignature className="h-4 w-4 text-blue-600" />}
                rightElements={
                    <>
                        <WithPermission
                            module="proposal_management"
                            action="create"
                            fallback={
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled
                                    className="text-xs opacity-50"
                                    title="You don't have permission to create proposals"
                                >
                                    <PlusIcon className="h-4 w-4 mr-1" />
                                    Create Proposal
                                </Button>
                            }
                        >
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateActiveView('create-proposal')}
                                className="text-xs"
                            >
                                <PlusIcon className="h-4 w-4 mr-1" />
                                Create Proposal
                            </Button>
                        </WithPermission>
                        <SidebarButton />
                    </>
                }
            />

            <ProposalsList
                proposals={paginatedProposals}
                selectedProposal={selectedProposal}
                onSelectProposal={handleProposalClick}
                currentPage={currentPage}
                totalPages={totalPages}
                page_size={pageSize}
                totalCount={totalCount}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
            />
        </IQPanelView>
    );
}