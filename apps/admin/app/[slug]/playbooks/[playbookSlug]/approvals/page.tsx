'use client';

import { ApprovalIQProvider } from '@/src/features/playbooks/capex/providers/ApprovalIQContext';
import { ApprovalsListView } from './views/ListApprovalView/ApprovalsListView';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { ApprovalReasonView } from './views/ListApprovalView/ApprovalReasonView';

export default function ApprovalIQPage() {
    const views: IQPanelViewType[] = [
        {
            id: 'list-approvals',
            mainComponent: <ApprovalsListView />,
        },
        {
            id: 'approval-reason',
            mainComponent: <ApprovalReasonView />,
        },
    ];

    return (
        <IQPanelWrapper>
            <ApprovalIQProvider>
                <IQPanel views={views} />
            </ApprovalIQProvider>
        </IQPanelWrapper>
    );
};