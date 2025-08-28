'use client';

import { ProposalIQProvider } from '@/app/finance/capex/proposals/ProposalIQContext';
import { CreateProposalView } from '@/app/finance/capex/proposals/views/CreateProposalView';
import { ProposalsListView } from '@/app/finance/capex/proposals/views/ProposalsListView';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { EditProposalView } from './views/EditProposalView';


// This has the IQPanelWrapper of the IQPanel provider which allows to toggle the sidebar, change active views, etc
// It also has the custom component provider which allows to share state between the views, sidebars and quick actions
export default function ProposalIQPage() {


    const views: IQPanelViewType[] = [
        {
            id: 'list-proposals',
            mainComponent: <ProposalsListView />,

        },
        {
            id: 'create-proposal',
            mainComponent: <CreateProposalView />,
        },
        {
            id: 'edit-proposal',
            mainComponent: <EditProposalView />,
        },
    ];

    return (
        <IQPanelWrapper>
            <ProposalIQProvider>
                <IQPanel views={views} />
            </ProposalIQProvider>
        </IQPanelWrapper>
    );
};
