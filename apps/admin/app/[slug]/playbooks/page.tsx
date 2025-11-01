'use client';

import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { useRequiredSlug } from '@/src/shared/providers/SlugContext';
import { useAuth } from '@/src/shared/providers/AuthContext';
import { PlaybooksIQView } from './views/PlaybooksIQView';

export default function PlaybooksPage() {
    const { user } = useAuth();
    const { slug } = useRequiredSlug();

    const userName = user?.first_name || user?.email?.split('@')[0] || 'User';
    const userRole = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';

    const views: IQPanelViewType[] = [
        {
            id: 'playbooks-list',
            mainComponent: (
                <PlaybooksIQView
                    userName={userName}
                    userRole={userRole}
                    accountSlug={slug}
                />
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}
