'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { WorkspaceIQView } from './views/WorkspaceIQView';
import { useAuth } from '@/src/providers/AuthContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';

export default function WorkspaceIQPage() {
    const { user } = useAuth();
    const { slug } = useRequiredSlug();
    
    const userName = user?.first_name || user?.email?.split('@')[0] || 'User';

    const views: IQPanelViewType[] = [
        {
            id: 'workspace-iq',
            mainComponent: (
                <WorkspaceIQView 
                    userName={userName}
                    accountSlug={slug}
                />
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQsProvider>
                <IQPanel views={views} />
            </IQsProvider>
        </IQPanelWrapper>
    );
}