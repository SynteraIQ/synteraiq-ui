'use client';

import { IQPanel, IQPanelProvider } from '@synteraiq/design-system';
import { useMutateChatMessage } from '@/src/features/chat/api/useMutateChatMessage';
import { useHandlePanelNavigation } from '@/src/ui/IQPanelWrapper/use-handle-panel-navigation';
import { useRouter } from 'next/navigation';
import { CreateSOWChat } from '@/src/features/proposals/ui/CreateSOWChat/CreateSOWChat';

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
        
        if (pathname.includes('/proposals') && 
            (message.includes('create') && (message.includes('sow') || message.includes('statement of work')))) {
            
            // Return a response with the CreateSOWChat component
            return {
                success: true,
                response: {
                    id: `sow-${Date.now()}`,
                    text: "I'll help you create a Statement of Work. Please answer the following questions:",
                    data: {
                        type: 'sow_creation',
                        component: (
                            <CreateSOWChat 
                                onComplete={(data) => {
                                    console.log('SOW Data:', data);
                                    // Here you would typically save the SOW data
                                    // For now, we'll just log it
                                }}
                            />
                        )
                    },
                    timestamp: new Date().toISOString()
                },
                session_id: params.session_id
            };
        }
        
        // Determine agent type based on current page
        let agentType = params.agent_type;
        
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

