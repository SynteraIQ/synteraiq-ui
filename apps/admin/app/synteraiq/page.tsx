'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { IQsListView } from './views/IQsListView/IQsListView';

// This has the IQPanelWrapper of the IQPanel provider which allows to toggle the sidebar, change active views, etc
// It also has the custom component provider which allows to share state between the views, sidebars and quick actions
export default function IQPage() {

    const views: IQPanelViewType[] = [
        {
            id: 'list-iqs',
            mainComponent: <IQsListView />,

        },

    ];

    return (
        <IQPanelWrapper>
            <IQsProvider>
                <IQPanel views={views} />
            </IQsProvider>
        </IQPanelWrapper>
    );
};
