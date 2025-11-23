'use client';

import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { DepartmentsIQView } from './views/DepartmentsIQView';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';

export default function AccountDepartmentsPage() {
    const { user } = useAuth();
    const { slug } = useRequiredSlug();

    const userName = user?.first_name || user?.email?.split('@')[0] || 'User';
    const userRole = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';

    const views: IQPanelViewType[] = [
        {
            id: 'departments-list',
            mainComponent: (
                <DepartmentsIQView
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
