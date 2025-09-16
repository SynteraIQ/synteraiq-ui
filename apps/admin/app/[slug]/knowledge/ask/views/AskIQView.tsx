'use client';

import { HeaderV2, Button, Badge, DataTable, Column, Input } from '@synteraiq/design-system';
import {
  MessageCircle,
  Sparkles,
  BookOpen,
  TrendingUp,
  Search,
  FileText,
  Send,
  PanelRightClose,
  PanelRightOpen
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import React from 'react';
import { TopicsSidebar } from '../sidebars/TopicsSidebar';
import { KnowledgeFAQSidebar } from '../sidebars/KnowledgeFAQSidebar';

interface AskIQViewProps {
  slug: string;
}

interface KnowledgeDocument {
  id: string;
  title: string;
  status: string;
  created_at: string;
  updated_at: string;
  summary?: string;
  page_count?: number;
  file_size?: number;
  file_type?: string;
}

export function AskIQView({ slug }: AskIQViewProps) {
  const router = useRouter();
  const { smartGoBack, navigateToBreadcrumb } = useSmartNavigation();

  // Custom breadcrumbs with account name formatting
  const breadcrumbs = React.useMemo(() => {
    // Format account name from slug
    const accountName = slug
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    return [
      {
        label: accountName,
        path: `/${slug}`,
        isClickable: true
      },
      {
        label: 'Knowledge',
        path: `/${slug}/knowledge`,
        isClickable: true
      },
      {
        label: 'Ask',
        path: `/${slug}/knowledge/ask`,
        isClickable: false
      }
    ];
  }, [slug]);

  // State
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
  const [documentTypeFilter, setDocumentTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedDocument, setSelectedDocument] = useState<KnowledgeDocument | null>(null);
  const [askQuestion, setAskQuestion] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'topics' | 'faq' | 'quick-actions' | 'stats'>('faq');

  // Fetch documents
  const { data: documentsData, isLoading, error, refetch } = useFetchKnowledgeDocuments({
    page: currentPage,
    page_size: pageSize,
  });

  // Filter documents locally
  const filteredDocuments = React.useMemo(() => {
    let filtered = documentsData?.documents || [];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(d =>
        d.title?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply document type filter
    if (documentTypeFilter !== 'all') {
      filtered = filtered.filter(doc => {
        const docTitle = doc.title?.toLowerCase() || '';
        const docType = doc.type?.toLowerCase() || '';
        const tags = doc.tags || [];

        switch (documentTypeFilter) {
          case 'sop':
            return docTitle.includes('sop') || docType === 'sop' || tags.includes('SOP');
          case 'manual':
            return docTitle.includes('manual') || docType === 'manual' || tags.includes('Manual');
          case 'policy':
            return docTitle.includes('policy') || docType === 'policy' || tags.includes('Policy');
          case 'guideline':
            return docTitle.includes('guideline') || docType === 'guideline' || tags.includes('Guideline');
          case 'template':
            return docTitle.includes('template') || docType === 'template' || tags.includes('Template');
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [documentsData?.documents, searchQuery, documentTypeFilter]);

  // Auto-refresh periodically
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 10000);
    return () => clearInterval(interval);
  }, [refetch]);

  // Calculate stats
  const stats = {
    total: documentsData?.documents?.length || 0,
    ready: documentsData?.documents?.filter(d => d.status === 'published' || d.status === 'approved' || d.status === 'ready').length || 0,
    selected: selectedDocuments.size
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge variant="success">Published</Badge>;
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'ready':
        return <Badge variant="success">Ready</Badge>;
      case 'parsed':
        return <Badge variant="warning" className="animate-pulse">Parsed</Badge>;
      case 'chunked':
        return <Badge variant="warning" className="animate-pulse">Chunked</Badge>;
      case 'processing':
        return <Badge variant="warning" className="animate-pulse">Processing</Badge>;
      case 'draft':
        return <Badge variant="secondary">Draft</Badge>;
      case 'archived':
        return <Badge variant="secondary">Archived</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Handle ask all documents navigation
  const handleAskAllDocuments = (question?: string) => {
    const queryToSend = question || askQuestion;
    if (queryToSend.trim()) {
      router.push(`/${slug}/knowledge/ask-all?q=${encodeURIComponent(queryToSend)}`);
    }
    setAskQuestion('');
  };

  // Handle document selection
  const toggleDocumentSelection = (docId: string) => {
    const newSelection = new Set(selectedDocuments);
    if (newSelection.has(docId)) {
      newSelection.delete(docId);
    } else {
      newSelection.add(docId);
    }
    setSelectedDocuments(newSelection);
  };

  // Define table columns
  const columns: Column<KnowledgeDocument>[] = [
    {
      key: 'title',
      label: 'Document',
      render: (document) => (
        <div className="space-y-1">
          <p className="font-medium text-sm">{document.title}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {document.file_type && (
              <span className="uppercase">{document.file_type.replace('.', '')}</span>
            )}
            {document.page_count && (
              <>
                <span className="text-muted-foreground/50">•</span>
                <span>{document.page_count} pages</span>
              </>
            )}
            {document.file_size && (
              <>
                <span className="text-muted-foreground/50">•</span>
                <span>{(document.file_size / 1024 / 1024).toFixed(1)} MB</span>
              </>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (document) => (
        <div className="space-y-1">
          {getStatusBadge(document.status)}
        </div>
      )
    },
    {
      key: 'updated_at',
      label: 'Last Updated',
      render: (document) => (
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(document.updated_at), { addSuffix: true })}
        </span>
      )
    }
  ];

  // Render actions for each document
  const renderActions = (document: KnowledgeDocument) => (
    <Button
      variant="ghost"
      size="sm"
      onClick={(e) => {
        e.stopPropagation();
        router.push(`/${slug}/knowledge/ask/${document.id}`);
      }}
      title="Ask about this document"
      className="text-xs text-primary hover:text-primary/80"
    >
      <MessageCircle className="h-4 w-4 mr-1" />
      Ask
    </Button>
  );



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
      prompt: 'Provide a comprehensive summary of all documents'
    },
    {
      id: 'insights',
      label: 'Key Insights',
      prompt: 'What are the key insights and important points from all documents?'
    },
    {
      id: 'common-themes',
      label: 'Common Themes',
      prompt: 'Identify the common themes and patterns across all documents'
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
          <div className="px-4 py-1 flex-1 overflow-auto">
            {/* Department and Document Type Filter */}
            <div className="flex items-center justify-between gap-4 mb-4">
              {/* Department Info */}
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Department:</span>
                <span className="text-muted-foreground">Finance</span>
                <span className="mx-2 text-muted-foreground">|</span>
                <span className="font-medium">SubDepartment:</span>
                <span className="text-muted-foreground">CapEx</span>
              </div>

          {/* Document Type Filters */}
          <div className="flex items-center gap-1">
            <Button
              variant={documentTypeFilter === 'all' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('all')}
            >
              All Documents
            </Button>
            <Button
              variant={documentTypeFilter === 'sop' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('sop')}
            >
              SOPs
            </Button>
            <Button
              variant={documentTypeFilter === 'manual' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('manual')}
            >
              Manuals
            </Button>
            <Button
              variant={documentTypeFilter === 'policy' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('policy')}
            >
              Policies
            </Button>
            <Button
              variant={documentTypeFilter === 'guideline' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('guideline')}
            >
              Guidelines
            </Button>
            <Button
              variant={documentTypeFilter === 'template' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={() => setDocumentTypeFilter('template')}
            >
              Templates
            </Button>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex gap-2 mb-3">
          <div className="flex-1 relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-sm border border-border/50 rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary/50"
            />
          </div>
        </div>

            {/* Documents Table */}
            <DataTable
              data={filteredDocuments}
              columns={columns}
              selectedItem={selectedDocument}
              onSelectItem={setSelectedDocument}
              currentPage={currentPage}
              totalPages={Math.ceil((documentsData?.documents?.length || 0) / pageSize)}
              pageSize={pageSize}
              totalCount={documentsData?.documents?.length}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              emptyMessage="No documents found. Visit the Train section to upload documents."
              getItemId={(document) => document.id}
              actions={{
                render: renderActions
              }}
            />
          </div>
          
          {/* Bottom Chat Input Section */}
          <div className="border-t bg-background">
            {/* Quick Actions */}
            <div className="px-6 py-3 border-b">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-muted-foreground">Quick Actions - Ask across all documents</p>
                <Badge variant="secondary" className="text-xs">
                  {stats.ready} documents ready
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
                  <MessageCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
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
              {activeTab === 'faq' && <KnowledgeFAQSidebar />}
              {activeTab === 'topics' && (
                <TopicsSidebar
                  documents={filteredDocuments}
                  selectedDocuments={selectedDocuments}
                  onDocumentSelect={toggleDocumentSelection}
                  onSelectAll={() => {
                    if (selectedDocuments.size === filteredDocuments.length) {
                      setSelectedDocuments(new Set());
                    } else {
                      setSelectedDocuments(new Set(filteredDocuments.map(d => d.id)));
                    }
                  }}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}