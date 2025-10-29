import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { Proposal } from '@/src/features/proposals/model/types';
import { ProposalsList } from '@/src/features/proposals/ui/ProposalsList/ProposalsList';
import { useAuth } from '@/src/providers/AuthContext';
import { useProposalIQ } from '@/src/providers/ProposalIQContext';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { Button, IQPanelView, useIqPanel, PlaybookSubNavWithDropdown, getPlaybookColors, linearTokens } from '@synteraiq/design-system';
import { PlusIcon } from 'lucide-react';
import { usePathname, useRouter, useParams, useSearchParams } from 'next/navigation';
import { ProposalDetailsSidebar } from '../sidebars/ProposalDetailsSidebar';
import { ProposalInsightsSidebar } from '../sidebars/ProposalInsightsSidebar';
import { ProposalWorkflowSidebar } from '../sidebars/ProposalWorkflowSidebar';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { CAPEX_SUBMENU_TABS_V2 } from '@/src/config/playbook-navigation-v2';
import { useRequiredPlaybookContext } from '@/src/hooks/usePlaybookContext';
import { PlaybookRequiredError } from '@/src/components/PlaybookRequired';
import { useMemo } from 'react';

export const ProposalsListViewComponent = () => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const params = useParams();
    const slug = params?.slug as string;
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
    const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
    const colors = getPlaybookColors('capex');

    // Require playbook context
    let playbookId: string | null = null;
    try {
        const context = useRequiredPlaybookContext();
        playbookId = context.playbookId;
    } catch (error) {
        return (
            <PlaybookRequiredError
                entityName="Proposals"
                tabs={CAPEX_SUBMENU_TABS_V2}
                pathname={pathname}
                searchParams={searchParams}
                prefix={prefix}
            />
        );
    }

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
            <PlaybookSubNavWithDropdown
                playbook={{
                    name: 'AI CapEx Assistant',
                    slug: 'capex',
                    color: colors.hex
                }}
                tabs={CAPEX_SUBMENU_TABS_V2}
                baseHref={prefix + '/finance/capex'}
                currentPath={pathname}
                queryParams={searchParams}
                onNavigate={(path) => router.push(path)}
            />

            <ProposalsList
                proposals={paginatedProposals}
                selectedProposal={selectedProposal}
                onSelectProposal={handleProposalClick}
                onAskAboutProposal={handleAskAboutProposal}
            />
        </IQPanelView>
    );
}

export const ProposalsListView = exportWithPermissions(ProposalsListViewComponent, [PERMISSIONS.CAPEX_PROPOSAL.READ]);
