'use client';

import { WorkspaceIQProvider } from '@/src/providers/WorkspaceIQContext';
import { WorkspacesListView } from './views/WorkspacesListView';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';

export default function WorkspaceIQPage() {
    const views: IQPanelViewType[] = [
        {
            id: 'list-workspaces',
            mainComponent: <WorkspacesListView />,
        },
    ];

    return (
        <IQPanelWrapper>
            <WorkspaceIQProvider>
                <IQPanel views={views} />
            </WorkspaceIQProvider>
        </IQPanelWrapper>
    );
};