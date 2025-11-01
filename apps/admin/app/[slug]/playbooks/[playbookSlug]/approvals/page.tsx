'use client';

import { ApprovalIQProvider } from '@/src/capex/providers/ApprovalIQContext';
import { ApprovalsListView } from './views/ListApprovalView/ApprovalsListView';
import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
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