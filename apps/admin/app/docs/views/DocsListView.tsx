'use client';

import { HeaderV2, IQPanelView, Card, useIqPanel, Button, Skeleton } from '@synteraiq/design-system';
import { BookOpen, FileText, Search, Tag, Clock, MessageSquare, AlertCircle } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { KnowledgeDocumentUpload } from '@/src/features/knowledge/ui/KnowledgeDocumentUpload/KnowledgeDocumentUpload';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { formatDistanceToNow } from 'date-fns';
import { useMemo, useState, useEffect, useCallback } from 'react';
import type { DocumentType } from '@/src/features/knowledge/model/types';
import { documentTypeConfig, formatDocumentCount } from '@/src/features/knowledge/utils/document-type-utils';

export function DocsListView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
    const { SidebarButton } = useIqPanel();

    // Get type filter from URL query params
    const typeFilter = searchParams.get('type') as DocumentType | null;
    const searchQuery = searchParams.get('search') || undefined;

    // Search input state
    const [searchInput, setSearchInput] = useState(searchQuery || '');
    const [debouncedSearch, setDebouncedSearch] = useState(searchQuery || '');

    // Update search input when URL changes
    useEffect(() => {
        setSearchInput(searchQuery || '');
        setDebouncedSearch(searchQuery || '');
    }, [searchQuery]);

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput);
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [searchInput]);

    // Update URL when debounced search changes
    useEffect(() => {
        if (debouncedSearch !== searchQuery) {
            const params = new URLSearchParams(searchParams.toString());

            if (debouncedSearch) {
                params.set('search', debouncedSearch);
            } else {
                params.delete('search');
            }

            router.push(`/docs?${params.toString()}`);
        }
    }, [debouncedSearch, searchQuery, searchParams, router]);

    // Handle search submit (Enter key)
    const handleSearchSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        setDebouncedSearch(searchInput);
    }, [searchInput]);

    // Fetch recent documents from knowledge base with optional type filter
    const { data: documentsData, isLoading, error } = useFetchKnowledgeDocuments({
        page: 1,
        page_size: 5, // Show top 5 recent documents
        status_filter: 'ready', // Only show ready documents
        type_filter: typeFilter || undefined,
        search_query: searchQuery
    });

    const handleFinishFileProcessing = (docId: string) => {
        console.log('Document processing completed:', docId);
        // The document list will auto-refresh via query invalidation in the mutation hook
    };

    // Fetch all documents for category statistics (separate from recent documents)
    const { data: allDocumentsData } = useFetchKnowledgeDocuments({
        page: 1,
        page_size: 100, // Get more documents for better statistics
        status_filter: 'ready'
    });

    // Generate categories based on document types
    const categories = useMemo(() => {
        if (!allDocumentsData?.documents) {
            // Return default categories when no data
            return Object.entries(documentTypeConfig).slice(0, 4).map(([type, config]) => {
                const Icon = config.icon;
                return {
                    title: config.title,
                    description: config.description,
                    icon: <Icon className="h-5 w-5" />,
                    type: type as DocumentType,
                    count: formatDocumentCount(0, config.displayName),
                    updated: 'No data yet'
                };
            });
        }

        // Count documents by type
        const typeCounts = allDocumentsData.documents.reduce((acc, doc) => {
            acc[doc.type] = (acc[doc.type] || 0) + 1;
            return acc;
        }, {} as Record<DocumentType, number>);

        // Get most recent update for each type
        const typeUpdates = allDocumentsData.documents.reduce((acc, doc) => {
            if (!acc[doc.type] || new Date(doc.updated_at) > new Date(acc[doc.type])) {
                acc[doc.type] = doc.updated_at;
            }
            return acc;
        }, {} as Record<DocumentType, string>);

        // Build categories array with actual data
        return Object.entries(typeCounts)
            .sort((a, b) => b[1] - a[1]) // Sort by count descending
            .slice(0, 4) // Take top 4
            .map(([type, count]) => {
                const config = documentTypeConfig[type as DocumentType];
                const Icon = config.icon;
                const updated = typeUpdates[type as DocumentType];
                return {
                    title: config.title,
                    description: config.description,
                    icon: <Icon className="h-5 w-5" />,
                    type: type as DocumentType,
                    count: formatDocumentCount(count, config.displayName),
                    updated: updated ? formatDistanceToNow(new Date(updated), { addSuffix: true }) : 'No updates'
                };
            });
    }, [allDocumentsData]);

    // Generate popular topics from document tags
    const popularTopics = useMemo(() => {
        if (!allDocumentsData?.documents) {
            // Return default topics when no data
            return ['CapEx Approval', 'Budget Planning', 'ROI Analysis', 'Workflow Automation',
                'Proposal Templates', 'Compliance', 'Best Practices', 'FAQs'];
        }

        // Count tag occurrences across all documents
        const tagCounts = allDocumentsData.documents.reduce((acc, doc) => {
            doc.tags.forEach(tag => {
                // Capitalize first letter of each word for display
                const formattedTag = tag.split('-').map(word =>
                    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                ).join(' ');
                acc[formattedTag] = (acc[formattedTag] || 0) + 1;
            });
            return acc;
        }, {} as Record<string, number>);

        // Sort by count and take top 8
        const sortedTags = Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([tag]) => tag);

        // If we have less than 8 tags, add some defaults
        const defaultTags = ['Best Practices', 'Documentation', 'FAQs', 'Templates'];
        const finalTags = [...sortedTags];

        defaultTags.forEach(tag => {
            if (finalTags.length < 8 && !finalTags.includes(tag)) {
                finalTags.push(tag);
            }
        });

        return finalTags.slice(0, 8);
    }, [allDocumentsData]);

    const quickActions = [
        {
            id: 'search-docs',
            label: 'Search Documentation',
            userPrompt: 'Search documentation'
        },
        {
            id: 'best-practices',
            label: 'Show Best Practices',
            userPrompt: 'Show best practices for CapEx proposals'
        },
        {
            id: 'templates',
            label: 'Browse Templates',
            userPrompt: 'Show available templates'
        },
        {
            id: 'help',
            label: 'Get Help',
            userPrompt: 'How do I create a proposal?'
        }
    ];

    const sidebarTabs = [
        { id: 'categories', label: 'Categories', component: <div>Categories Sidebar</div> },
        { id: 'search', label: 'Search', component: <div>Search Sidebar</div> },
    ];

    return (
        <IQPanelView
            quickActions={quickActions}
            sidebarTabs={sidebarTabs}
            inputPlaceholder="Search documentation, ask questions, or explore guides..."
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
                        <BookOpen className="h-6 w-6 text-blue-600" />
                        <h1 className="text-xl font-semibold text-foreground">DocumentIQ</h1>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Intelligent document management and search
                    </p>
                </div>

                {/* File Upload Section */}
                <KnowledgeDocumentUpload
                    onFinishFileProcessing={handleFinishFileProcessing}
                    maxFileSize={50 * 1024 * 1024} // 50MB
                    acceptedFileTypes={['.pdf', '.doc', '.docx', '.txt', '.md', '.ppt', '.pptx', '.xls', '.xlsx']}
                />

                {/* Categories Grid */}
                <div className="space-y-3">
                    <h2 className="text-base font-semibold text-foreground">Recent Categories</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        {categories.map((category, idx) => (
                            <Card
                                key={idx}
                                className="p-4 hover:shadow-md transition-shadow cursor-pointer group"
                                onClick={() => router.push(`/docs?type=${category.type}`)}
                            >
                                <div className="flex flex-col h-full">
                                    <div className="flex items-start gap-3 mb-3">
                                        <div className="p-1.5 bg-primary/10 rounded-lg shrink-0 group-hover:bg-primary/20 transition-colors">
                                            {category.icon}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-sm font-semibold text-foreground truncate">
                                                {category.title}
                                            </h3>
                                            <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                                                {category.description}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between text-xs mt-auto pt-2 border-t border-border/50">
                                        <span className="text-primary font-medium">
                                            {category.count}
                                        </span>
                                        <span className="text-muted-foreground flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            <span className="truncate max-w-[100px]">{category.updated}</span>
                                        </span>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Popular Topics */}
                <div className="space-y-3">
                    <h2 className="text-base font-semibold text-foreground">Popular Topics</h2>
                    <div className="flex flex-wrap gap-2">
                        {popularTopics.map((topic) => (
                            <button
                                key={topic}
                                className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-full text-xs hover:bg-secondary/80 transition-colors"
                                onClick={() => {
                                    // Navigate to search with the topic as a filter
                                    router.push(`/docs?search=${encodeURIComponent(topic)}`);
                                }}
                            >
                                {topic}
                            </button>
                        ))}
                    </div>
                </div>


                {/* Recent Articles */}
                <div className="space-y-3">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-base font-semibold text-foreground">
                                {typeFilter ? `${documentTypeConfig[typeFilter]?.title || 'Documents'}` :
                                    searchQuery ? 'Search Results' : 'Recent Documents'}
                            </h2>
                            {(typeFilter || searchQuery) && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => router.push('/docs')}
                                >
                                    Clear filters
                                </Button>
                            )}
                        </div>
                        {/* Active filters display */}
                        {(typeFilter || searchQuery) && (
                            <div className="flex items-center gap-2 flex-wrap">
                                {typeFilter && (
                                    <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs">
                                        <Tag className="h-3 w-3" />
                                        <span>Type: {documentTypeConfig[typeFilter]?.title}</span>
                                    </div>
                                )}
                                {searchQuery && (
                                    <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs">
                                        <Search className="h-3 w-3" />
                                        <span>Search: {searchQuery}</span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSearchSubmit} className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search articles, templates, and documentation..."
                            className="w-full pl-10 pr-12 py-2 bg-background border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                            {/* Loading indicator when searching */}
                            {searchInput !== debouncedSearch && searchInput && (
                                <div className="animate-spin h-3 w-3 border-2 border-primary border-t-transparent rounded-full" />
                            )}
                            {/* Clear button */}
                            {searchInput && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchInput('');
                                        setDebouncedSearch('');
                                    }}
                                    className="text-muted-foreground hover:text-foreground transition-colors p-1"
                                >
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </form>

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

                    {/* Documents List */}
                    {!isLoading && !error && documentsData && (
                        <Card className="divide-y">
                            {documentsData.documents.length > 0 ? (
                                documentsData.documents.map((document) => (
                                    <div
                                        key={document.id}
                                        className="p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                                        onClick={() => router.push(`/docs/${document.id}`)}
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
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 px-2 text-xs"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        router.push(`/docs/ask/${document.id}`);
                                                    }}
                                                >
                                                    <MessageSquare className="h-3 w-3 mr-1" />
                                                    Ask
                                                </Button>
                                                <FileText className="h-4 w-4 text-muted-foreground" />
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