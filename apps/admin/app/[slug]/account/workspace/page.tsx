'use client';

import { WorkspaceIQProvider } from '@/src/providers/WorkspaceIQContext';
import { WorkspacesListView } from './views/WorkspacesListView';
import { CreateWorkspaceView } from './views/CreateWorkspaceView';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';

// This has the IQPanelWrapper of the IQPanel provider which allows to toggle the sidebar, change active views, etc
// It also has the custom component provider which allows to share state between the views, sidebars and quick actions
export default function WorkspaceIQPage() {
    const views: IQPanelViewType[] = [
        {
            id: 'list-workspaces',
            mainComponent: <WorkspacesListView />,
        },
        {
            id: 'create-workspace',
            mainComponent: <CreateWorkspaceView />,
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