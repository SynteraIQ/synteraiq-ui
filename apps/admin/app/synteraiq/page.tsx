'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { SynteraIQLanding } from './views/IQsListView/SynteraIQLanding';
import { useAuth } from '@/src/providers/AuthContext';

// Hook to get user info from authentication
function useUserInfo(): { role: 'operator' | 'sme' | 'admin'; name: string } {
    const { user } = useAuth();
    
    // Get role from backend - backend should provide the appropriate display role
    // Default to 'operator' if no role is provided
    const role = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';
    
    // Get display name - prefer first name, fallback to email prefix, then "User"
    const displayName = user?.first_name || 
                       user?.email?.split('@')[0] || 
                       'User';
    
    return {
        role,
        name: displayName
    };
}

// This has the IQPanelWrapper of the IQPanel provider which allows to toggle the sidebar, change active views, etc
// It also has the custom component provider which allows to share state between the views, sidebars and quick actions
export default function IQPage() {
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
};
