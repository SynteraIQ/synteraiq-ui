'use client';

import { IQPanel, IQPanelProvider } from '@synteraiq/design-system';
import { useMutateChatMessage } from '@/src/features/chat/api/useMutateChatMessage';
import { useHandlePanelNavigation } from '@/src/ui/IQPanelWrapper/use-handle-panel-navigation';
import { useRouter } from 'next/navigation';
import { SOWProjectSelector } from '@/src/features/proposals/ui/SOWProjectSelector/SOWProjectSelector';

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
        
        // Special handling for SOW generation - show project selector first
        if (pathname.includes('/proposals') && 
            (message.includes('create') && (message.includes('sow') || message.includes('statement of work')))) {
            
            // Return a response with the project selector component
            return {
                success: true,
                response: {
                    id: `sow-selector-${Date.now()}`,
                    text: "I'll help you create a Statement of Work. First, please select the project:",
                    data: {
                        type: 'sow_project_selector',
                        component: (
                            <SOWProjectSelector 
                                onProjectSelect={(projectId, projectName) => {
                                    console.log('Selected project:', projectId, projectName);
                                    // The component itself will send the message to generate SOW
                                }}
                            />
                        )
                    },
                    timestamp: new Date().toISOString()
                },
                session_id: params.session_id
            };
        }
        
        // Handle SOW generation after project selection
        if (message.toLowerCase().includes('generate statement of work for')) {
            // For now, return mock SOW document response until backend is ready
            // TODO: Remove this mock when backend returns sow_document response
            return {
                success: true,
                response: {
                    id: `sow-doc-${Date.now()}`,
                    text: "I've generated your Statement of Work document. You can download it below:",
                    data: {
                        type: 'sow_document',
                        payload: {
                            document_name: `SOW_${message.split('Project: ')[1]?.split(',')[0]?.replace(/[^a-zA-Z0-9]/g, '_') || 'Document'}_${new Date().toISOString().split('T')[0]}.docx`,
                            file_size: '245 KB',
                            preview: `STATEMENT OF WORK

================================================================================
PROJECT INFORMATION
================================================================================

Project Name: ${message.split('Project: ')[1]?.split(',')[0] || 'Project Name'}
Department: ${message.split('Department: ')[1] || 'N/A'}

================================================================================
1. PROJECT DESCRIPTION
================================================================================

This Statement of Work outlines the scope, deliverables, and terms for the ${message.split('Project: ')[1]?.split(',')[0] || 'project'} initiative.

================================================================================
2. SCOPE OF WORK
================================================================================

The scope includes:
- Project planning and execution
- Resource allocation and management
- Quality assurance and testing
- Documentation and training

================================================================================
3. DELIVERABLES
================================================================================

Key deliverables include:
- Project implementation
- User training materials
- Documentation package
- Support and maintenance plan

================================================================================
4. TIMELINE
================================================================================

Project timeline to be determined based on requirements and resource availability.

================================================================================
5. BUDGET AND COSTS
================================================================================

Budget details will be finalized upon project approval and resource planning.

================================================================================

Generated on: ${new Date().toLocaleDateString('en-IN', { 
  weekday: 'long', 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric' 
})}

Document Reference: SOW-${Date.now()}`
                        }
                    },
                    timestamp: new Date().toISOString()
                },
                session_id: params.session_id
            };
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

