import { useApprovalIQ } from '@/app/finance/capex/approvals/ApprovalIQContext';
import { useMutateExecuteApprovalAction } from '@/src/features/approvals/api/useMutateExecuteApprovalAction';
import { Approval, ApprovalAction, ApprovalActions } from '@/src/features/approvals/model/types';
import { ApprovalsList } from '@/src/features/approvals/ui/ApprovalsList/ApprovalsList';
import { Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { FileSignature } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ApprovalDetailsSidebar } from '../../sidebars/ApprovalDetailsSidebar';

export const ApprovalsListView = () => {

    const { approvals, selectedApproval, handleApprovalClick } = useApprovalIQ();
    const { updateActiveView, SidebarButton } = useIqPanel();

    const { mutateAsync: executeApprovalAction, isPending: isLoading } = useMutateExecuteApprovalAction();

    const router = useRouter();

    const handleGoBack = () => {
        router.push('/iq');
    };

    const handleAction = async (approval: Approval, action: ApprovalAction) => {
        if (action !== ApprovalActions.APPROVE) {
            updateActiveView('approval-reason', {
                action,
                approvalId: approval.id
            });
            return
        }

        try {
            await executeApprovalAction({
                id: approval.id,
                action,
            });
            toast.success('Approval action executed successfully');
        } catch (error) {
            console.error(error);
            toast.error((error as Error)?.message || 'Failed to approve');
        }
    };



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

            isSidebarOpen={false}
            sidebarTabs={[
                { id: 'insights', label: 'Insights', component: <></> },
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
                onHandleAction={handleAction}
                isLoading={isLoading}
            />
        </IQPanelView>
    );
}