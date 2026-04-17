'use client';

import { ProposalAttachmentsDownloader } from '@/src/features/playbooks/capex/proposals/ui/ProposalAttachmentsDownloader/ProposalAttachmentsDownloader';
import { ProposalDownloader } from '@/src/features/playbooks/capex/proposals/ui/ProposalDownloader/ProposalDownloader';
import { ProposalWorkflowViewer } from '@/src/features/playbooks/capex/proposals/ui/ProposalWorkflowViewer/ProposalWorkflowViewer';
import type { BaseComponentSchema } from '@/src/features/platform/dynamic-components';
import { DynamicRenderer } from '@/src/features/platform/dynamic-components';
import { useMutateChatMessage, fetchStreamingChatMessage } from '@/src/features/platform/chat/api/useMutateChatMessage';
import { useHandlePanelNavigation } from './use-handle-panel-navigation';
import { LeftNav } from '@/src/features/platform/common/ui/LeftNav/LeftNav';
import { IQPanelProvider } from '@synteraiq/design-system';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect } from 'react';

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

interface IQPanelWrapperProps {
    children: React.ReactNode;
    documentId?: string;
    documentIds?: string[];
    knowledgeContext?: {
        readyDocuments: any[];
        documentCount: number;
    };
    mode?: 'knowledge-ask' | 'knowledge-train' | 'default';
}

/** Handover-waisl: no chat (UI off; engine does not mount /api/v1/chat; localStorage keys cleared on load). */
const HANDOVER_CHAT_ENABLED = false;

