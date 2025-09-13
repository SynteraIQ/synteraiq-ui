'use client';

import { HeaderV2, IQPanelView, IQPanelProvider, Card, useIqPanel, Button, Skeleton } from '@synteraiq/design-system';
import { MessageSquare, FileText, Download, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useMutateAskQuestion } from '@/src/features/knowledge/api/useMutateAskQuestion';
import { useMutateKnowledgeDocumentIngest } from '@/src/features/knowledge/api/useMutateKnowledgeDocumentIngest';
import { authStorage } from '@/src/features/auth/utils/auth-storage';
import { useState, useEffect, useCallback } from 'react';
import { DocumentViewer } from '../components/DocumentViewer';

interface DocumentDetails {
    id: string;
    title: string;
    summary?: string;
    type: string;
    status: string;
    tags: string[];
    attributes: Record<string, any>;
    created_at: string;
    updated_at: string;
    file_size?: string;
    page_count?: number;
    file_url?: string;
    thumbnail_url?: string;
    metadata?: Record<string, any>;
}

interface DocumentDetailViewProps {
    documentId: string;
}

export function DocumentDetailView({ documentId }: DocumentDetailViewProps) {
    const router = useRouter();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const [currentPage, setCurrentPage] = useState(1);
    const askQuestionMutation = useMutateAskQuestion();
    const ingestDocumentMutation = useMutateKnowledgeDocumentIngest();
    const [isIngesting, setIsIngesting] = useState(false);
    
    // Debug documentId
    console.log('DocumentDetailView received documentId:', documentId);
    console.log('documentId type:', typeof documentId);
    console.log('documentId truthy:', !!documentId);
    
    // Document state management
    const [document, setDocument] = useState<DocumentDetails | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(true);
    const [docError, setDocError] = useState<Error | null>(null);
    
    // Manual data fetching
    useEffect(() => {
        if (!documentId) return;
        
        console.log('Starting manual fetch for documentId:', documentId);
        
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const apiUrl = `${baseUrl}/knowledge/documents/${documentId}`;
        
        console.log('Fetching from URL:', apiUrl);
        
        // Get auth token using the auth storage utility
        const token = authStorage.getAccessToken() || '';
        
        setIsLoading(true);
        
        const headers: HeadersInit = {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        };
        
        // Add auth token if available
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
            console.log('Auth token added to request');
        } else {
            console.warn('No auth token available for request');
        }
        
        fetch(apiUrl, {
            method: 'GET',
            headers,
            mode: 'cors',
            credentials: 'include' // Include cookies for authentication
        })
        .then(async response => {
            console.log('Fetch response received:', response.status, response.ok);
            
            // Handle different error scenarios
            if (!response.ok) {
                if (response.status === 403) {
                    // Handle authentication/permission errors gracefully
                    console.warn('Access denied to document. User may not have permission.');
                    // Try to get error details from response
                    try {
                        const errorData = await response.json();
                        throw new Error(errorData.detail || 'You do not have permission to view this document');
                    } catch {
                        throw new Error('You do not have permission to view this document');
                    }
                } else if (response.status === 401) {
                    throw new Error('Please sign in to view this document');
                } else if (response.status === 404) {
                    throw new Error('Document not found');
                } else {
                    throw new Error(`Failed to load document (${response.status})`);
                }
            }
            return response.json();
        })
        .then(data => {
            console.log('Document data received:', data);
            
            // Map the response to our DocumentDetails interface
            const documentDetails: DocumentDetails = {
                id: data.id || data.doc_id || documentId,
                title: data.title || data.filename || `Document ${documentId}`,
                summary: data.summary || data.description || '',
                type: data.type || 'document',
                status: data.status || 'ready',
                tags: data.tags || [],
                attributes: data.attributes || {},
                created_at: data.created_at || new Date().toISOString(),
                updated_at: data.updated_at || new Date().toISOString(),
                file_size: data.file_size,
                page_count: data.page_count,
                file_url: data.file_url,
                thumbnail_url: data.thumbnail_url,
                metadata: data.metadata
            };
            
            setDocument(documentDetails);
            setIsLoading(false);
            console.log('Document loaded successfully');
        })
        .catch(error => {
            console.error('Fetch error:', error);
            // Set a user-friendly error message
            const userError = new Error(error.message || 'Failed to load document');
            setDocError(userError);
            setIsLoading(false);
        });
    }, [documentId]);
    
    const typedDocument = document;
    
    // Enhanced logging for debugging
    console.log('Document ID:', documentId);
    console.log('Document state:', { data: document, isLoading, error: docError });
    
    // Log errors for debugging
    if (docError) {
        console.error('Error fetching document details:', docError);
    }

    const quickActions = [
        {
            id: 'summarize',
            label: 'Summarize Document',
            userPrompt: `Summarize the key points from this document`
        },
        {
            id: 'explain',
            label: 'Explain Concepts',
            userPrompt: `Explain the main concepts in this document`
        },
        {
            id: 'questions',
            label: 'Key Takeaways',
            userPrompt: `What are the key takeaways from this document?`
        },
        {
            id: 'examples',
            label: 'Find Examples',
            userPrompt: `Show me examples from this document`
        }
    ];

    // Custom fetch handler for Q&A endpoint
    const handleAskQuestion = useCallback(async (params: {
        message: string;
        agent_type: string;
        session_id?: string;
        context?: any;
    }) => {
        console.log('handleAskQuestion called with params:', params);
        console.log('Using Q&A endpoint: /qa/ask');
        
        try {
            const response = await askQuestionMutation.mutateAsync({
                question: params.message,
                context: {
                    user_role: "user", // TODO: Get from user context
                    current_task: "document_review",
                    document_id: documentId,
                },
                max_results: 5
            });

            // Transform the response to match ChatResponse format
            return {
                success: true,
                response: {
                    id: `qa-${Date.now()}`,
                    text: response.answer,
                    timestamp: new Date().toISOString(),
                    metadata: {
                        sources: response.sources,
                        confidence: response.confidence,
                        response_time: response.response_time
                    }
                },
                session_id: params.session_id || Date.now().toString()
            };
        } catch (error) {
            console.error('Q&A request failed:', error);
            throw error;
        }
    }, [documentId, askQuestionMutation]);

    // Handle document ingestion
    const handleIngestDocument = useCallback(async () => {
        console.log('Triggering document ingestion for:', documentId);
        setIsIngesting(true);
        
        try {
            const response = await ingestDocumentMutation.mutateAsync({
                docId: documentId,
                params: {
                    force_reprocess: false
                }
            });
            
            console.log('Ingestion response:', response);
            
            // Show success message
            console.log('Document ingestion started successfully');
            // Optionally refresh document details after a delay
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        } catch (error) {
            console.error('Failed to ingest document:', error);
            // Handle error (you can integrate with toast/notification system)
        } finally {
            setIsIngesting(false);
        }
    }, [documentId, ingestDocumentMutation]);


    // Sidebar tabs removed - PDF now displays directly on page

    const DocumentDetailContent = () => {
        const { SidebarButton } = useIqPanel();
        
        return (
            <>
                <HeaderV2
                    navigationStyle="breadcrumb"
                    onBack={smartGoBack}
                    breadcrumbs={breadcrumbs}
                    onBreadcrumbNavigate={navigateToBreadcrumb}
                    rightElements={<SidebarButton />}
                />

                {/* Split layout container */}
                <div className="flex h-[calc(100vh-60px)] gap-4">
                    {/* Left side - Chat interface (45% width) */}
                    <div className="w-[45%] flex flex-col h-full bg-background border-r pl-4 pr-2">
                        {/* Chat header */}
                        <div className="py-3 border-b">
                            <div className="flex items-center gap-2 mb-1">
                                <MessageSquare className="h-4 w-4 text-primary" />
                                <h2 className="text-sm font-semibold text-foreground">Document Assistant</h2>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Ask questions about your document
                            </p>
                        </div>

                {/* Document Info Card */}
                {isLoading ? (
                    <Card className="p-4">
                        <Skeleton className="h-4 w-3/4 mb-2" />
                        <Skeleton className="h-3 w-1/2" />
                    </Card>
                ) : typedDocument ? (
                    <Card className="p-4 bg-muted/30">
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg">
                                <FileText className="h-4 w-4 text-primary" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-sm font-semibold text-foreground mb-1">
                                    {typedDocument.title}
                                </h3>
                                {typedDocument.summary && (
                                    <p className="text-xs text-muted-foreground mb-2">
                                        {typedDocument.summary}
                                    </p>
                                )}
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <span className="bg-primary/10 text-primary px-2 py-0.5 rounded">
                                        {typedDocument.type}
                                    </span>
                                    <span>{typedDocument.page_count || 1} pages</span>
                                    <span>{typedDocument.file_size || 'Unknown size'}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleIngestDocument}
                                    disabled={isIngesting}
                                    className="text-xs"
                                >
                                    <RefreshCw className={`h-3 w-3 mr-1 ${isIngesting ? 'animate-spin' : ''}`} />
                                    {isIngesting ? 'Ingesting...' : 'Ingest Document'}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
                                        const downloadUrl = `${baseUrl}/knowledge/documents/${documentId}/file`;
                                        // window.open(downloadUrl, '_blank');
                                    }}
                                    className="text-xs"
                                >
                                    <Download className="h-3 w-3 mr-1" />
                                    Download
                                </Button>
                            </div>
                        </div>
                    </Card>
                ) : null}
                    </div>

                    {/* Right side - Document viewer (55% width) */}
                    <div className="w-[55%] h-full pr-4">
                        <DocumentViewer 
                            documentId={documentId}
                            fileName={typedDocument?.title || `Document ${documentId}`}
                            fileUrl={typedDocument?.file_url}
                        />
                    </div>
                </div>
            </>
        );
    };

    // IQPanelProvider is already provided by IQPanelWrapper with Q&A support
    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder={`Ask questions about ${typedDocument?.title || 'this document'}...`}
        >
            <DocumentDetailContent />
        </IQPanelView>
    );
}