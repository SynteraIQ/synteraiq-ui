'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { SynteraIQLanding } from './views/IQsListView/SynteraIQLanding';

// Hook to get user info from authentication
function useUserInfo(): { role: 'operator' | 'sme' | 'admin'; name: string } {
    // Get the actual logged-in user from your auth system
    // This should connect to your authentication context/provider
    // For example: const { user } = useAuth();
    
    // TODO: Replace this with actual auth integration
    // Example implementation:
    // const { user } = useAuth();
    // return { 
    //     role: user?.role || 'operator',
    //     name: user?.name || user?.email?.split('@')[0] || 'User'
    // };
    
    // Placeholder - will show "User" until connected to auth
    return { role: 'operator', name: 'User' };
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
