import { useApprovalIQ } from '@/app/finance/capex/approvals/ApprovalIQContext';
import { useMutateExecuteApprovalAction } from '@/src/features/approvals/api/useMutateExecuteApprovalAction';
import { Approval, ApprovalAction, ApprovalActions } from '@/src/features/approvals/model/types';
import { ApprovalsList } from '@/src/features/approvals/ui/ApprovalsList/ApprovalsList';
import { Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { FileSignature } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ApprovalDetailsSidebar } from '../../sidebars/ApprovalDetailsSidebar';
import { ApprovalWorkflowSidebar } from '../../sidebars/ApprovalWorkflowSidebar';
import { useEffect } from 'react';
import { ApprovalInsightsSidebar } from '../../sidebars/ApprovalInsightsSidebar';

export const ApprovalsListView = () => {

    const { approvals, selectedApproval, handleApprovalClick, handleApprovalAction, isLoading } = useApprovalIQ();
    const { SidebarButton, setActiveSidebarTabById } = useIqPanel();

    const router = useRouter();

    const handleGoBack = () => {
        router.push('/iq');
    };

    useEffect(() => {
        if (selectedApproval) {
            setActiveSidebarTabById('workflow');
        }
    }, [selectedApproval]);

    return (
        <IQPanelView

            inputPlaceholder="Ask about approvals, create new ones, or get insights..."

            quickActions={[
                {
                    id: 'create-proposal',
                    label: '📝 Create a new proposal',
                    userPrompt: 'Create a new approval',
                    href: '/finance/capex/proposals?view=list-proposals',
                }
            ]}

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
                description="AI-powered CapEx approval management"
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