'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AccountIQLanding } from './views/AccountIQLanding';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { useAccountPlaybooks } from '@/src/features/platform/playbooks/hooks/usePlaybooks';
import type { Playbook } from '@/src/features/platform/playbooks/hooks/usePlaybooks';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';

export default function AccountPage() {
    const { slug } = useRequiredSlug();
    const router = useRouter();
    const { user } = useAuth();

    // Get account playbooks to check if we should redirect to first assistant
    const { playbooks, loading } = useAccountPlaybooks(user?.account_id);

    // Redirect to first assistant if available
    useEffect(() => {
        if (!loading && playbooks && playbooks.length > 0) {
            // Get first standard product playbook
            const firstAssistant = playbooks.find((pb: Playbook) => pb.playbook_type === 'standard_product');
            if (firstAssistant) {
                router.replace(`/${slug}/playbooks/${firstAssistant.slug}`);
            }
        }
    }, [loading, playbooks, slug, router]);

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
                window.location.href = `/${slug}/workspaces`;
            }
        },
        {
            id: 'qa-invite-user',
            label: 'Invite User',
            description: 'Invite a new user',
            onClick: () => {
                window.location.href = `/${slug}/users?action=invite`;
            }
        },
        {
            id: 'qa-roles',
            label: 'Create Role',
            description: 'Create a new role',
            onClick: () => {
                window.location.href = `/${slug}/roles`;
            }
        }
    ];

    return (
        <IQPanelWrapper quickActions={quickActions}>
            <IQPanel views={views} />
        </IQPanelWrapper>
    );
}