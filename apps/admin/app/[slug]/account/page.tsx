'use client';

import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AccountIQLanding } from './views/AccountIQLanding';
import { useRequiredSlug } from '@/src/providers/SlugContext';

export default function AccountPage() {
    const { slug } = useRequiredSlug();

    const views: IQPanelViewType[] = [
        {
            id: 'account-landing',
            mainComponent: (
                <AccountIQLanding
                    accountSlug={slug}
                />
            ),
        },
    ];

    const quickActions = [
        {
            id: 'qa-bu',
            label: 'Business Units',
            description: 'Manage Business Units',
            onClick: () => {
                window.location.href = `/${slug}/account/workspaces`;
            }
        },
        {
            id: 'qa-invite-user',
            label: 'Invite User',
            description: 'Invite a new user',
            onClick: () => {
                window.location.href = `/${slug}/account/users?action=invite`;
            }
        },
        {
            id: 'qa-roles',
            label: 'Create Role',
            description: 'Create a new role',
            onClick: () => {
                window.location.href = `/${slug}/account/roles`;
            }
        }
    ];

    return (
        <IQPanelWrapper quickActions={quickActions}>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}