'use client';

import React from 'react';
import { IQPanel, IQPanelProvider } from '@synteraiq/design-system';
import { useMutateChatMessage } from '@/src/features/chat/api/useMutateChatMessage';
import { useHandlePanelNavigation } from '@/src/ui/IQPanelWrapper/use-handle-panel-navigation';
import { useRouter } from 'next/navigation';
import { SOWProjectSelector } from '@/src/features/proposals/ui/SOWProjectSelector/SOWProjectSelector';
import { ProposalDocSelector } from '@/src/features/proposals/ui/ProposalDocSelector/ProposalDocSelector';
import { ProposalDownloader } from '@/src/features/proposals/ui/ProposalDownloader/ProposalDownloader';
import { ProposalAttachmentsDownloader } from '@/src/features/proposals/ui/ProposalAttachmentsDownloader/ProposalAttachmentsDownloader';
import { ProposalWorkflowViewer } from '@/src/features/proposals/ui/ProposalWorkflowViewer/ProposalWorkflowViewer';

/**
 * This Wrapper component is used to wrap the IQPanel component, apply logic common to App that doesn't belong in the shared package
 * Examples: 
 * - the ui fetch logic for the chat messages belongs to the application level and not the shared-package
 * - The next.js routing logic for toggling pages and active views belongs to the application level and not the shared-package
 */


const InnerIQPanel = ({ children }: { children: React.ReactNode }) => {
    // Hook to handle navigation to the active view when switching pages
    useHandlePanelNavigation();

    return children;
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

        // Handle Proposal Download (with format selection)
        if (pathname.includes('/proposals') && 
            (message.toLowerCase().includes('download proposal details') || 
             message.toLowerCase().includes('download proposal'))) {
            
            return {
                success: true,
                response: {
                    id: `proposal-downloader-${Date.now()}`,
                    text: "I'll help you download proposal details. Please select the proposal and format:",
                    data: {
                        type: 'proposal_downloader',
                        component: (
                            <ProposalDownloader 
                                onDownload={(proposalId, proposalName, format) => {
                                    // Download handler managed by the component
                                }}
                            />
                        )
                    },
                    timestamp: new Date().toISOString()
                },
                session_id: params.session_id
            };
        }

        // Handle Proposal Attachments Download  
        if (pathname.includes('/proposals') && 
            (message.toLowerCase().includes('download proposal attachments') || 
             message.toLowerCase().includes('get attachments'))) {
            
            return {
                success: true,
                response: {
                    id: `attachments-downloader-${Date.now()}`,
                    text: "I'll help you download proposal attachments. Please select which proposal:",
                    data: {
                        type: 'attachments_downloader',
                        component: (
                            <ProposalAttachmentsDownloader 
                                onDownload={(proposalId, proposalName) => {
                                    // Attachment download handler managed by the component
                                }}
                            />
                        )
                    },
                    timestamp: new Date().toISOString()
                },
                session_id: params.session_id
            };
        }

        // Handle Approval Status Viewer - Conversational approach
        if (pathname.includes('/proposals') && 
            (message.toLowerCase().includes('show proposal approval status') || 
             message.toLowerCase().includes('approval status'))) {
            
            // Extract proposal name if provided in the message
            const proposalMatch = message.match(/(?:for|of)\s+(.+?)(?:\s*$|,)/i);
            const proposalName = proposalMatch ? proposalMatch[1].trim() : null;
            
            if (!proposalName) {
                // We need to fetch proposals to show available options
                // For now, return a component that will fetch and display proposals
                return {
                    success: true,
                    response: {
                        id: `workflow-ask-${Date.now()}`,
                        text: "Select a proposal:",
                        data: {
                            type: 'proposal_list_for_workflow',
                            component: (
                                <ProposalWorkflowViewer 
                                    askMode={true}
                                    onViewWorkflow={(proposalId, proposalName) => {
                                        console.log('View workflow for:', proposalId);
                                    }}
                                />
                            )
                        },
                        timestamp: new Date().toISOString()
                    },
                    session_id: params.session_id
                };
            }
            
            // If proposal name is provided, show the workflow status directly
            return {
                success: true,
                response: {
                    id: `workflow-status-${Date.now()}`,
                    text: `Here's the approval status for "${proposalName}":`,
                    data: {
                        type: 'workflow_status_display',
                        proposalName: proposalName,
                        component: (
                            <ProposalWorkflowViewer 
                                initialProposalName={proposalName}
                                conversationalMode={true}
                                onViewWorkflow={(proposalId, proposalName) => {
                                    // Workflow viewer handler managed by the component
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

        // Handle Proposal document generation after proposal selection
        if (message.toLowerCase().includes('generate proposal document for:')) {
            // For now, return mock proposal document response until backend is ready
            // TODO: Remove this mock when backend returns proposal_document response
            return {
                success: true,
                response: {
                    id: `proposal-doc-${Date.now()}`,
                    text: "I've generated your proposal document. You can download it below:",
                    data: {
                        type: 'sow_document', // Reuse the same document handler
                        payload: {
                            document_name: `Proposal_${message.split('Generate proposal document for: ')[1]?.split(',')[0]?.replace(/[^a-zA-Z0-9]/g, '_') || 'Document'}_${new Date().toISOString().split('T')[0]}.docx`,
                            file_size: '186 KB',
                            preview: `CAPITAL EXPENDITURE PROPOSAL

================================================================================
PROPOSAL DETAILS
================================================================================

Proposal Name: ${message.split('Generate proposal document for: ')[1]?.split(',')[0] || 'Proposal Name'}
Amount: ${message.split('Amount: ')[1]?.split(',')[0] || 'N/A'}
Status: ${message.split('Status: ')[1] || 'N/A'}

================================================================================
1. EXECUTIVE SUMMARY
================================================================================

This proposal outlines the capital expenditure requirements for ${message.split('Generate proposal document for: ')[1]?.split(',')[0] || 'the project'}.

================================================================================
2. PROJECT JUSTIFICATION
================================================================================

Business Case:
- Strategic alignment with organizational objectives
- Expected return on investment
- Risk mitigation and operational efficiency

================================================================================
3. FINANCIAL ANALYSIS
================================================================================

Total Investment: ${message.split('Amount: ')[1]?.split(',')[0] || 'To be determined'}
Expected ROI: To be calculated based on implementation timeline
Payback Period: To be analyzed post-approval

================================================================================
4. IMPLEMENTATION PLAN
================================================================================

Phase 1: Planning and Procurement
Phase 2: Installation and Setup
Phase 3: Testing and Commissioning
Phase 4: Go-live and Operations

================================================================================
5. RISK ASSESSMENT
================================================================================

Identified risks and mitigation strategies will be detailed upon approval.

================================================================================
6. APPROVAL WORKFLOW
================================================================================

This proposal requires review and approval as per organizational hierarchy.

================================================================================

Generated on: ${new Date().toLocaleDateString('en-IN', { 
  weekday: 'long', 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric' 
})}

Document Reference: PROP-${Date.now()}`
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
            // Use proposals agent for approvals page as well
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
        // Handle chat-related URLs contextually instead of navigating away
        if (href.includes('/chat')) {
            // Keep users in the current context when they try to navigate to chat
            // The IQ Panel already provides chat functionality
            return;
        }
        
        // For non-chat URLs, navigate normally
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

