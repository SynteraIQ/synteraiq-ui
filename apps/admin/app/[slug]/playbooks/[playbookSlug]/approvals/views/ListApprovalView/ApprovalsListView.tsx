import { useApprovalIQ } from '@/src/features/playbooks/capex/providers/ApprovalIQContext';
import { ApprovalsList } from '@/src/features/playbooks/capex/approvals/ui/ApprovalsList/ApprovalsList';
import { useIqPanel } from '@synteraiq/design-system';
import { PlaybookIQPanelView } from '../../../components/PlaybookIQPanelView';
import { ApprovalDetailsSidebar } from '../../sidebars/ApprovalDetailsSidebar';
import { ApprovalInsightsSidebar } from '../../sidebars/ApprovalInsightsSidebar';
import { ApprovalWorkflowSidebar } from '../../sidebars/ApprovalWorkflowSidebar';
import { useFilteredQuickActions } from '@/src/features/platform/common/hooks/use-filtered-quick-actions';
// Removed: exportWithPermissions, PERMISSIONS - READ is public to all authenticated users
import type { Approval } from '@/src/features/playbooks/capex/approvals/model/types';

export const ApprovalsListViewComponent = () => {
    const { handleActionExecution } = useIqPanel();

    const {
        approvals,
        selectedApproval,
        handleApprovalClick,
        handleApprovalAction,
        isLoading,
        showOnlyMyApprovals,
        setShowOnlyMyApprovals,
        setSearchQuery,
        searchQuery,
        totalCount,
        currentPage,
        totalPages,
        pageSize,
        handlePageChange,
        handlePageSizeChange,
    } = useApprovalIQ();

    const handleAskAboutApproval = (approval: Approval) => {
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
        <PlaybookIQPanelView
            inputPlaceholder="Ask about pending approvals, delegation, escalations, or bulk actions..."
            quickActions={quickActions}
            isSidebarOpenByDefault={true}
            sidebarTabs={[
                { id: 'insights', label: 'Insights', component: <ApprovalInsightsSidebar /> },
                { id: 'workflow', label: 'Workflow', component: <ApprovalWorkflowSidebar /> },
                { id: 'details', label: 'Details', component: <ApprovalDetailsSidebar /> },
            ]}
        >
            <ApprovalsList
                approvals={approvals}
                selectedApproval={selectedApproval}
                onSelectApproval={handleApprovalClick}
                onHandleAction={handleApprovalAction}
                isLoading={isLoading}
                onAskAboutApproval={handleAskAboutApproval}
                showOnlyMyApprovals={showOnlyMyApprovals}
                onToggleMyApprovals={setShowOnlyMyApprovals}
                // Search props
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                // Pagination props
                totalCount={totalCount}
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
            />
        </PlaybookIQPanelView>
    );
}

// No permission protection on the view itself - READ is public to all authenticated users
// Action permissions (APPROVE/REJECT) are checked in ApprovalReasonView
export const ApprovalsListView = ApprovalsListViewComponent;
