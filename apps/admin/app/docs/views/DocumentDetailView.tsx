'use client';

import { HeaderV2, IQPanelView, Card, useIqPanel, Button, Skeleton } from '@synteraiq/design-system';
import { MessageSquare, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useFetchKnowledgeDocument } from '@/src/features/knowledge/api/useFetchKnowledgeDocument';
import type { DocumentDetails } from '@/src/features/knowledge/api/useFetchKnowledgeDocument';
import { useFetchDocumentContent } from '@/src/features/knowledge/api/useFetchDocumentContent';
import PdfViewer from '@/src/components/PdfViewer';
import { useState, useEffect } from 'react';

interface DocumentDetailViewProps {
    documentId: string;
}

export function DocumentDetailView({ documentId }: DocumentDetailViewProps) {
    const router = useRouter();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const [currentPage, setCurrentPage] = useState(1);
    
    // Debug documentId
    console.log('DocumentDetailView received documentId:', documentId);
    console.log('documentId type:', typeof documentId);
    console.log('documentId truthy:', !!documentId);
    
    // Manual state management for debugging
    const [document, setDocument] = useState<DocumentDetails | undefined>(undefined);
    const [documentContent, setDocumentContent] = useState<any>(undefined);
    const [isLoading, setIsLoading] = useState(true);
    const [docError, setDocError] = useState<Error | null>(null);
    const [contentError, setContentError] = useState<Error | null>(null);
    
    // Manual data fetching
    useEffect(() => {
        if (!documentId) return;
        
        console.log('Starting manual fetch for documentId:', documentId);
        
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const apiUrl = `${baseUrl}/knowledge/documents/public/${documentId}`;
        
        console.log('Fetching from URL:', apiUrl);
        
        setIsLoading(true);
        
        fetch(apiUrl, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            mode: 'cors'
        })
        .then(response => {
            console.log('Fetch response received:', response.status, response.ok);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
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
            
            // Set document content with PDF file URL
            const content = {
                document_id: documentId,
                file_url: `${baseUrl}/knowledge/documents/public/${documentId}/file?format=pdf`,
                original_file_url: `${baseUrl}/knowledge/documents/public/${documentId}/file`,
                content_type: 'application/pdf',
                expires_at: null,
                page_count: data.page_count || 0,
                file_size: data.file_size || ''
            };
            
            // For testing: if documentId contains 'test-pdf', use test PDF URL
            if (documentId.includes('test-pdf')) {
                content.file_url = `${baseUrl}/knowledge/documents/public/${documentId}/file?format=test-pdf`;
                console.log('Using test PDF mode for documentId:', documentId);
            }
            
            setDocumentContent(content);
            setIsLoading(false);
            console.log('Document and content set successfully');
            console.log('PDF URL that will be used:', content.file_url);
            
            // Preload PDF to verify backend integration and improve UX
            console.log('Preloading PDF from backend...');
            fetch(content.file_url, {
                method: 'GET',
                headers: {
                    'Range': 'bytes=0-1023' // Just fetch first 1KB to verify PDF
                },
                mode: 'cors'
            })
            .then(response => {
                console.log('PDF preload response:', response.status, response.headers.get('content-type'));
                if (response.ok || response.status === 206) { // 200 or 206 Partial Content
                    console.log('✅ PDF conversion backend working - file is ready');
                } else {
                    console.log('❌ PDF not available:', response.status);
                }
            })
            .catch(error => {
                console.error('PDF preload failed:', error);
            });
        })
        .catch(error => {
            console.error('Fetch error:', error);
            setDocError(error);
            setIsLoading(false);
        });
    }, [documentId]);
    
    const typedDocument = document;
    
    // Enhanced logging for debugging
    console.log('Document ID:', documentId);
    console.log('Document state:', { data: document, isLoading, error: docError });
    console.log('Document content state:', { data: documentContent, error: contentError });
    
    
    // Log errors for debugging
    if (docError) {
        console.error('Error fetching document details:', docError);
    }
    if (contentError) {
        console.error('Error fetching document content:', contentError);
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

            {/* Side-by-side layout */}
            <div className="flex h-full">
                {/* Left side - Chat interface */}
                <div className="w-1/2 px-4 py-1 space-y-3 overflow-y-auto">
                    {/* Header */}
                    <div className="text-center mb-3">
                        <div className="flex items-center justify-center gap-2 mb-1">
                            <MessageSquare className="h-5 w-5 text-primary" />
                            <h1 className="text-lg font-semibold text-foreground">Document Assistant</h1>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Ask questions and get instant insights from your document
                        </p>
                        <p className="text-xs text-primary font-medium mt-2">
                            📄 Your document is displayed on the right →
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
                            </div>
                        </Card>
                    ) : null}

                    {/* Quick Actions */}
                    <div className="space-y-2">
                        <h2 className="text-sm font-semibold text-foreground">Quick Actions</h2>
                        <div className="grid grid-cols-2 gap-2">
                            {[
                                { label: "Summarize Document", icon: "📄", prompt: "Please provide a comprehensive summary of this document" },
                                { label: "Key Points", icon: "🔑", prompt: "What are the key points and main takeaways?" },
                                { label: "Action Items", icon: "✅", prompt: "List all action items and next steps mentioned" },
                                { label: "Download Original", icon: "📥", prompt: "", action: "download" }
                            ].map((action, idx) => (
                                <Card
                                    key={idx}
                                    className="p-3 hover:shadow-sm transition-all cursor-pointer hover:bg-muted/50 hover:border-primary/50"
                                    onClick={() => {
                                        if (action.action === 'download' && documentContent?.original_file_url) {
                                            window.open(documentContent.original_file_url, '_blank');
                                        } else if (action.prompt) {
                                            const input = window.document.querySelector('input[type="text"]') as HTMLInputElement;
                                            if (input) {
                                                input.value = action.prompt;
                                                input.focus();
                                            }
                                        }
                                    }}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="text-base">{action.icon}</span>
                                        <p className="text-xs font-medium text-foreground">{action.label}</p>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right side - PDF Viewer */}
                <div className="w-1/2 border-l border-border">
                    {documentContent ? (
                        <div className="h-full overflow-auto">
                            <PdfViewer fileUrl={documentContent.file_url} />
                        </div>
                    ) : (
                        <div className="h-full flex items-center justify-center p-8">
                            <div className="text-center space-y-3">
                                <Skeleton className="h-96 w-72 mx-auto" />
                                <p className="text-xs text-muted-foreground">Loading document...</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            </>
        );
    };

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder={`Ask questions about ${typedDocument?.title || 'this document'}...`}
        >
            <DocumentDetailContent />
        </IQPanelView>
    );
}