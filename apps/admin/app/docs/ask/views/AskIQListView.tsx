'use client';

import { HeaderV2, IQPanelView, Card, useIqPanel, Button, Skeleton, Badge } from '@synteraiq/design-system';
import { BookOpen, FileText, Tag, Clock, MessageSquare, AlertCircle, Search, Eye, Filter } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { formatDistanceToNow } from 'date-fns';
import { useState, useCallback, useEffect } from 'react';
import type { DocumentType, DocumentStatus } from '@/src/features/knowledge/model/types';
import { documentTypeConfig } from '@/src/features/knowledge/utils/document-type-utils';

// Helper function to get status badge styling
function getStatusBadgeConfig(status: DocumentStatus) {
    switch (status) {
        case 'ready':
            return { label: 'Ready', className: 'bg-green-100 text-green-700' };
        case 'processing':
        case 'parsing':
        case 'chunking':
        case 'embedding':
        case 'indexing':
            return { label: 'Processing', className: 'bg-yellow-100 text-yellow-700' };
        case 'draft':
            return { label: 'Draft', className: 'bg-gray-100 text-gray-700' };
        case 'error':
            return { label: 'Error', className: 'bg-red-100 text-red-700' };
        default:
            return { label: status, className: 'bg-gray-100 text-gray-700' };
    }
}

