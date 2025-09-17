import { useProposalIQ } from '@/src/providers/ProposalIQContext';
import { ProposalsList } from '@/src/features/proposals/ui/ProposalsList/ProposalsList';
import { Button, Header, IQPanelView, useIqPanel, When } from '@synteraiq/design-system';
import { FileSignature, Link, PlusIcon } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { ProposalInsightsSidebar } from '../sidebars/ProposalInsightsSidebar';
import { ProposalWorkflowSidebar } from '../sidebars/ProposalWorkflowSidebar';
import { ProposalDetailsSidebar } from '../sidebars/ProposalDetailsSidebar';
import { Proposal } from '@/src/features/proposals/model/types';
import { getQuickActionsForIQ } from '@/src/config/iq-quick-actions';
import { WelcomeMessage } from '@/src/ui/WelcomeMessage/WelcomeMessage';
import { WithPermission } from '@/src/features/compliance/permission/withPermission';
import { useAuth } from '@/src/providers/AuthContext';
import { hasRequiredPermissions } from '@synteraiq/compliance-iq';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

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
    const { user } = useAuth();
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
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateActiveView('create-proposal')}
                            className="text-xs"
                            disabled={!hasRequiredPermissions(user?.permissions || [], PERMISSIONS.CAPEX_PROPOSAL.CREATE)}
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