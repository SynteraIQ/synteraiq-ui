import { ApprovalActions } from '@/src/features/approvals/model/types';
import { FormApprovalReason } from '@/src/features/approvals/ui/FormApprovalReason/FormApprovalReason';
import { Card, CardContent, Header, useIqPanel, When } from '@synteraiq/design-system';
import { ShieldQuestionMark } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';

export const ApprovalReasonView = () => {
    const router = useRouter();

    const { viewProps, updateActiveView } = useIqPanel();

    const action = viewProps.action;
    const approvalId = viewProps.approvalId;

    const handleGoBack = () => {
        updateActiveView('list-approvals');
    };

    const isActionValid = (action?: string | null) => {
        if (!action) return false;

        const validActions = [ApprovalActions.REJECT, ApprovalActions.HOLD];

        return validActions.map(a => a.toString()).includes(action);
    }

    const handleSuccessSubmit = () => {
        toast.success('Approval action executed successfully');
        handleGoBack();
    };

    const handleErrorSubmit = (error: Error) => {
        toast.error(error.message || 'Failed to execute approval action');
    };

    useEffect(() => {
        if (!isActionValid(action) || !approvalId) {
            toast.error('The action is not valid');
            handleGoBack();
        }
    }, [action, approvalId]);

    return (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Header
                backButton
                onBack={handleGoBack}
                title="Reason"
                description="Give a reason for the action"
                icon={<ShieldQuestionMark className="h-4 w-4 text-blue-600" />}
            />
            <When condition={isActionValid(action) && !!approvalId}>
                <Card className="p-4">
                    <CardContent>
                        <FormApprovalReason
                            action={action as typeof ApprovalActions[keyof typeof ApprovalActions]}
                            approvalId={approvalId as string}
                            onSuccess={handleSuccessSubmit}
                            onError={handleErrorSubmit}
                        />
                    </CardContent>
                </Card>
            </When>
        </div>
    );
}