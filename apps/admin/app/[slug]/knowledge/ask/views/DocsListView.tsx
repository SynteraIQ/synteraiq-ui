'use client';

import { HeaderV2, IQPanelView, Card, useIqPanel, Button, Skeleton, Checkbox } from '@synteraiq/design-system';
import { BookOpen, FileText, Tag, Clock, MessageSquare, AlertCircle, Trash2, Download, Share2, Loader2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { KnowledgeDocumentUpload } from '@/src/features/knowledge/ui/KnowledgeDocumentUpload/KnowledgeDocumentUpload';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { formatDistanceToNow } from 'date-fns';
import { useState, useCallback, useEffect } from 'react';
import { useMutateKnowledgeDocumentIngest } from '@/src/features/knowledge/api/useMutateKnowledgeDocumentIngest';
import { toast } from 'sonner';
import type { DocumentType, DocumentStatus } from '@/src/features/knowledge/model/types';
import { documentTypeConfig } from '@/src/features/knowledge/utils/document-type-utils';

// Helper function to get status badge styling
function getStatusBadgeConfig(status: DocumentStatus) {
    switch (status) {
        case 'ready':
            return { label: 'Ready', className: 'bg-green-100 text-green-700' };
        case 'processing':
            return { label: 'Processing', className: 'bg-yellow-100 text-yellow-700' };
        case 'parsing':
            return { label: 'Extracting text...', className: 'bg-yellow-100 text-yellow-700' };
        case 'chunking':
            return { label: 'Creating chunks...', className: 'bg-yellow-100 text-yellow-700' };
        case 'embedding':
            return { label: 'Generating embeddings...', className: 'bg-yellow-100 text-yellow-700' };
        case 'indexing':
            return { label: 'Adding to index...', className: 'bg-yellow-100 text-yellow-700' };
        case 'draft':
            return { label: 'Draft', className: 'bg-gray-100 text-gray-700' };
        case 'error':
            return { label: 'Error', className: 'bg-red-100 text-red-700' };
        default:
            return { label: status, className: 'bg-gray-100 text-gray-700' };
    }
}

interface DocsListViewProps {
    slug: string;
}

export function DocsListView({ slug }: DocsListViewProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const { SidebarButton } = useIqPanel();

    // Get type filter from URL query params
    const typeFilter = searchParams.get('type') as DocumentType | null;
    
    // Fetch recent documents from knowledge base with optional type filter
    const { data: documentsData, isLoading, error, refetch } = useFetchKnowledgeDocuments({
        page: 1,
        page_size: 20, // Show more documents since we removed categories
        // Remove status_filter to get all documents regardless of status
        type_filter: typeFilter || undefined
    });
    
    // Ingest state per document
    const ingestMutation = useMutateKnowledgeDocumentIngest();
    const [ingestingMap, setIngestingMap] = useState<Record<string, boolean>>({});

    const handleIngestDocument = async (docId: string) => {
        setIngestingMap(prev => ({ ...prev, [docId]: true }));
        try {
            await ingestMutation.mutateAsync({ docId });
            toast.success('Document ingestion started', { description: 'We will notify you when it is ready.' });
        } catch (e) {
            // eslint-disable-next-line no-console
            console.error('Failed to start ingestion for', docId, e);
            toast.error('Failed to start ingestion', { description: (e as Error)?.message });
        } finally {
            setIngestingMap(prev => ({ ...prev, [docId]: false }));
        }
    };

    // Auto-refresh while any document is processing or an ingest has just been triggered
    useEffect(() => {
        const processingStatuses = new Set(['processing', 'parsing', 'chunking', 'embedding', 'indexing']);
        const hasProcessing = (
            (documentsData?.documents || []).some(doc => processingStatuses.has(doc.status as string)) ||
            Object.values(ingestingMap).some(Boolean)
        );
        if (!hasProcessing) return;
        const id = setInterval(async () => {
            const prev = documentsData?.documents || [];
            const wasProcessing = prev.some(doc => processingStatuses.has(doc.status as string));
            const result = await refetch();
            const next = result.data?.documents || [];
            const nowReady = next.filter(doc => doc.status === 'ready' && prev.find(p => p.id === doc.id && processingStatuses.has(p.status as string)));
            if (nowReady.length > 0) {
                nowReady.forEach(doc => {
                    toast.success('Document ready', { description: `${doc.title} is now ready for Q&A.` });
                });
            }
        }, 2000);
        return () => clearInterval(id);
    }, [documentsData, ingestingMap, refetch]);

    // Selection state
    const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
    const [selectAll, setSelectAll] = useState(false);

    // Handle document selection
    const toggleDocumentSelection = (docId: string) => {
        const newSelection = new Set(selectedDocuments);
        if (newSelection.has(docId)) {
            newSelection.delete(docId);
        } else {
            newSelection.add(docId);
        }
        setSelectedDocuments(newSelection);
        setSelectAll(false);
    };

    // Handle select all
    const handleSelectAll = useCallback(() => {
        if (selectAll || selectedDocuments.size > 0) {
            setSelectedDocuments(new Set());
            setSelectAll(false);
        } else {
            const allIds = documentsData?.documents.map(doc => doc.id) || [];
            setSelectedDocuments(new Set(allIds));
            setSelectAll(true);
        }
    }, [selectAll, selectedDocuments.size, documentsData]);

    // Handle bulk actions
    const handleBulkDelete = () => {
        console.log('Delete documents:', Array.from(selectedDocuments));
        // Implement delete functionality
    };

    const handleBulkDownload = () => {
        console.log('Download documents:', Array.from(selectedDocuments));
        // Implement download functionality
    };

    const handleBulkShare = () => {
        console.log('Share documents:', Array.from(selectedDocuments));
        // Implement share functionality
    };

    const handleFinishFileProcessing = (docId: string) => {
        console.log('Document processing completed:', docId);
        // The document list will auto-refresh via query invalidation in the mutation hook
    };


    const quickActions = [
        {
            id: 'upload',
            label: 'Upload Document',
            userPrompt: 'Upload a new document'
        },
        {
            id: 'select-all',
            label: 'Select All',
            userPrompt: 'Select all documents'
        },
        {
            id: 'help',
            label: 'Get Help',
            userPrompt: 'How do I manage documents?'
        }
    ];

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder="Ask questions about documents..."
        >
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                rightElements={<SidebarButton />}
            />

            <div className="px-4 py-1 space-y-4 max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-4">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <BookOpen className="h-6 w-6 text-primary" />
                        <h1 className="text-xl font-semibold text-foreground">IngestIQ</h1>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Upload and process documents for intelligent search
                    </p>
                </div>

                {/* File Upload Section */}
                <KnowledgeDocumentUpload
                    onFinishFileProcessing={handleFinishFileProcessing}
                    maxFileSize={50 * 1024 * 1024} // 50MB
                    acceptedFileTypes={['.pdf', '.doc', '.docx', '.txt', '.md', '.ppt', '.pptx', '.xls', '.xlsx']}
                />



                {/* Documents Section */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-foreground">
                            {typeFilter ? `${documentTypeConfig[typeFilter]?.title || 'Documents'}` : 'Documents'}
                        </h2>
                        
                        {/* Bulk Actions */}
                        {selectedDocuments.size > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                    {selectedDocuments.size} selected
                                </span>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2"
                                    onClick={handleBulkDownload}
                                >
                                    <Download className="h-3 w-3 mr-1" />
                                    Download
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2"
                                    onClick={handleBulkShare}
                                >
                                    <Share2 className="h-3 w-3 mr-1" />
                                    Share
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2 text-destructive hover:text-destructive"
                                    onClick={handleBulkDelete}
                                >
                                    <Trash2 className="h-3 w-3 mr-1" />
                                    Delete
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Loading State */}
                    {isLoading && (
                        <Card className="divide-y">
                            {[...Array(3)].map((_, idx) => (
                                <div key={idx} className="p-4">
                                    <Skeleton className="h-4 w-3/4 mb-2" />
                                    <Skeleton className="h-3 w-1/2" />
                                </div>
                            ))}
                        </Card>
                    )}

                    {/* Error State */}
                    {error && (
                        <Card className="p-6">
                            <div className="flex flex-col items-center justify-center text-center">
                                <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                                <p className="text-sm text-muted-foreground">
                                    Unable to load documents
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {error.message}
                                </p>
                            </div>
                        </Card>
                    )}

                    {/* Documents List with Checkboxes */}
                    {!isLoading && !error && documentsData && (
                        <Card className="divide-y">
                            {/* Select All Header */}
                            {documentsData.documents.length > 0 && (
                                <div className="p-3 bg-muted/50 flex items-center gap-3">
                                    <Checkbox
                                        checked={selectAll || (selectedDocuments.size > 0 && selectedDocuments.size === documentsData.documents.length)}
                                        onCheckedChange={handleSelectAll}
                                    />
                                    <span className="text-xs font-medium">Select All</span>
                                </div>
                            )}
                            
                            {documentsData.documents.length > 0 ? (
                                documentsData.documents.map((document) => (
                                    <div
                                        key={document.id}
                                        className="p-4 hover:bg-muted/50 transition-colors"
                                    >
                                        <div className="flex items-start gap-3">
                                            <Checkbox
                                                checked={selectedDocuments.has(document.id)}
                                                onCheckedChange={() => toggleDocumentSelection(document.id)}
                                                className="mt-0.5"
                                            />
                                            <div 
                                                className="flex-1 cursor-pointer"
                                                onClick={() => router.push(`/${slug}/knowledge/knowledge-iq/ask/${document.id}`)}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex-1">
                                                        <h3 className="text-sm font-medium text-foreground mb-1">
                                                            {document.title}
                                                        </h3>
                                                        {document.summary && (
                                                            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                                                                {document.summary}
                                                            </p>
                                                        )}
                                                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                            {/* Status Badge */}
                                                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeConfig(document.status).className}`}>
                                                                {getStatusBadgeConfig(document.status).label}
                                                                {(['processing','parsing','chunking','embedding','indexing'] as const).includes(document.status as any) && (
                                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                                )}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1">
                                                                <Tag className="h-3 w-3" />
                                                                {document.type}
                                                            </span>
                                                            {document.tags.length > 0 && (
                                                                <span className="flex items-center gap-1">
                                                                    {document.tags.slice(0, 2).join(', ')}
                                                                    {document.tags.length > 2 && ` +${document.tags.length - 2}`}
                                                                </span>
                                                            )}
                                                            <span className="flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                {formatDistanceToNow(new Date(document.updated_at), { addSuffix: true })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {/* Ask only when ready */}
                                                        {document.status === 'ready' ? (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 px-2 text-xs"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    router.push(`/${slug}/knowledge/knowledge-iq/ask/${document.id}`);
                                                                }}
                                                            >
                                                                <MessageSquare className="h-3 w-3 mr-1" />
                                                                Ask
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 px-2 text-xs"
                                                                disabled={ingestingMap[document.id] || document.status === 'processing'}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleIngestDocument(document.id);
                                                                }}
                                                            >
                                                                {(ingestingMap[document.id] || document.status === 'processing') ? (
                                                                    <>
                                                                        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                                                        Ingesting
                                                                    </>
                                                                ) : (
                                                                    <>Ingest</>
                                                                )}
                                                            </Button>
                                                        )}
                                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-6 text-center">
                                    <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                                    <p className="text-sm text-muted-foreground">
                                        No documents available yet
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Upload your first document to get started
                                    </p>
                                </div>
                            )}
                        </Card>
                    )}
                </div>


            </div>
        </IQPanelView>
    );
}