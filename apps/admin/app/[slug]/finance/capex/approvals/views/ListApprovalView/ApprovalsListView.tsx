import { useApprovalIQ } from '@/src/providers/ApprovalIQContext';
import { ApprovalsList } from '@/src/features/approvals/ui/ApprovalsList/ApprovalsList';
import { Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { FileSignature } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { ApprovalDetailsSidebar } from '../../sidebars/ApprovalDetailsSidebar';
import { ApprovalInsightsSidebar } from '../../sidebars/ApprovalInsightsSidebar';
import { ApprovalWorkflowSidebar } from '../../sidebars/ApprovalWorkflowSidebar';
import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

export const ApprovalsListViewComponent = () => {

    const { SidebarButton, handleActionExecution } = useIqPanel();
    const {
        paginatedApprovals,
        selectedApproval,
        handleApprovalClick,
        handleApprovalAction,
        isLoading,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        handlePageChange,
        handlePageSizeChange,
        searchQuery,
        setSearchQuery,
    } = useApprovalIQ();

    const router = useRouter();
    const pathname = usePathname();

    const handleGoBack = () => {
        // Extract slug from pathname
        const pathSegments = pathname?.split('/').filter(Boolean) || [];
        const slug = pathSegments[0];
        router.push(`/${slug}/finance/capex`);
    };

    const handleAskAboutApproval = (approval: any) => {
        // Select the approval to show its details
        handleApprovalClick(approval);

        // Include attachment info if available - check both top level and proposal_details
        const attachmentCount = approval.attachment_count || approval.proposal_details?.attachment_count;
        const attachmentInfo = attachmentCount && attachmentCount > 0
            ? `, Attachments: ${attachmentCount} files`
            : '';

        // Create a comprehensive context message with approval and attachment details
        const approvalContext = `Tell me about approval for proposal "${approval.proposal_name}" (${approval.proposal_details?.proposal_no || 'N/A'}). Status: ${approval.status}, Current Step: ${approval.current_step_name || 'N/A'}, Department: ${approval.department || 'N/A'}${attachmentInfo}. You can ask me about the approval workflow, attached documents, or help with approval decisions.`;

        // Use handleActionExecution to properly trigger the chat in the same panel
        handleActionExecution({
            id: `ask-approval-${approval.id}`,
            label: 'Ask about approval',
            userPrompt: approvalContext
        });
    };

    // Get rich quick actions for Approval IQ filtered by permissions
    const quickActions = useFilteredQuickActions('approval');

    return (
        <IQPanelView

            inputPlaceholder="Ask about pending approvals, delegation, escalations, or bulk actions..."

            quickActions={quickActions}

            isSidebarOpenByDefault={true}
            // Avoid passing props to these components. Use the provider instead
            sidebarTabs={[
                { id: 'insights', label: 'Insights', component: <ApprovalInsightsSidebar /> },
                { id: 'workflow', label: 'Workflow', component: <ApprovalWorkflowSidebar /> },
                { id: 'details', label: 'Details', component: <ApprovalDetailsSidebar /> },
            ]}

        >
            <Header
                backButton
                onBack={handleGoBack}
                title="Approval IQ"
                description="Streamlined approval workflows with smart routing"
                icon={<FileSignature className="h-4 w-4 text-blue-600" />}
                rightElements={
                    <SidebarButton />
                }
            />

            <ApprovalsList
                approvals={paginatedApprovals}
                selectedApproval={selectedApproval}
                onSelectApproval={handleApprovalClick}
                onHandleAction={handleApprovalAction}
                isLoading={isLoading}
                currentPage={currentPage}
                totalPages={totalPages}
                page_size={pageSize}
                totalCount={totalCount}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onAskAboutApproval={handleAskAboutApproval}
            />
        </IQPanelView>
    );
}

export const ApprovalsListView = exportWithPermissions(ApprovalsListViewComponent, [PERMISSIONS.CAPEX_APPROVAL.READ]);
