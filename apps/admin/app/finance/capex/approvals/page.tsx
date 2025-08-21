'use client';

import { ApprovalIQProvider } from '@/app/finance/capex/approvals/ApprovalIQContext';
import { ApprovalsListView } from '@/app/finance/capex/approvals/views/ListApprovalView/ApprovalsListView';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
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