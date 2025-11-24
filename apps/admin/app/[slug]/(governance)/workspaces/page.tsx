'use client';

import { WorkspaceIQProvider } from '@/src/features/platform/workspace/providers/WorkspaceIQContext';
import { WorkspacesListView } from './views/WorkspacesListView';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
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