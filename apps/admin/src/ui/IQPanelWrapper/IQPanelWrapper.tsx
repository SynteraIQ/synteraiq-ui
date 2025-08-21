'use client';

import { IQPanel, IQPanelProvider } from '@synteraiq/design-system';
import { useMutateChatMessage } from '@/src/features/chat/api/useMutateChatMessage';
import { useHandlePanelNavigation } from '@/src/ui/IQPanelWrapper/use-handle-panel-navigation';
import { useRouter } from 'next/navigation';

/**
 * This Wrapper component is used to wrap the IQPanel component, apply logic common to App that doesn't belong in the shared package
 * Examples: 
 * - the ui fetch logic for the chat messages belongs to the application level and not the shared-package
 * - The next.js routing logic for toggling pages and active views belongs to the application level and not the shared-package
 */


const InnerIQPanel = ({ children }: { children: React.ReactNode }) => {
    // Hook to handle navigation to the active view when switching pages
    useHandlePanelNavigation();

    return children
};


export const IQPanelWrapper = ({ children }: { children: React.ReactNode }) => {
    const chatMutation = useMutateChatMessage();
    const router = useRouter();

    const handleFetch = async (params: {
        message: string;
        agent_type: string;
        session_id?: string;
        context?: any;
    }) => {
        const data = await chatMutation.mutateAsync(params);
        return data;
    };

    const onNavigate = (href: string) => {
        router.push(href);
    };

    return (
        <IQPanelProvider handleFetch={handleFetch} onNavigate={onNavigate}>
            <InnerIQPanel>
                {children}
            </InnerIQPanel>
        </IQPanelProvider>
    );
};

