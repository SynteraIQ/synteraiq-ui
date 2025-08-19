'use client';

import { IQPanel, IQPanelView } from '@synteraiq/design-system';
import { ProposalsListView } from './feature/proposal-list/ProposalsListView';
import { ProposalIQProvider } from './context/ProposalIQContext';
import { InsightsSidebar } from './feature/insights-sidebar/InsightsSidebar';
import { ProposalDetails } from './feature/proposal-details/ProposalDetails';
import { CreateProposalView } from './feature/create-proposal/CreateProposalView';

export const ProposalIQComponent = () => {

    const views: IQPanelView[] = [
        {
            id: 'list-proposals',
            inputPlaceholder: 'Ask about proposals, create new ones, or get insights...',
            mainComponent: <ProposalsListView />,
            sidebarTabs: [
                { id: 'insights', label: 'Insights', component: <InsightsSidebar /> },
                { id: 'details', label: 'Details', component: <ProposalDetails /> },
            ],
            quickActions: [
                {
                    id: 'create-proposal',
                    label: '📝 Create proposal',
                    userPrompt: 'Create a new proposal',
                    viewHref: 'create-proposal',
                },
                {
                    id: 'server-upgrade',
                    label: '💰 ₹50L for server upgrade',
                    userPrompt: 'Show me the ₹50L server upgrade proposal',
                },
                {
                    id: 'pending-approvals',
                    label: '📋 Show pending approvals',
                    userPrompt: 'Show all pending approval proposals',
                },
                {
                    id: 'calculate-roi',
                    label: '📊 Calculate ROI for ₹1Cr',
                    userPrompt: 'Calculate ROI for proposals worth ₹1Cr',
                    mockResponse: 'I\'m sorry, I still don\'t have the power to calculate ROI. But I\'m learning every day!',
                },
                {
                    id: 'track-status',
                    label: '🔍 Track proposal status',
                    userPrompt: 'Track the status of all proposals',
                },
                {
                    id: 'it-proposals',
                    label: '💻 IT department proposals',
                    userPrompt: 'Show all IT department proposals',
                    mockResponse: 'Here are the IT department proposals',
                },
                {
                    id: 'generate-template',
                    label: '📝 Generate template',
                    userPrompt: 'Generate a new proposal template',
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
                {
                    id: 'use-template',
                    label: '📝 Use template',
                    userPrompt: 'Use the proposal template',
                },
                {
                    id: 'copy-from-previous',
                    label: '📝 Copy from previous',
                    userPrompt: 'Copy from previous proposal',
                },
                {
                    id: 'view-recent',
                    label: '📊 View recent',
                    userPrompt: 'View recent proposals',
                },
            ]
        },
    ];

    return (
        <ProposalIQProvider>
            <IQPanel views={views} />
        </ProposalIQProvider>
    );
};