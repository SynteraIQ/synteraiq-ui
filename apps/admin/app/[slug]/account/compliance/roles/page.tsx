'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { RoleIQView } from './views/RoleIQView';
import { CreateRoleView } from './views/CreateRoleView';
import { useAuth } from '@/src/providers/AuthContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { RolesIQProvider } from '@/src/providers/RolesIQContext';

export default function RoleIQPage() {
    const { user } = useAuth();
    const { slug } = useRequiredSlug();
    
    const userName = user?.first_name || user?.email?.split('@')[0] || 'User';
    const userRole = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';

    const views: IQPanelViewType[] = [
        {
            id: 'roles-list',
            mainComponent: (
                <RoleIQView
                    userName={userName}
                    userRole={userRole}
                    accountSlug={slug}
                />
            ),
        },
        {
            id: 'create-role',
            mainComponent: (
                <CreateRoleView
                    accountSlug={slug}
                />
            ),
        },
    ];

    return (
        <IQPanelWrapper>
            <IQsProvider>
                <RolesIQProvider>
                    <IQPanel views={views} />
                </RolesIQProvider>
            </IQsProvider>
        </IQPanelWrapper>
    );
}