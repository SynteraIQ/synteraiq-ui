import { ApprovalActions, getApprovalActionSuccessMessage } from '@/src/features/playbooks/capex/approvals/model/types';
import { FormApprovalReason } from '@/src/features/playbooks/capex/approvals/ui/FormApprovalReason/FormApprovalReason';
import { showErrorToast } from '@/src/features/platform/common/utils/error-handler';
import { Card, CardContent, Header, IQPanelView, useIqPanel, When } from '@synteraiq/design-system';
import { ShieldQuestionMark } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { ApprovalInsightsSidebar } from '../../sidebars/ApprovalInsightsSidebar';
import { ApprovalWorkflowSidebar } from '../../sidebars/ApprovalWorkflowSidebar';
import { ApprovalDetailsSidebar } from '../../sidebars/ApprovalDetailsSidebar';
import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

export const ApprovalReasonViewComponent = () => {
    const router = useRouter();

    const { viewProps, updateActiveView } = useIqPanel();

    const action = viewProps.action;
    const approvalId = viewProps.approvalId;
    const workflow_run_id = viewProps.workflow_run_id;  // 🆕 Get from view props
    const step_id = viewProps.step_id;                  // 🆕 Get from view props

    const handleGoBack = () => {
        updateActiveView('list-approvals');
    };

    const isActionValid = (action?: string | null) => {
        if (!action) return false;

        const validActions = [ApprovalActions.REJECT, ApprovalActions.HOLD, ApprovalActions.RELEASE];

        return validActions.map(a => a.toString()).includes(action);
    }

    const handleSuccessSubmit = () => {
        toast.success(getApprovalActionSuccessMessage(action as string));
        handleGoBack();
    };

    const handleErrorSubmit = (error: Error) => {
        showErrorToast(error);
    };

    useEffect(() => {
        if (!isActionValid(action) || !approvalId) {
            toast.error('The action is not valid');
            handleGoBack();
        }
    }, [action, approvalId]);

    // Memoize sidebarTabs to prevent infinite re-renders
    // IQPanelView's useEffect depends on sidebarTabs, so creating new array on every render causes loops
    const sidebarTabs = useMemo(() => [
        { id: 'insights', label: 'Insights', component: <ApprovalInsightsSidebar /> },
        { id: 'workflow', label: 'Workflow', component: <ApprovalWorkflowSidebar /> },
        { id: 'details', label: 'Details', component: <ApprovalDetailsSidebar /> },
    ], []);

    return (
        <IQPanelView
            sidebarTabs={sidebarTabs}
        >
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
                            workflow_run_id={workflow_run_id as string}  // 🆕 Pass workflow info
                            step_id={step_id as string}                  // 🆕 Pass step info
                            onSuccess={handleSuccessSubmit}
                            onError={handleErrorSubmit}
                        />
                    </CardContent>
                </Card>
            </When>
        </IQPanelView>
    );
}

export const ApprovalReasonView = exportWithPermissions(ApprovalReasonViewComponent, [PERMISSIONS.CAPEX_APPROVAL.APPROVE, PERMISSIONS.CAPEX_APPROVAL.REJECT, PERMISSIONS.CAPEX_APPROVAL.HOLD, PERMISSIONS.CAPEX_APPROVAL.RELEASE]);
