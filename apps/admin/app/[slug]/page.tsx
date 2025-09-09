'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { SynteraIQLanding } from '../synteraiq/views/IQsListView/SynteraIQLanding';
import { useAuth } from '@/src/providers/AuthContext';

// Hook to get user info from authentication
function useUserInfo(): { role: 'operator' | 'sme' | 'admin'; name: string } {
    const { user } = useAuth();
    
    // Backend ensures users always have at least a viewer role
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
    const { role: userRole, name: userName } = useUserInfo();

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