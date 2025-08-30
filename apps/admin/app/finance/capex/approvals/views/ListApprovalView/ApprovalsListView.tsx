import { useApprovalIQ } from '@/app/finance/capex/approvals/ApprovalIQContext';
import { ApprovalsList } from '@/src/features/approvals/ui/ApprovalsList/ApprovalsList';
import { Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { FileSignature } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ApprovalDetailsSidebar } from '../../sidebars/ApprovalDetailsSidebar';
import { ApprovalInsightsSidebar } from '../../sidebars/ApprovalInsightsSidebar';
import { ApprovalWorkflowSidebar } from '../../sidebars/ApprovalWorkflowSidebar';
import { getQuickActionsForIQ } from '@/src/config/iq-quick-actions';

export const ApprovalsListView = () => {

    const { SidebarButton } = useIqPanel();
    const { approvals, selectedApproval, handleApprovalClick, handleApprovalAction, isLoading } = useApprovalIQ();

    const router = useRouter();

    const handleGoBack = () => {
        router.push('/synteraiq');
    };

    // Get rich quick actions for Approval IQ
    const quickActions = getQuickActionsForIQ('approval');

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
                approvals={approvals}
                selectedApproval={selectedApproval}
                onSelectApproval={handleApprovalClick}
                onHandleAction={handleApprovalAction}
                isLoading={isLoading}
            />
        </IQPanelView>
    );
}