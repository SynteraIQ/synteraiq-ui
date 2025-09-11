'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { AccountIQLanding } from './views/AccountIQLanding';
import { useAuth } from '@/src/providers/AuthContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';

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

export default function AccountPage() {
    const { role: userRole, name: userName } = useUserInfo();
    const { slug } = useRequiredSlug();

    const views: IQPanelViewType[] = [
        {
            id: 'account-landing',
            mainComponent: (
                <AccountIQLanding 
                    userRole={userRole} 
                    userName={userName}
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