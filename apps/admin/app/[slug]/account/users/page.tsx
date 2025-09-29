'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { UsersIQView } from '../governance/users/views/UsersIQView';
import { useAuth } from '@/src/providers/AuthContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { InviteUserView } from '../governance/users/views/InviteUserView';
import { AddUserView } from '../governance/users/views/AddUserView';

export default function AccountUsersPage() {
    const { user } = useAuth();
    const { slug } = useRequiredSlug();

    const userName = user?.first_name || user?.email?.split('@')[0] || 'User';
    const userRole = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';

    const views: IQPanelViewType[] = [
        {
            id: 'users-list',
            mainComponent: (
                <UsersIQView
                    userName={userName}
                    userRole={userRole}
                    accountSlug={slug}
                />
            ),
        },
        {
            id: 'invite-user',
            mainComponent: (
                <InviteUserView
                    accountSlug={slug}
                />
            ),
        },
        {
            id: 'add-user',
            mainComponent: (
                <AddUserView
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
