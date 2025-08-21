'use client';

import { ApprovalIQProvider } from '@/app/finance/capex/approvals/ApprovalIQContext';
import { ApprovalsListView } from '@/app/finance/capex/approvals/views/ListApprovalView/ApprovalsListView';
import { IQPanel, IQPanelProvider, IQPanelView } from '@synteraiq/design-system';
import { ApprovalDetailsSidebar } from './sidebars/ApprovalDetailsSidebar';
import { ApprovalReasonView } from './views/ListApprovalView/ApprovalReasonView';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';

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
            quickActions: [
                {
                    id: 'create-proposal',
                    label: '📝 Create a new proposal',
                    userPrompt: 'Create a new approval',
                    href: '/finance/capex/proposals?view=list-proposals',
                }
            ]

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


    return (
        <IQPanelWrapper>
            <ApprovalIQProvider>
                <InnerApprovalIQComponent />
            </ApprovalIQProvider>
        </IQPanelWrapper>
    );
};
