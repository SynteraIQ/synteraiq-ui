'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { DepartmentsIQView } from '../governance/departments/views/DepartmentsIQView';
import { CreateDepartmentView } from '../governance/departments/views/CreateDepartmentView';
import { useAuth } from '@/src/providers/AuthContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';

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
        {
            id: 'create-department',
            mainComponent: (
                <CreateDepartmentView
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
