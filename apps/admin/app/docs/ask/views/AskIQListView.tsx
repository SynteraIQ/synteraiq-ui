'use client';

import { HeaderV2, Card, Button, Skeleton, Badge, ScrollArea, Input, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@synteraiq/design-system';
import { FileText, Clock, MessageSquare, AlertCircle, Search, Download, ChevronRight, HelpCircle, Hash, Users, TrendingUp, BookOpen, FileQuestion, Calendar, Folder, Star, Send, Sparkles, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { formatDistanceToNow } from 'date-fns';
import { useState, useEffect } from 'react';
import type { DocumentType, DocumentStatus } from '@/src/features/knowledge/model/types';
import { documentTypeConfig } from '@/src/features/knowledge/utils/document-type-utils';
import { FAQSidebar } from '../sidebars/FAQSidebar';
import { TopicsSidebar } from '../sidebars/TopicsSidebar';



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

export function AskIQListView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

    const [searchQuery, setSearchQuery] = useState('');
    const [askQuestion, setAskQuestion] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [activeTab, setActiveTab] = useState<'faq' | 'topics'>('faq');
    
    // Fetch all documents for browsing
    const { data: documentsData, isLoading, error, refetch } = useFetchKnowledgeDocuments({
        page: 1,
        page_size: 50,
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

    // Auto-refresh periodically
    useEffect(() => {
        const interval = setInterval(() => {
            refetch();
        }, 10000);
        return () => clearInterval(interval);
    }, [refetch]);
    
    // Handle ask all documents
    const handleAskAllDocuments = (question?: string) => {
        const queryToSend = question || askQuestion;
        if (queryToSend.trim()) {
            router.push(`/docs/ask-all?q=${encodeURIComponent(queryToSend)}`);
        }
        setAskQuestion('');
    };
    
    // Quick actions for multi-document analysis
    const quickActions = [
        {
            id: 'compare',
            label: 'Compare All',
            prompt: 'Compare and highlight the differences between all documents'
        },
        {
            id: 'summarize',
            label: 'Summarize',
            prompt: 'Provide a summary of all documents'
        },
        {
            id: 'insights',
            label: 'Key Insights',
            prompt: 'What are the key insights from all documents?'
        },
        {
            id: 'common',
            label: 'Common Themes',
            prompt: 'What are the common themes across all documents?'
        }
    ];

    return (
        <div className="flex flex-col h-full bg-background">
            <HeaderV2
                navigationStyle="breadcrumb"
                onBack={smartGoBack}
                breadcrumbs={breadcrumbs}
                onBreadcrumbNavigate={navigateToBreadcrumb}
                rightElements={
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="h-8 px-2"
                    >
                        {isSidebarOpen ? (
                            <PanelRightClose className="h-4 w-4" />
                        ) : (
                            <PanelRightOpen className="h-4 w-4" />
                        )}
                    </Button>
                }
            />

            {/* Main Container with Sidebar */}
            <div className="flex flex-1 overflow-hidden">
                {/* Main Content Area */}
                <div className={`flex flex-col flex-1 bg-background transition-all duration-300 ${isSidebarOpen ? '' : 'w-full'}`}>
                    {/* Search and Filter Bar */}
                    <div className="px-6 py-4 border-b bg-background flex-shrink-0">
                        <div className="flex items-center justify-between gap-4">
                            <div className="relative flex-1 max-w-2xl">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="Search your documents..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 h-9 bg-muted/30"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm" className="h-9 px-3">
                                    <Folder className="h-4 w-4 mr-2" />
                                    All Documents
                                </Button>
                                <Button variant="ghost" size="sm" className="h-9 px-3">
                                    <Star className="h-4 w-4 mr-2" />
                                    Favorites
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Document List */}
                    <div className="flex-1 overflow-hidden flex flex-col">
                        <div className="px-6 py-4 border-b">
                            {/* Results Header */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-semibold text-foreground">
                                        Your Documents
                                    </h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {filteredDocuments.length} documents • {filteredDocuments.filter(d => d.status === 'ready').length} ready for questions
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Document Table */}
                        <div className="flex-1 overflow-auto bg-background px-6">
                            {/* Loading State */}
                            {isLoading && (
                                <div className="py-8 flex items-center justify-center">
                                    <div className="space-y-2">
                                        {[...Array(5)].map((_, idx) => (
                                            <div key={idx} className="flex gap-4">
                                                <Skeleton className="h-10 w-full" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Error State */}
                            {error && (
                                <div className="py-8 flex items-center justify-center">
                                    <div className="flex flex-col items-center text-center">
                                        <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                                        <p className="text-sm text-muted-foreground">
                                            Unable to load documents
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Document Table */}
                            {!isLoading && !error && filteredDocuments && (
                                <>
                                    {filteredDocuments.length > 0 ? (
                                        <div className="pb-4">
                                            <Table>
                                                <TableHeader>
                                                <TableRow className="hover:bg-transparent border-b">
                                                    <TableHead className="w-[50%] font-medium">Name</TableHead>
                                                    <TableHead className="w-[20%] font-medium">Status</TableHead>
                                                    <TableHead className="w-[20%] font-medium">Modified</TableHead>
                                                    <TableHead className="w-[10%] text-right"></TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {filteredDocuments.map((document) => {
                                                    const statusConfig = getStatusBadgeConfig(document.status as DocumentStatus);
                                                    const isReady = document.status === 'ready';
                                                    
                                                    return (
                                                        <TableRow 
                                                            key={document.id}
                                                            className="group hover:bg-muted/30 cursor-pointer border-b transition-colors"
                                                            onClick={() => router.push(`/docs/${document.id}`)}
                                                        >
                                                            <TableCell className="py-3">
                                                                <div className="flex items-center gap-2.5">
                                                                    <div className={`p-1.5 rounded-md ${isReady ? 'bg-primary/10' : 'bg-muted'}`}>
                                                                        <FileText className={`h-4 w-4 ${isReady ? 'text-primary' : 'text-muted-foreground'}`} />
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                                                                            {document.title}
                                                                        </p>
                                                                        {document.summary && (
                                                                            <p className="text-xs text-muted-foreground truncate max-w-md">
                                                                                {document.summary}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell className="py-3">
                                                                <span className={`text-xs px-2 py-1 rounded-full ${statusConfig.className}`}>
                                                                    {statusConfig.label}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="py-3">
                                                                <span className="text-sm text-muted-foreground">
                                                                    {formatDistanceToNow(new Date(document.created_at), { addSuffix: true })}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="py-3 text-right">
                                                                <div className="flex items-center justify-end gap-1">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="h-8 w-8 p-0"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            // Handle download
                                                                        }}
                                                                    >
                                                                        <Download className="h-4 w-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        className="h-8 px-3 text-xs"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            router.push(`/docs/${document.id}`);
                                                                        }}
                                                                    >
                                                                        Ask
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })}
                                            </TableBody>
                                        </Table>
                                        </div>
                                    ) : (
                                        <div className="py-12 flex items-center justify-center">
                                            <div className="flex flex-col items-center text-center">
                                                <div className="p-3 rounded-full bg-muted mb-4">
                                                    <Search className="h-8 w-8 text-muted-foreground" />
                                                </div>
                                                <p className="text-base font-medium text-foreground mb-1">
                                                    No documents found
                                                </p>
                                                <p className="text-sm text-muted-foreground max-w-sm">
                                                    {searchQuery ? 
                                                        'Try adjusting your search terms or clear the search to see all documents' : 
                                                        'No documents are currently available. Check back later or contact your administrator.'}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                    
                    {/* Bottom Chat Input Section */}
                    <div className="border-t bg-background">
                {/* Quick Actions */}
                <div className="px-6 py-3 border-b">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-medium text-muted-foreground">Quick Actions - Ask across all documents</p>
                        <Badge variant="secondary" className="text-xs">
                            {filteredDocuments.filter(d => d.status === 'ready').length} documents ready
                        </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {quickActions.map((action) => (
                            <Button
                                key={action.id}
                                variant="outline"
                                size="sm"
                                className="h-7 px-3 text-xs"
                                onClick={() => handleAskAllDocuments(action.prompt)}
                            >
                                <Sparkles className="h-3 w-3 mr-1" />
                                {action.label}
                            </Button>
                        ))}
                    </div>
                </div>
                
                {/* Input Area */}
                <div className="px-6 py-4">
                    <div className="flex gap-3">
                        <div className="flex-1 relative">
                            <MessageSquare className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                value={askQuestion}
                                onChange={(e) => setAskQuestion(e.target.value)}
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleAskAllDocuments();
                                    }
                                }}
                                placeholder="Ask a question across all your documents..."
                                className="w-full pl-10 pr-4 h-10"
                            />
                        </div>
                        <Button
                            onClick={() => handleAskAllDocuments()}
                            disabled={!askQuestion.trim()}
                            size="default"
                            className="px-4"
                        >
                            <Send className="h-4 w-4 mr-2" />
                            Ask All
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                        Type your question to search and analyze across all processed documents simultaneously
                    </p>
                </div>
            </div>
                </div>
                
                {/* Right Sidebar */}
                {isSidebarOpen && (
                    <div className="w-80 border-l bg-background flex flex-col overflow-hidden">
                        {/* Tab Headers */}
                        <div className="flex p-4 pb-0">
                            <div className="grid w-full grid-cols-2 gap-1 p-1 bg-muted rounded-lg">
                                <Button
                                    variant={activeTab === 'faq' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setActiveTab('faq')}
                                    className="text-xs h-7"
                                >
                                    FAQ
                                </Button>
                                <Button
                                    variant={activeTab === 'topics' ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => setActiveTab('topics')}
                                    className="text-xs h-7"
                                >
                                    Topics
                                </Button>
                            </div>
                        </div>
                        
                        {/* Tab Content */}
                        <div className="flex-1 overflow-auto p-4">
                            {activeTab === 'faq' ? (
                                <FAQSidebar />
                            ) : (
                                <TopicsSidebar />
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}