import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { Proposal } from '@/src/features/proposals/model/types';
import { ProposalsList } from '@/src/features/proposals/ui/ProposalsList/ProposalsList';
import { useAuth } from '@/src/providers/AuthContext';
import { useProposalIQ } from '@/src/providers/ProposalIQContext';
import { WelcomeMessage } from '@/src/ui/WelcomeMessage/WelcomeMessage';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { Button, Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { FileSignature, PlusIcon } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { ProposalDetailsSidebar } from '../sidebars/ProposalDetailsSidebar';
import { ProposalInsightsSidebar } from '../sidebars/ProposalInsightsSidebar';
import { ProposalWorkflowSidebar } from '../sidebars/ProposalWorkflowSidebar';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { useMemo } from 'react';

export const ProposalsListViewComponent = () => {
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
    const { user } = useAuth();
    const { hasPermissions } = usePermissions();
    const { updateActiveView, SidebarButton, handleActionExecution, setActiveSidebarTabById, setIsSidebarOpen } = useIqPanel();
    const router = useRouter();
    const pathname = usePathname();


    const handleGoBack = () => {
        // Extract slug from pathname
        const pathSegments = pathname?.split('/').filter(Boolean) || [];
        const slug = pathSegments[0];
        router.push(`/${slug}/finance/capex`);
    };

    const handleAskAboutProposal = (proposal: Proposal) => {
        // Select the proposal to show its details
        handleProposalClick(proposal);

        // Create a comprehensive context message including attachment info
        const attachmentInfo = proposal.attachment_count && proposal.attachment_count > 0
            ? `, Attachments: ${proposal.attachment_count} files`
            : '';

        const proposalContext = `Tell me about proposal "${proposal.name}" (${proposal.proposal_no}). Status: ${proposal.status_display || proposal.status}, Budget: ${proposal.amount_display || proposal.budgetDisplay || 'N/A'}, Department: ${proposal.department_name || 'N/A'}${attachmentInfo}. You can ask me about the proposal details, workflow, or any attached documents.`;

        // Use handleActionExecution to properly trigger the chat in the same panel
        // This will show the chat messages area and send the message
        handleActionExecution({
            id: `ask-proposal-${proposal.id}`,
            label: 'Ask about proposal',
            userPrompt: proposalContext
        });
    };

    // Get rich quick actions for Proposal IQ filtered by permissions
    const quickActions = useFilteredQuickActions('proposal');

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
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateActiveView('create-proposal')}
                            className="text-xs"
                            disabled={!hasPermissions(PERMISSIONS.CAPEX_PROPOSAL.CREATE)}
                        >
                            <PlusIcon className="h-4 w-4 mr-1" />
                            Create Proposal
                        </Button>

                        <SidebarButton />
                    </>
                }
            />

            <div className="px-4 py-1">
                <WelcomeMessage className="mb-3" />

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
                    onAskAboutProposal={handleAskAboutProposal}
                />
            </div>
        </IQPanelView>
    );
}

export const ProposalsListView = exportWithPermissions(ProposalsListViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.READ]);
