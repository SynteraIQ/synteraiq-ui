import { useFilteredQuickActions } from '@/src/features/platform/common/hooks/use-filtered-quick-actions';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { Proposal } from '@/src/features/playbooks/capex/proposals/model/types';
import { ProposalsList } from '@/src/features/playbooks/capex/proposals/ui/ProposalsList/ProposalsList';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useProposalIQ } from '@/src/features/playbooks/capex/providers/ProposalIQContext';
// Removed: PERMISSIONS - not needed for view-only access
import { Button, useIqPanel } from '@synteraiq/design-system';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { Plus } from 'lucide-react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { ProposalDetailsSidebar } from '../sidebars/ProposalDetailsSidebar';
import { ProposalInsightsSidebar } from '../sidebars/ProposalInsightsSidebar';
import { ProposalWorkflowSidebar } from '../sidebars/ProposalWorkflowSidebar';
// Removed: exportWithPermissions - READ is public to all authenticated users
import { useMemo } from 'react';

export const ProposalsListViewComponent = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const params = useParams();
    const slug = params?.slug as string;
    const playbookSlug = params?.playbookSlug as string;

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
    const { updateActiveView, handleActionExecution, setActiveSidebarTabById, setIsSidebarOpen } = useIqPanel();

    const handleGoBack = () => {
        // Navigate back to playbook home (AI Insights)
        router.push(`/${slug}/playbooks/${playbookSlug}`);
    };

    const handleAskAboutProposal = async (proposal: Proposal) => {
        // Select the proposal to show its details
        handleProposalClick(proposal);

        // Create a comprehensive context message including attachment info
        const attachmentInfo = proposal.attachment_count && proposal.attachment_count > 0
            ? `, Attachments: ${proposal.attachment_count} files`
            : '';

        const proposalContext = `Tell me about proposal "${proposal.name}" (${proposal.proposal_no}). Status: ${proposal.status_display || proposal.status}, Budget: ${proposal.amount_display || proposal.budgetDisplay || 'N/A'}, Department: ${proposal.department_name || 'N/A'}${attachmentInfo}. You can ask me about the proposal details, workflow, or any attached documents.`;

        // Note: The row chat trigger already opens the context session via openChatContext()
        // We wait a brief moment to ensure React state has propagated the sessionId before sending
        // This ensures the message is sent with the correct context session ID
        await new Promise(resolve => setTimeout(resolve, 100));

        // Use handleActionExecution to properly trigger the chat in the same panel
        // This will show the chat messages area and send the message with the session ID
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
        { id: 'details', label: 'Proposal', component: <ProposalDetailsSidebar /> },
    ];

    const handleEditProposal = (proposalId: string) => {
        updateActiveView('edit-proposal', { proposalId });
    };

    const handleViewProposal = (proposalId: string) => {
        updateActiveView('view-proposal', { proposalId });
    };

    const handleCreateProposal = () => {
        updateActiveView('create-proposal');
    };

    // Check if user has permission to create proposals
    const canCreate = hasPermissions('capex.proposal.create');

    return (
        <PlaybookIQPanelView
            quickActions={quickActions}
            sidebarTabs={sidebarTabs}
            inputPlaceholder="Ask about proposals, templates, workflows, or get best practices..."
        >
            <ProposalsList
                proposals={paginatedProposals}
                selectedProposal={selectedProposal}
                onSelectProposal={handleProposalClick}
                onAskAboutProposal={handleAskAboutProposal}
                onEditProposal={handleEditProposal}
                onViewProposal={handleViewProposal}
                additionalActions={
                    canCreate && (
                        <Button
                            variant="default"
                            size="sm"
                            onClick={handleCreateProposal}
                            className="h-7 px-2 text-xs"
                        >
                            <Plus className="h-3 w-3 mr-1" />
                            Create Proposal
                        </Button>
                    )
                }
            />
        </PlaybookIQPanelView>
    );
}

// No permission protection on the view itself - READ is public to all authenticated users
// CREATE permission is checked in CreateProposalView, UPDATE in EditProposalView
export const ProposalsListView = ProposalsListViewComponent;