export const IQPanelWrapper = ({ children, documentId, documentIds, knowledgeContext, mode = 'default' }: IQPanelWrapperProps) => {
    useEffect(() => {
        if (!HANDOVER_CHAT_ENABLED && typeof window !== 'undefined') {
            try {
                localStorage.removeItem('synteraiq-chat-conversations');
                localStorage.removeItem('synteraiq-chat-active-id');
            } catch {
                /* ignore */
            }
        }
    }, []);

    const renderDynamicSchema = useCallback((
        schema: unknown | unknown[],
        options?: { onCallback?: (type: string, message: string) => void },
    ) => (
        <DynamicRenderer
            schema={schema as BaseComponentSchema | BaseComponentSchema[]}
            onCallback={options?.onCallback}
        />
    ), []);

    const chatMutation = useMutateChatMessage();
    const router = useRouter();
    // Default to collapsed for more content space

    const handleFetch = async (params: {
        message: string;
        session_id?: string;
        context?: any;
        chatContext?: any;
    }) => {
        const message = params.message.toLowerCase();
        const pathname = window.location.pathname;

        // Knowledge AskIQ: use unified chat (no separate knowledge Q&A API)
        if (mode === 'knowledge-ask' || pathname.includes('/knowledge/ask-v2')) {
            const availableDocuments = knowledgeContext?.readyDocuments || [];
            const documentCount = availableDocuments.length;

            if (documentCount > 0) {
                const data = await chatMutation.mutateAsync({
                    message: params.message,
                    session_id: params.session_id,
                    context: {
                        ...params.context,
                        mode: 'knowledge-ask',
                        current_task: 'knowledge_qa',
                        knowledge_document_ids: availableDocuments.map((doc: { id: string }) => doc.id),
                    },
                });
                return data;
            }
        }

        // Handle Knowledge UploadIQ page with mode-specific routing
        if (pathname.includes('/knowledge/upload')) {
            const availableDocuments = (window as any).__knowledgeReadyDocuments || [];
            const documentCount = availableDocuments.length;

            if (documentCount > 0) {
                const data = await chatMutation.mutateAsync({
                    message: params.message,
                    session_id: params.session_id,
                    context: {
                        ...params.context,
                        mode: 'knowledge-upload',
                        current_task: 'knowledge_training',
                        knowledge_document_ids: availableDocuments.map((doc: { id: string }) => doc.id),
                    },
                });
                return data;
            } else if (
                params.context?.mode === 'general-chat' ||
                params.context?.current_module === 'general-chat'
            ) {
                // Use regular chat agent for general chat mode
                const data = await chatMutation.mutateAsync({
                    message: params.message,
                    session_id: params.session_id,
                    context: {
                        ...params.context,
                        mode: 'general-chat',
                        current_module: 'knowledge_general'
                    }
                });

                // Add mode indicator to response
                if (data.response) {
                    data.response.metadata = {
                        ...data.response.metadata,
                        mode: 'general-chat'
                    };
                }

                return data;
            } else {
                // Ask-all mode but no ready documents
                return {
                    success: true,
                    response: {
                        id: `no-docs-${Date.now()}`,
                        text: "No documents are ready yet. Please upload and ingest documents first to use the 'Ask All Documents' mode, or switch to 'General Chat' for AI assistance.",
                        timestamp: new Date().toISOString(),
                        metadata: {
                            mode: 'no-documents-available',
                            suggestion: 'Upload documents or switch to general chat'
                        }
                    },
                    session_id: params.session_id || Date.now().toString()
                };
            }
        }

        // Docs list with multiple documents: unified chat with document id list in context
        if (pathname === '/docs' && documentIds && documentIds.length > 0) {
            const data = await chatMutation.mutateAsync({
                message: params.message,
                session_id: params.session_id,
                context: {
                    ...params.context,
                    current_task: 'document_search',
                    knowledge_document_ids: documentIds,
                },
            });
            return data;
        }

        // Single document page: unified chat with document id in context
        if (pathname.includes('/docs') && documentId) {
            const data = await chatMutation.mutateAsync({
                message: params.message,
                session_id: params.session_id,
                context: {
                    ...params.context,
                    current_task: 'document_review',
                    document_id: documentId,
                },
            });
            return data;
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

        // Send to unified CapEx chat endpoint - backend auto-detects agent from workspace
        const data = await chatMutation.mutateAsync({
            message: params.message,
            session_id: params.session_id,
            context: params.context
        });
        return data;
    };

    const handleOpenContextSession = useCallback(async (params: {
        context_type: string;
        context_id: string;
        title?: string;
        metadata?: Record<string, unknown>;
    }) => {
        try {
            const response = await fetchClient('/chat/context-session', {
                method: 'POST',
                body: JSON.stringify({
                    context_type: params.context_type,
                    context_id: params.context_id,
                    title: params.title,
                    metadata: params.metadata,
                }),
            });

            if (!response.ok) {
                throw new Error(`Failed to open context session: ${response.status}`);
            }

            const payload = await response.json();
            return payload;
        } catch (error) {
            console.error('Failed to open context session', error);
            throw error;
        }
    }, []);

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

    const handleNewChat = () => {
        /* stateless chat: no server session to reset */
    };

    // Handle streaming fetch for SSE-based chat responses
    const handleStreamFetch = useCallback(async (params: {
        message: string;
        session_id?: string;
        context?: any;
    }): Promise<Response> => {
        // For streaming, we only support the main chat endpoint
        // Special handlers (knowledge, documents, etc.) fall back to non-streaming
        return fetchStreamingChatMessage({
            message: params.message,
            session_id: params.session_id,
            context: params.context
        });
    }, []);

    return (
        <IQPanelProvider
            chatEnabled={HANDOVER_CHAT_ENABLED}
            handleFetch={handleFetch}
            handleStreamFetch={handleStreamFetch}
            handleOpenContextSession={handleOpenContextSession}
            onNavigate={onNavigate}
            onNewChat={handleNewChat}
            renderDynamicSchema={renderDynamicSchema}
            hideRecentChatsSidebar
        >
            <InnerIQPanel>
                <div className="flex flex-col h-full">
                    <div className="flex flex-1 overflow-hidden">
                        {/* Left nav: comfortable width */}
                        <div className="hidden md:flex flex-col flex-shrink-0 border-r border-border/20 w-48">
                            <div className="flex-1 overflow-y-auto">
                                <LeftNav />
                            </div>
                        </div>
                        <div className="block md:hidden w-48 flex-shrink-0 border-r border-border/20">
                            <LeftNav />
                        </div>
                        <div className="flex-1 overflow-hidden">
                            {children}
                        </div>
                    </div>
                </div>
            </InnerIQPanel>
        </IQPanelProvider>
    );
};

