'use client';

import { ProposalIQProvider } from '@/src/providers/ProposalIQContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { ExampleView } from './views/ExampleView';

// This has the IQPanelWrapper of the IQPanel provider which allows to toggle the sidebar, change active views, etc
// It also has the custom component provider which allows to share state between the views, sidebars and quick actions
export default function ProposalIQPage() {


    const views: IQPanelViewType[] = [
        {
            id: 'example',
            mainComponent: <ExampleView />,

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
