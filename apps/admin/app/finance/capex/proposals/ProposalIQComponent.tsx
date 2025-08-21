'use client';

import { ProposalIQProvider } from '@/app/finance/capex/proposals/ProposalIQContext';
import { ProposalDetailsSidebar } from '@/app/finance/capex/proposals/sidebars/ProposalDetailsSidebar';
import { CreateProposalView } from '@/app/finance/capex/proposals/views/CreateProposalView';
import { ProposalsListView } from '@/app/finance/capex/proposals/views/ListProposalView/ProposalsListView';
import { ProposalInsightsPanel } from '@/src/features/proposals/ui/ProposalInsightsPanel';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelView } from '@synteraiq/design-system';

/*
* IQ Components have their own providers, views, sidebars and quick actions
* The providers are used to share state between the views, sidebars and quick actions. But are not required.
*/

// The inner component approach was to allow this root component to use the iq provider
const InnerProposalIQComponent = () => {

    const InsightsSidebar = () => {
        return (
            <ProposalInsightsPanel sessionId={''} />
        )
    }

    const views: IQPanelView[] = [
        {
            id: 'list-proposals',
            inputPlaceholder: 'Ask about proposals, create new ones, or get insights...',
            mainComponent: <ProposalsListView />,
            sidebarTabs: [
                { id: 'insights', label: 'Insights', component: <InsightsSidebar /> },
                { id: 'details', label: 'Details', component: <ProposalDetailsSidebar /> },
            ],
            quickActions: [
                {
                    id: 'create-proposal',
                    label: '📝 Create proposal',
                    userPrompt: 'Create a new proposal',
                    viewHref: 'create-proposal',
                }
            ]
        },
        {
            id: 'create-proposal',
            inputPlaceholder: 'Type your proposal details here...',
            mainComponent: <CreateProposalView />,
            sidebarTabs: [
                { id: 'insights', label: 'Insights', component: <InsightsSidebar /> }
            ],
            quickActions: [

            ]
        },
    ];

    return (
        <ProposalIQProvider>
            <IQPanel views={views} />
        </ProposalIQProvider>
    );
};

// This has the IQPanelWrapper of the IQPanel provider which allows to toggle the sidebar, change active views, etc
// It also has the custom component provider which allows to share state between the views, sidebars and quick actions
export const ProposalIQComponent = () => {

    return (
        <IQPanelWrapper>
            <ProposalIQProvider>
                <InnerProposalIQComponent />
            </ProposalIQProvider>
        </IQPanelWrapper>
    );
};