export function AskIQListView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const { SidebarButton } = useIqPanel();

    // Get type filter from URL query params
    const typeFilter = searchParams.get('type') as DocumentType | null;
    const [searchQuery, setSearchQuery] = useState('');
    
    // Fetch all documents for browsing
    const { data: documentsData, isLoading, error, refetch } = useFetchKnowledgeDocuments({
        page: 1,
        page_size: 50, // Show more documents for browsing
        // Removed status_filter to show all documents
        type_filter: typeFilter || undefined
    });

    // Filter documents based on search query
    const filteredDocuments = documentsData?.documents?.filter(doc => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            doc.title?.toLowerCase().includes(query) ||
            doc.tags?.some(tag => tag.toLowerCase().includes(query))
        );
    }) || [];

    // Auto-refresh periodically to check for newly ready documents
    useEffect(() => {
        const interval = setInterval(() => {
            refetch();
        }, 10000); // Refresh every 10 seconds
        return () => clearInterval(interval);
    }, [refetch]);

    const quickActions = [
        {
            id: 'recent',
            label: 'Show Recent Documents',
            userPrompt: 'Show me the most recent documents'
        },
        {
            id: 'search',
            label: 'Search Documents',
            userPrompt: 'Help me find a specific document'
        },
        {
            id: 'help',
            label: 'Get Help',
            userPrompt: 'How do I ask questions about documents?'
        }
    ];

    // Document type filter options
    const typeFilters = [
        { value: null, label: 'All Types', icon: <FileText className="h-3 w-3" /> },
        { value: 'pdf', label: 'PDF', icon: <FileText className="h-3 w-3" /> },
        { value: 'document', label: 'Documents', icon: <FileText className="h-3 w-3" /> },
        { value: 'presentation', label: 'Presentations', icon: <FileText className="h-3 w-3" /> },
        { value: 'spreadsheet', label: 'Spreadsheets', icon: <FileText className="h-3 w-3" /> },
    ];

    const handleTypeFilter = (type: DocumentType | null) => {
        const params = new URLSearchParams(searchParams.toString());
        if (type) {
            params.set('type', type);
        } else {
            params.delete('type');
        }
        router.push(`/docs/ask?${params.toString()}`);
    };

    return (
        <IQPanelView
            quickActions={quickActions}
            inputPlaceholder="Ask questions about your documents..."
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
                        <MessageSquare className="h-6 w-6 text-primary" />
                        <h1 className="text-xl font-semibold text-foreground">AskIQ</h1>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Browse and ask questions about your document collection
                    </p>
                </div>

                {/* Search and Filter Bar */}
                <Card className="p-3">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search documents by title, description, or tags..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                            />
                        </div>
                        <div className="flex gap-2">
                            {typeFilters.map((filter) => (
                                <Button
                                    key={filter.value || 'all'}
                                    variant={typeFilter === filter.value ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => handleTypeFilter(filter.value as DocumentType | null)}
                                    className="h-9"
                                >
                                    {filter.icon}
                                    <span className="ml-1 hidden sm:inline">{filter.label}</span>
                                </Button>
                            ))}
                        </div>
                    </div>
                </Card>

                {/* Document Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Card className="p-3">
                        <div className="text-xs text-muted-foreground">Total Documents</div>
                        <div className="text-lg font-semibold">{documentsData?.documents?.length || 0}</div>
                    </Card>
                    <Card className="p-3">
                        <div className="text-xs text-muted-foreground">Available Documents</div>
                        <div className="text-lg font-semibold text-primary">{filteredDocuments.length}</div>
                    </Card>
                    <Card className="p-3">
                        <div className="text-xs text-muted-foreground">Document Types</div>
                        <div className="text-lg font-semibold">{new Set(filteredDocuments.map(d => d.type)).size}</div>
                    </Card>
                    <Card className="p-3">
                        <div className="text-xs text-muted-foreground">Last Updated</div>
                        <div className="text-xs font-medium">
                            {filteredDocuments[0] ? formatDistanceToNow(new Date(filteredDocuments[0].updated_at), { addSuffix: true }) : 'N/A'}
                        </div>
                    </Card>
                </div>

                {/* Documents Section */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-foreground">
                            Available Documents {searchQuery && `(${filteredDocuments.length} results)`}
                        </h2>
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

                    {/* Documents Grid */}
                    {!isLoading && !error && filteredDocuments && (
                        <>
                            {filteredDocuments.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {filteredDocuments.map((document) => {
                                        const statusConfig = getStatusBadgeConfig(document.status as DocumentStatus);
                                        const typeConfig = documentTypeConfig[document.type as DocumentType] || documentTypeConfig.document;
                                        
                                        return (
                                            <Card
                                                key={document.id}
                                                className="p-4 hover:shadow-md transition-all cursor-pointer group"
                                                onClick={() => router.push(`/docs/${document.id}`)}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                                                        <FileText className="h-4 w-4 text-primary" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-sm font-medium text-foreground truncate mb-1">
                                                            {document.title}
                                                        </h3>
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <Badge variant="secondary" className="text-xs py-0">
                                                                {typeConfig.title}
                                                            </Badge>
                                                            <span className={`text-xs px-1.5 py-0.5 rounded ${statusConfig.className}`}>
                                                                {statusConfig.label}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                                                            <span className="flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                {formatDistanceToNow(new Date(document.created_at), { addSuffix: true })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        {document.tags?.slice(0, 2).map((tag, idx) => (
                                                            <span key={idx} className="text-xs bg-muted px-2 py-0.5 rounded">
                                                                {tag}
                                                            </span>
                                                        ))}
                                                        {document.tags && document.tags.length > 2 && (
                                                            <span className="text-xs text-muted-foreground">
                                                                +{document.tags.length - 2}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-7 px-2 text-xs"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            router.push(`/docs/${document.id}`);
                                                        }}
                                                    >
                                                        <Eye className="h-3 w-3 mr-1" />
                                                        View
                                                    </Button>
                                                </div>
                                            </Card>
                                        );
                                    })}
                                </div>
                            ) : (
                                <Card className="p-8">
                                    <div className="flex flex-col items-center justify-center text-center">
                                        <Search className="h-12 w-12 text-muted-foreground mb-3" />
                                        <p className="text-sm font-medium text-foreground mb-1">
                                            {searchQuery ? 'No documents found' : 'No documents available'}
                                        </p>
                                        <p className="text-xs text-muted-foreground max-w-sm">
                                            {searchQuery 
                                                ? 'Try adjusting your search terms or filters'
                                                : 'Documents will appear here once they are uploaded and processed in IngestIQ'
                                            }
                                        </p>
                                        {!searchQuery && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="mt-4"
                                                onClick={() => router.push('/docs/ingest')}
                                            >
                                                Go to IngestIQ
                                            </Button>
                                        )}
                                    </div>
                                </Card>
                            )}
                        </>
                    )}
                </div>
            </div>
        </IQPanelView>
    );
}