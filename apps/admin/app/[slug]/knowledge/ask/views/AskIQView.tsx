'use client';

import { Button, Badge, DataTable, Column, Input } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { UpdateTagsDialog } from '@/src/features/knowledge/ui/UpdateTagsDialog/UpdateTagsDialog';
import {
  MessageCircle,
  BookOpen,
  TrendingUp,
  Search,
  FileText,
  Send,
  Wrench,
  DollarSign,
  Brain,
  Tags
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { KnowledgeDocument } from '@/src/features/knowledge/model/types';
import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import React from 'react';

interface AskIQViewProps {
  slug: string;
}

export function AskIQView({ slug }: AskIQViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const context = searchParams.get('context') || 'general';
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
  const [pageSize, setPageSize] = useState(15);
  const [selectedDocument, setSelectedDocument] = useState<KnowledgeDocument | null>(null);
  const [askQuestion, setAskQuestion] = useState('');

  // UpdateTagsDialog state
  const [updateTagsOpen, setUpdateTagsOpen] = useState(false);
  const [selectedDocumentForTags, setSelectedDocumentForTags] = useState<KnowledgeDocument | null>(null);

  // Fetch documents
  const { data: documentsData, isLoading, error, refetch } = useFetchKnowledgeDocuments({
    page: currentPage,
    page_size: pageSize,
  });

  // Filter documents locally
  const filteredDocuments = React.useMemo(() => {
    let filtered = documentsData?.documents || [];

    // Apply context filter first
    if (context !== 'general') {
      filtered = filtered.filter(doc => {
        const docTitle = doc.title?.toLowerCase() || '';
        const docType = doc.type?.toLowerCase() || '';
        const tags = doc.tags || [];
        const source = doc.source?.toLowerCase() || '';

        if (context === 'capex') {
          // Show documents relevant to CapEx
          return docTitle.includes('capex') || docTitle.includes('proposal') ||
                 docTitle.includes('aop') || docTitle.includes('approval') ||
                 docTitle.includes('budget') || docTitle.includes('investment') ||
                 source.includes('capex') || source.includes('aop') ||
                 tags.some(tag => ['CapEx', 'AOP', 'Proposal', 'Approval', 'Budget'].includes(tag));
        }

        if (context === 'field') {
          // Show documents relevant to Field Operations
          return docTitle.includes('field') || docTitle.includes('sop') ||
                 docTitle.includes('manual') || docTitle.includes('equipment') ||
                 docTitle.includes('troubleshoot') || docTitle.includes('maintenance') ||
                 docTitle.includes('safety') || docTitle.includes('operation') ||
                 source.includes('field') ||
                 tags.some(tag => ['Field', 'SOP', 'Manual', 'Equipment', 'Safety', 'Maintenance'].includes(tag));
        }

        return true;
      });
    }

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
          case 'sow':
            return docTitle.includes('sow') || docTitle.includes('statement of work') ||
                   docType === 'sow' || tags.includes('SOW');
          case 'aop':
            return docTitle.includes('aop') || docTitle.includes('annual operating plan') ||
                   docType === 'aop' || tags.includes('AOP');
          case 'proposals':
            // Include both proposals and their attachments
            return docTitle.includes('proposal') || docType === 'proposal' || tags.includes('Proposal') ||
                   docTitle.includes('attachment') || docTitle.includes('annex') ||
                   docTitle.includes('appendix') || docType === 'attachment' ||
                   tags.includes('Attachment') || tags.includes('ProposalAttachment');
          case 'approvals':
            return docTitle.includes('approval') || docType === 'approval' || tags.includes('Approval');
          case 'troubleshooting':
            return docTitle.includes('troubleshoot') || docTitle.includes('guide') ||
                   docType === 'troubleshooting' || tags.includes('Troubleshooting');
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [documentsData?.documents, searchQuery, documentTypeFilter, context]);

  // Auto-refresh periodically
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 10000);
    return () => clearInterval(interval);
  }, [refetch]);

  // Calculate stats
  const stats = {
    total: filteredDocuments.length,
    totalUnfiltered: documentsData?.documents?.length || 0,
    ready: filteredDocuments.filter(d => d.status === 'published' || d.status === 'approved' || d.status === 'ready').length || 0,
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

  // Handle tags dialog
  const handleOpenTagsDialog = (document: KnowledgeDocument) => {
    setSelectedDocumentForTags(document);
    setUpdateTagsOpen(true);
  };

  const handleTagsUpdated = (updatedDocument: KnowledgeDocument) => {
    // Refetch documents to get updated data
    refetch();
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
      key: 'tags',
      label: 'Tags',
      render: (document) => (
        <div className="flex flex-wrap gap-1 max-w-[150px]">
          {document.tags && document.tags.length > 0 ? (
            document.tags.slice(0, 3).map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs px-1.5 py-0.5 bg-primary/10 text-primary"
              >
                {tag}
              </Badge>
            ))
          ) : (
            <span className="text-xs text-muted-foreground">No tags</span>
          )}
          {document.tags && document.tags.length > 3 && (
            <Badge
              variant="outline"
              className="text-xs px-1.5 py-0.5"
            >
              +{document.tags.length - 3}
            </Badge>
          )}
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
    <div className="flex items-center gap-1">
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
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          handleOpenTagsDialog(document);
        }}
        title="Manage document tags"
        className="text-xs text-muted-foreground hover:text-foreground"
      >
        <Tags className="h-4 w-4 mr-1" />
        Tags
      </Button>
    </div>
  );






  return (
    <div className="flex flex-col h-full bg-background">
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={true}
      />

      {/* Context Indicator */}
      {context !== 'general' && (
        <div className="px-4 py-2 border-b border-border bg-muted/20">
          <div className="flex items-center gap-2">
            {/* Context Icon */}
            <div className="p-1.5 bg-background rounded-md border border-border">
              {context === 'field' ? (
                <Wrench className="h-4 w-4 text-blue-600" />
              ) : context === 'capex' ? (
                <DollarSign className="h-4 w-4 text-green-600" />
              ) : (
                <Brain className="h-4 w-4 text-primary" />
              )}
            </div>
            <span className="text-xs text-muted-foreground">Context:</span>
            <Badge variant="secondary" className="text-xs">
              {context === 'field' ? 'Field Operations' : context === 'capex' ? 'CapEx' : context}
            </Badge>
            <span className="text-xs text-muted-foreground ml-2">
              {context === 'field' ? 'AI-powered field engineering assistance' :
               context === 'capex' ? 'CapEx processes and approvals guidance' : ''}
            </span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Main Content Area */}
        <div className="flex flex-col flex-1 bg-background">
          <div className="px-4 py-1 flex-1 overflow-auto">
            {/* Document Type Filter */}
            <div className="flex items-center justify-end gap-4 mb-4">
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

                {context === 'capex' ? (
                  <>
                    <Button
                      variant={documentTypeFilter === 'aop' ? 'default' : 'ghost'}
                      size="sm"
                      className="h-7 px-3 text-xs"
                      onClick={() => setDocumentTypeFilter('aop')}
                    >
                      AOP
                    </Button>
                    <Button
                      variant={documentTypeFilter === 'proposals' ? 'default' : 'ghost'}
                      size="sm"
                      className="h-7 px-3 text-xs"
                      onClick={() => setDocumentTypeFilter('proposals')}
                    >
                      Proposals
                    </Button>
                    <Button
                      variant={documentTypeFilter === 'approvals' ? 'default' : 'ghost'}
                      size="sm"
                      className="h-7 px-3 text-xs"
                      onClick={() => setDocumentTypeFilter('approvals')}
                    >
                      Approvals
                    </Button>
                  </>
                ) : context === 'field' ? (
                  <>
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
                      variant={documentTypeFilter === 'troubleshooting' ? 'default' : 'ghost'}
                      size="sm"
                      className="h-7 px-3 text-xs"
                      onClick={() => setDocumentTypeFilter('troubleshooting')}
                    >
                      Troubleshooting
                    </Button>
                  </>
                ) : (
                  <>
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
                      variant={documentTypeFilter === 'sow' ? 'default' : 'ghost'}
                      size="sm"
                      className="h-7 px-3 text-xs"
                      onClick={() => setDocumentTypeFilter('sow')}
                    >
                      SOW
                    </Button>
                  </>
                )}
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
            {filteredDocuments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 sm:py-10 px-4 text-center bg-muted/20 rounded-lg border border-border/50">
                <FileText className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground mb-2 sm:mb-3" />
                <p className="text-muted-foreground text-xs sm:text-sm mb-2 sm:mb-3">
                  {context === 'capex'
                    ? 'No CapEx-related documents found'
                    : context === 'field'
                    ? 'No field operations documents found'
                    : 'No documents found'
                  }
                </p>
                <p className="text-muted-foreground text-xs mb-3">
                  {context === 'capex'
                    ? 'Upload AOP files, proposals, or approval documents to get started'
                    : context === 'field'
                    ? 'Upload SOPs, manuals, or troubleshooting guides to get started'
                    : 'Upload documents to start building your knowledge base'
                  }
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push(`/${slug}/knowledge/upload`)}
                  className="text-xs h-7 px-3"
                >
                  Go to Upload (Ingest)
                </Button>
              </div>
            ) : (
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
                emptyMessage="No documents found. Visit Upload (Ingest) to upload documents."
                getItemId={(document) => document.id}
                actions={{
                  render: renderActions
                }}
              />
            )}
          </div>
          
          {/* Bottom Chat Input Section */}
          <div className="border-t bg-background">
            {/* Input Area */}
            <div className="px-6 py-4">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  {context === 'field' ? (
                    <Wrench className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  ) : context === 'capex' ? (
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  ) : (
                    <MessageCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  )}
                  <Input
                    value={askQuestion}
                    onChange={(e) => setAskQuestion(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleAskAllDocuments();
                      }
                    }}
                    placeholder={
                      context === 'field' ? "Ask about field operations, troubleshooting, or equipment..." :
                      context === 'capex' ? "Ask about CapEx processes, approvals, or policies..." :
                      "Ask a question across all your documents..."
                    }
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
      </div>

      {/* UpdateTagsDialog */}
      <UpdateTagsDialog
        document={selectedDocumentForTags}
        open={updateTagsOpen}
        onOpenChange={setUpdateTagsOpen}
        onTagsUpdated={handleTagsUpdated}
      />
    </div>
  );
}