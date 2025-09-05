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
        // Check if user wants to create SOW
        const message = params.message.toLowerCase();
        const pathname = window.location.pathname;
        
        // Determine agent type based on current page
        let agentType = params.agent_type;
        
        // Special handling for SOW generation
        if (pathname.includes('/proposals') && 
            (message.includes('create') && (message.includes('sow') || message.includes('statement of work')))) {
            
            // Let the backend handle SOW generation with all context
            // Backend will use: user department, account, workspace, project data, past proposals
            agentType = 'sow_generation';
        }
        
        // Override agent type for specific pages
        if (pathname.includes('/aop')) {
            agentType = 'aop';
        } else if (pathname.includes('/proposals')) {
            agentType = 'proposals';
        } else if (pathname.includes('/projects')) {
            agentType = 'projects';
        } else if (pathname.includes('/approvals')) {
            agentType = 'approvals';
        }
        
        const data = await chatMutation.mutateAsync({
            ...params,
            agent_type: agentType,
            context: {
                ...params.context,
                current_module: agentType
            }
        });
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

