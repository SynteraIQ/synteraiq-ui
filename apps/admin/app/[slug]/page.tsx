'use client';

import { IQsProvider } from '@/src/providers/IQsContext';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { IQPanel, IQPanelViewType } from '@synteraiq/design-system';
// Toggle between old and new landing page by changing this import
// import { SynteraIQLanding } from '../synteraiq/views/IQsListView/SynteraIQLanding';
import { SynteraIQLandingEnhanced as SynteraIQLanding } from '../synteraiq/views/IQsListView/SynteraIQLandingEnhanced';
// import { SynteraIQLandingNew as SynteraIQLanding } from '../synteraiq/views/IQsListView/SynteraIQLandingNew';
import { useAuth } from '@/src/providers/AuthContext';

// Hook to get user info from authentication
function useUserInfo(): { name: string } {
    const { user } = useAuth();

    const displayName = user?.first_name ||
        user?.email?.split('@')[0] ||
        'User';

    return {
        name: displayName
    };
}

// Shows IQ list directly at /<slug>
export default function SlugDashboardPage() {
    const { name: userName } = useUserInfo();

    const views: IQPanelViewType[] = [
        {
            id: 'synteraiq-landing',
            mainComponent: <SynteraIQLanding userName={userName} />,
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