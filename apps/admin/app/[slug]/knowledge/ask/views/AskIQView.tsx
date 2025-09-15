'use client';

import { HeaderV2, IQPanelView, useIqPanel, Button, DataTable, Column, Badge, Input } from '@synteraiq/design-system';
import {
  MessageCircle,
  Upload,
  Search,
  FileText,
  Download,
  Send,
  Sparkles,
  BookOpen,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { formatDistanceToNow } from 'date-fns';
import { useState, useEffect } from 'react';
import React from 'react';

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
  const { handleActionExecution, SidebarButton } = useIqPanel();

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
  const [searchQuery, setSearchQuery] = useState('');
  const [askQuestion, setAskQuestion] = useState('');
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Fetch documents
  const { data: documentsData, isLoading, error, refetch } = useFetchKnowledgeDocuments({
    page: currentPage,
    page_size: pageSize,
  });

  // Filter documents based on search and status
  const filteredDocuments = React.useMemo(() => {
    let filtered = documentsData?.documents || [];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(doc => {
        const query = searchQuery.toLowerCase();
        return (
          doc.title?.toLowerCase().includes(query) ||
          doc.summary?.toLowerCase().includes(query) ||
          doc.tags?.some(tag => tag.toLowerCase().includes(query))
        );
      });
    }

    // Only show ready documents for asking questions
    filtered = filtered.filter(doc =>
      doc.status === 'ready' || doc.status === 'published' || doc.status === 'approved'
    );

    return filtered;
  }, [documentsData?.documents, searchQuery]);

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
    ready: filteredDocuments.length,
    selected: selectedDocuments.size
  };

  // Handle asking questions
  const handleAskQuestion = (question?: string) => {
    const queryToSend = question || askQuestion;
    if (!queryToSend.trim()) return;

    // Create context based on selected documents or all
    let context = '';
    if (selectedDocuments.size > 0) {
      const selectedDocs = filteredDocuments.filter(d => selectedDocuments.has(d.id));
      // Navigate to a dedicated ask view with selected documents
      const docIds = Array.from(selectedDocuments).join(',');
      router.push(`/${slug}/knowledge/ask-all?q=${encodeURIComponent(queryToSend)}&docs=${docIds}`);
    } else {
      // Navigate to ask all documents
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

  const toggleSelectAll = () => {
    if (selectedDocuments.size === filteredDocuments.length) {
      setSelectedDocuments(new Set());
    } else {
      setSelectedDocuments(new Set(filteredDocuments.map(d => d.id)));
    }
  };

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
      case 'approved':
      case 'ready':
        return <Badge variant="success">Ready</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Define table columns
  const columns: Column<KnowledgeDocument>[] = [
    {
      key: 'selection',
      label: 'Select',
      render: (document) => (
        <input
          type="checkbox"
          checked={selectedDocuments.has(document.id)}
          onChange={() => toggleDocumentSelection(document.id)}
          className="rounded border-border"
        />
      ),
      width: '40px'
    },
    {
      key: 'title',
      label: 'Document',
      render: (document) => (
        <div
          className="cursor-pointer"
          onClick={() => router.push(`/${slug}/knowledge/ask/${document.id}`)}
        >
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <div className="min-w-0">
              <p className="font-medium text-sm truncate">{document.title}</p>
              {document.summary && (
                <p className="text-xs text-muted-foreground truncate">
                  {document.summary}
                </p>
              )}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (document) => getStatusBadge(document.status),
      width: '100px'
    },
    {
      key: 'updated',
      label: 'Updated',
      render: (document) => (
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(document.updated_at), { addSuffix: true })}
        </span>
      ),
      width: '120px'
    }
  ];

  // Render actions for each document
  const renderActions = (document: KnowledgeDocument) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          router.push(`/${slug}/knowledge/ask/${document.id}`);
        }}
        className="text-xs"
      >
        <MessageCircle className="h-4 w-4 mr-1" />
        Ask
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          // TODO: Implement download
          console.log('Download document:', document.id);
        }}
        className="text-xs"
      >
        <Download className="h-4 w-4" />
      </Button>
    </>
  );

  // Quick actions for multi-document analysis
  const quickActions = [
    {
      id: 'compare',
      label: 'Compare Documents',
      icon: <TrendingUp className="h-4 w-4" />,
      userPrompt: 'Compare and highlight the differences between all documents',
      disabled: stats.ready === 0
    },
    {
      id: 'summarize',
      label: 'Summarize All',
      icon: <BookOpen className="h-4 w-4" />,
      userPrompt: 'Provide a comprehensive summary of all documents',
      disabled: stats.ready === 0
    },
    {
      id: 'insights',
      label: 'Key Insights',
      icon: <Sparkles className="h-4 w-4" />,
      userPrompt: 'What are the key insights and important points from all documents?',
      disabled: stats.ready === 0
    },
    {
      id: 'common-themes',
      label: 'Common Themes',
      icon: <MessageCircle className="h-4 w-4" />,
      userPrompt: 'Identify the common themes and patterns across all documents',
      disabled: stats.ready === 0
    }
  ];

  // Dynamic placeholder
  const getPlaceholder = () => {
    if (stats.ready === 0) {
      return "No documents ready for questions. Upload and process documents first.";
    }
    if (selectedDocuments.size > 0) {
      return `Ask a question about ${selectedDocuments.size} selected document${selectedDocuments.size !== 1 ? 's' : ''}...`;
    }
    return `Ask anything about your ${stats.ready} document${stats.ready !== 1 ? 's' : ''}...`;
  };

  // Sidebar tabs
  const sidebarTabs = [
    {
      id: 'quick-actions',
      label: 'Quick Actions',
      component: (
        <div className="p-4 space-y-3">
          <p className="text-xs text-muted-foreground mb-3">
            Quick actions for document analysis
          </p>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <Button
                key={action.id}
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs"
                onClick={() => handleAskQuestion(action.userPrompt)}
                disabled={action.disabled}
              >
                {action.icon}
                <span className="ml-2">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>
      )
    },
    {
      id: 'stats',
      label: 'Statistics',
      component: (
        <div className="p-4 space-y-4">
          <h3 className="text-sm font-medium mb-3">Document Statistics</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Documents</span>
              <span className="font-medium">{stats.total}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ready for Q&A</span>
              <span className="font-medium text-green-600">{stats.ready}</span>
            </div>
            {stats.selected > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Selected</span>
                <span className="font-medium text-primary">{stats.selected}</span>
              </div>
            )}
          </div>
          {stats.selected > 0 && (
            <div className="pt-3 border-t">
              <Button
                size="sm"
                variant="outline"
                className="w-full text-xs"
                onClick={() => setSelectedDocuments(new Set())}
              >
                Clear Selection
              </Button>
            </div>
          )}
        </div>
      )
    }
  ];

  return (
    <IQPanelView
      quickActions={[]} // Remove quick actions from IQ Panel since we have them in bottom section
      sidebarTabs={sidebarTabs}
      inputPlaceholder="" // Disable IQ Panel chat input
    >
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        rightElements={
          <>
            {stats.ready > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleAskQuestion('What insights can you provide from all documents?')}
                className="text-xs"
              >
                <Sparkles className="h-4 w-4 mr-1" />
                Quick Insights
              </Button>
            )}
            <SidebarButton />
          </>
        }
      />

      <div className="px-4 py-1">
        {/* Header */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <MessageCircle className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold text-foreground">AskIQ</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Ask questions across your knowledge documents
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-3">
          <div className="relative">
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

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">Loading documents...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <AlertCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Unable to load documents</p>
            </div>
          </div>
        )}

        {/* Documents Table */}
        {!isLoading && !error && (
          <>
            {filteredDocuments.length > 0 ? (
              <DataTable
                data={filteredDocuments}
                columns={columns}
                currentPage={currentPage}
                totalPages={Math.ceil((filteredDocuments.length || 0) / pageSize)}
                pageSize={pageSize}
                totalCount={filteredDocuments.length}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
                emptyMessage="No ready documents found. Process your documents first."
                getItemId={(document) => document.id}
                actions={{
                  render: renderActions
                }}
              />
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  No documents ready for questions
                </p>
                <p className="text-xs text-muted-foreground">
                  Upload and process documents to start asking questions
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => router.push(`/${slug}/knowledge/train`)}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Go to Upload
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom Chat Input Section */}
      <div className="border-t bg-background">
        {/* Quick Actions */}
        <div className="px-4 py-2 border-b">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-muted-foreground">Quick Actions - Ask across all documents</p>
            <Badge variant="secondary" className="text-xs">
              {stats.ready} documents ready
            </Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            {quickActions.filter(a => !a.disabled).map((action) => (
              <Button
                key={action.id}
                variant="outline"
                size="sm"
                className="h-7 px-3 text-xs"
                onClick={() => handleAskQuestion(action.userPrompt)}
              >
                {action.icon}
                <span className="ml-1">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <div className="px-4 py-3">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <MessageCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={askQuestion}
                onChange={(e) => setAskQuestion(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAskQuestion();
                  }
                }}
                placeholder={getPlaceholder()}
                className="w-full pl-10 pr-4 h-9"
              />
            </div>
            <Button
              onClick={() => handleAskQuestion()}
              disabled={!askQuestion.trim() || stats.ready === 0}
              size="default"
              className="px-4 h-9"
            >
              <Send className="h-4 w-4 mr-2" />
              Ask {selectedDocuments.size > 0 ? `(${selectedDocuments.size})` : 'All'}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {selectedDocuments.size > 0
              ? `Type your question to search and analyze across ${selectedDocuments.size} selected document${selectedDocuments.size !== 1 ? 's' : ''}`
              : `Type your question to search and analyze across all ${stats.ready} processed documents simultaneously`
            }
          </p>
        </div>
      </div>
    </IQPanelView>
  );
}