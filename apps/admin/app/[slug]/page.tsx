'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
import { SynteraIQLanding } from '../synteraiq/views/IQsListView/SynteraIQLanding';
import { useAuth } from '@/src/providers/AuthContext';
import { useRequiredSlug } from '@/src/providers/SlugContext';
import { Badge } from '@synteraiq/design-system';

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

export default function SlugDashboardPage() {
    const { role: userRole, name: userName } = useUserInfo();
    const { slug } = useRequiredSlug();

    const views: IQPanelViewType[] = [
        {
            id: 'synteraiq-landing',
            mainComponent: (
                <div>
                    {/* Show slug badge at top */}
                    <div className="mb-2 flex justify-center">
                        <Badge variant="outline" className="text-xs">
                            Account: {slug}
                        </Badge>
                    </div>
                    <SynteraIQLanding userRole={userRole} userName={userName} />
                </div>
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