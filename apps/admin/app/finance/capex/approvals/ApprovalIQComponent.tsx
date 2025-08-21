'use client';

import { IQPanel, IQPanelView } from '@synteraiq/design-system';
import { ApprovalsListView } from '@/app/finance/capex/approvals/views/ListApprovalView/ApprovalsListView';
import { ApprovalIQProvider } from '@/app/finance/capex/approvals/ApprovalIQContext';
import { IQPanelProvider } from '@synteraiq/design-system/components/iq-panel/components/IqPanelProvider';
import { useMutateChatMessage } from '@/src/features/chat/api/useMutateChatMessage';
import { ApprovalDetailsSidebar } from './sidebars/ApprovalDetailsSidebar';
import { ApprovalReasonView } from './views/ListApprovalView/ApprovalReasonView';

/*
* IQ Components have their own providers, views, sidebars and quick actions
* The providers are used to share state between the views, sidebars and quick actions. But are not required.
*/

// The inner component approach was to allow this root component to use the iq provider
const InnerApprovalIQComponent = () => {

    const InsightsSidebar = () => {
        return (
            <></>
        )
    }

    const views: IQPanelView[] = [
        {
            id: 'list-approvals',
            inputPlaceholder: 'Ask about approvals, create new ones, or get insights...',
            mainComponent: <ApprovalsListView />,
            sidebarTabs: [
                { id: 'insights', label: 'Insights', component: <InsightsSidebar /> },
                { id: 'details', label: 'Details', component: <ApprovalDetailsSidebar /> },
            ],

        },
        {
            id: 'approval-reason',
            inputPlaceholder: 'Ask about approvals, create new ones, or get insights...',
            mainComponent: <ApprovalReasonView />,
        },
    ];

    return (
        <ApprovalIQProvider>
            <IQPanel views={views} />
        </ApprovalIQProvider>
    );
};

// This has the IqPanel provider which allows to toggle the sidebar, change active views, etc
// It also has the custom component provider which allows to share state between the views, sidebars and quick actions
export const ApprovalIQComponent = () => {
    const chatMutation = useMutateChatMessage();

    const handleFetch = async (params: {
        message: string;
        agent_type: string;
        session_id?: string;
        context?: any;
    }) => {
        const data = await chatMutation.mutateAsync(params);
        return data;
    };

    return (
        <IQPanelProvider handleFetch={handleFetch}>
            <ApprovalIQProvider>
                <InnerApprovalIQComponent />
            </ApprovalIQProvider>
        </IQPanelProvider>
    );
};
