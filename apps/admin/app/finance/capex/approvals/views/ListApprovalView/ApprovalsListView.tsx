import { Button, Header, useIqPanel, When } from '@synteraiq/design-system';
import { ChartBar, FileSignature } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ApprovalsList } from '@/src/features/approvals/ui/ApprovalsList/ApprovalsList';
import { useApprovalIQ } from '@/app/finance/capex/approvals/ApprovalIQContext';
import { Approval, ApprovalAction, ApprovalActions } from '@/src/features/approvals/model/types';
import { useMutateExecuteApprovalAction } from '@/src/features/approvals/api/useMutateExecuteApprovalAction';
import { toast } from 'sonner';

export const ApprovalsListView = () => {

    const { approvals, selectedApproval, handleApprovalClick } = useApprovalIQ();
    const { isSidebarOpen, setIsSidebarOpen, setActiveSidebarTabById, updateActiveView } = useIqPanel();

    const { mutateAsync: executeApprovalAction, isPending: isLoading } = useMutateExecuteApprovalAction();

    const router = useRouter();

    const handleInsightsClick = () => {
        setIsSidebarOpen(true);
        setActiveSidebarTabById('insights');
    };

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
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Header
                backButton
                onBack={handleGoBack}
                title="Approval IQ"
                description="AI-powered CapEx approval management"
                icon={<FileSignature className="h-4 w-4 text-blue-600" />}
                rightElements={
                    <When condition={!isSidebarOpen}>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={handleInsightsClick}
                            className="text-xs"
                        >
                            <ChartBar className="h-4 w-4 mr-1" />
                            Insights
                        </Button>
                    </When>
                }
            />

            <ApprovalsList
                approvals={approvals}
                selectedApproval={selectedApproval}
                onSelectApproval={handleApprovalClick}
                onHandleAction={handleAction}
                isLoading={isLoading}
            />
        </div>
    );
}