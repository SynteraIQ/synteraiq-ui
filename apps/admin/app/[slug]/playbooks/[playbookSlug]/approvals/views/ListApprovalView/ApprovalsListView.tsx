import { useApprovalIQ } from '@/src/providers/ApprovalIQContext';
import { ApprovalsList } from '@/src/features/approvals/ui/ApprovalsList/ApprovalsList';
import { useIqPanel, linearTokens } from '@synteraiq/design-system';
import { PlaybookIQPanelView } from '../../components/PlaybookIQPanelView';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { ApprovalDetailsSidebar } from '../../sidebars/ApprovalDetailsSidebar';
import { ApprovalInsightsSidebar } from '../../sidebars/ApprovalInsightsSidebar';
import { ApprovalWorkflowSidebar } from '../../sidebars/ApprovalWorkflowSidebar';
import { useFilteredQuickActions } from '@/src/hooks/use-filtered-quick-actions';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

export const ApprovalsListViewComponent = () => {
    // Playbook context is guaranteed by layout - no need to check

    const { SidebarButton, handleActionExecution } = useIqPanel();
    const {
        approvals, // Use all approvals for client-side filtering
        selectedApproval,
        handleApprovalClick,
        handleApprovalAction,
        isLoading,
    } = useApprovalIQ();

    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const searchParams = useSearchParams();
    const slug = params?.slug as string;
    const playbookSlug = params?.playbookSlug as string;
    const colors = getPlaybookColors('capex');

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
        <PlaybookIQPanelView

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

            <ApprovalsList
                approvals={approvals}
                selectedApproval={selectedApproval}
                onSelectApproval={handleApprovalClick}
                onHandleAction={handleApprovalAction}
                isLoading={isLoading}
                onAskAboutApproval={handleAskAboutApproval}
            />
        </PlaybookIQPanelView>
    );
}

export const ApprovalsListView = exportWithPermissions(ApprovalsListViewComponent, [PERMISSIONS.CAPEX_APPROVAL.READ]);
