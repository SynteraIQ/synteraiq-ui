'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { SynteraIQLanding } from '../synteraiq/views/IQsListView/SynteraIQLanding';
import { useAuth } from '@/src/providers/AuthContext';
import { NoRoleView } from '@/src/ui/NoRoleView/NoRoleView';

// Hook to get user info from authentication
function useUserInfo(): { role: 'operator' | 'sme' | 'admin'; name: string } {
    const { user } = useAuth();
    
    const role = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';
    const displayName = user?.first_name || 
                       user?.email?.split('@')[0] || 
                       'User';
    
    return {
        role,
        name: displayName
    };
}

// Shows IQ list directly at /<slug>
export default function SlugDashboardPage() {
    const { user } = useAuth();
    const { role: userRole, name: userName } = useUserInfo();

    // Check if user has no roles assigned
    const hasNoRoles = !user?.roles || user.roles.length === 0;

    // Show NoRoleView if user has no roles
    if (hasNoRoles) {
        return (
            <NoRoleView 
                userEmail={user?.email}
                accountName={user?.account_name}
                adminContact="admin@company.com" // TODO: Get from config or API
            />
        );
    }

    const views: IQPanelViewType[] = [
        {
            id: 'synteraiq-landing',
            mainComponent: <SynteraIQLanding userRole={userRole} userName={userName} />,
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