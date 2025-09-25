'use client';

import { useFetchDocumentTags } from '@/src/features/knowledge/api/useFetchDocumentTags';
import { KnowledgeDocument } from '@/src/features/knowledge/model/types';
import { DocumentDetails } from '@/src/features/knowledge/ui/DocumentDetails/DocumentDetails';
import { UpdateTagsDialog } from '@/src/features/knowledge/ui/UpdateTagsDialog/UpdateTagsDialog';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useKnowledgeDocumentIQ } from '@/src/providers/KnowledgeDocumentIQContext';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { Autocomplete, Badge, Button, Column, DataTable, Input, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { formatDistanceToNow } from 'date-fns';
import {
  FileText,
  MessageCircle,
  Search,
  Send,
  Tags
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

interface AskIQViewProps {
  slug: string;
}

// Main component that uses the context (now called directly from IQPanel)
export function AskIQViewComponent({ slug }: AskIQViewProps) {
  const router = useRouter();
  const { smartGoBack, navigateToBreadcrumb } = useSmartNavigation();
  const { SidebarButton } = useIqPanel();

  // Use knowledge document context
  const {
    documents,
    selectedDocument,
    currentPage,
    totalPages,
    pageSize,
    totalCount,
    isLoading,
    searchQuery,
    setSearchQuery,
    selectedTagsFilter,
    setSelectedTagsFilter,
    tagFilterInput,
    setTagFilterInput,
    handleDocumentClick,
    handlePageChange,
    handlePageSizeChange,
    refetch
  } = useKnowledgeDocumentIQ();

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

  // Local state for chat functionality
  const [askQuestion, setAskQuestion] = useState('');

  // UpdateTagsDialog state
  const [updateTagsOpen, setUpdateTagsOpen] = useState(false);
  const [selectedDocumentForTags, setSelectedDocumentForTags] = useState<KnowledgeDocument | null>(null);

  // Fetch available tags for filtering
  const { data: tagsData, isLoading: isLoadingTags } = useFetchDocumentTags();

  // Auto-refresh periodically
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 10000);
    return () => clearInterval(interval);
  }, [refetch]);

  // Calculate stats
  const stats = {
    total: documents.length,
    ready: documents.filter(d => d.status === 'published' || d.status === 'approved' || d.status === 'ready').length || 0,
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


  // Handle tags dialog
  const handleOpenTagsDialog = (document: KnowledgeDocument) => {
    setSelectedDocumentForTags(document);
    setUpdateTagsOpen(true);
  };

  const handleTagsUpdated = (updatedDocument: KnowledgeDocument) => {
    // Refetch documents to get updated data
    refetch();
  };

  // Handle tag filtering
  const handleSelectTagFilter = (tag: string) => {
    if (!selectedTagsFilter.includes(tag)) {
      setSelectedTagsFilter([...selectedTagsFilter, tag]);
    }
  };

  const handleRemoveTagFilter = (tag: string) => {
    setSelectedTagsFilter(selectedTagsFilter.filter(t => t !== tag));
  };

  const handleRemoveAllTagsFilter = () => {
    setSelectedTagsFilter([]);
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






  // Define sidebar tabs
  const sidebarTabs = [
    {
      id: 'details',
      label: 'Details',
      component: <DocumentDetails />
    }
  ];

  return (
    <IQPanelView
      showChat={false}
      sidebarTabs={sidebarTabs}
      isSidebarOpenByDefault={false}
      className="flex flex-col h-full"
    >
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={true}
        rightElements={<SidebarButton />}
      />

      <div className="flex-1 overflow-auto px-4 py-2 space-y-3">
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
          <div className="w-80">
            <Autocomplete
              selectedValues={selectedTagsFilter}
              userInput={tagFilterInput}
              autocompleteSuggestions={tagsData?.tags || []}
              maxShown={1}
              onSelect={handleSelectTagFilter}
              onRemove={handleRemoveTagFilter}
              onRemoveAll={handleRemoveAllTagsFilter}
              onInputChange={setTagFilterInput}
              placeholder="Filter by tags..."
              disabled={isLoadingTags}
              className="h-10"
            />
          </div>
        </div>

        {/* Documents Table */}
        {documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 sm:py-10 px-4 text-center bg-muted/20 rounded-lg border border-border/50">
            <FileText className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground mb-2 sm:mb-3" />
            <p className="text-muted-foreground text-xs sm:text-sm mb-2 sm:mb-3">
              No documents found
            </p>
            <p className="text-muted-foreground text-xs mb-3">
              Upload documents to start building your knowledge base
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
            data={documents}
            columns={columns}
            selectedItem={selectedDocument}
            onSelectItem={handleDocumentClick}
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalCount={totalCount}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            emptyMessage="No documents found. Visit Upload (Ingest) to upload documents."
            getItemId={(document) => document.id}
            actions={{
              render: renderActions
            }}
          />
        )}
      </div>

      {/* Bottom Chat Input Section */}
      <div className="border-t bg-background mt-auto">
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

      {/* UpdateTagsDialog */}
      <UpdateTagsDialog
        document={selectedDocumentForTags}
        open={updateTagsOpen}
        onOpenChange={setUpdateTagsOpen}
        onTagsUpdated={handleTagsUpdated}
      />
    </IQPanelView>
  );
}

// Main component wrapped with providers
export function AskIQView({ slug }: AskIQViewProps) {
  return (
    <>
      <AskIQViewComponent slug={slug} />
    </>
  );
}