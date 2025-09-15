'use client';

import { HeaderV2, IQPanelView, useIqPanel, Button, DataTable, Column, Badge, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@synteraiq/design-system';
import {
  MessageCircle,
  Upload,
  Trash2,
  BookOpen,
  Search,
  BrainCircuit,
  MoreVertical,
  Archive,
  Download
} from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useRouter } from 'next/navigation';
import { KnowledgeDocumentUpload } from '@/src/features/knowledge/ui/KnowledgeDocumentUpload/KnowledgeDocumentUpload';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { formatDistanceToNow } from 'date-fns';
import { useState, useEffect } from 'react';
import { useMutateKnowledgeDocumentIngest } from '@/src/features/knowledge/api/useMutateKnowledgeDocumentIngest';
import { toast } from 'sonner';
import React from 'react';

interface TrainIQViewProps {
  slug: string;
}

interface KnowledgeDocument {
  id: string;
  title: string;
  status: string;
  created_at: string;
  updated_at: string;
  page_count?: number;
  file_size?: number;
  file_type?: string;
  ingested_at?: string;
}

export function TrainIQView({ slug }: TrainIQViewProps) {
  const router = useRouter();
  const { smartGoBack, navigateToBreadcrumb } = useSmartNavigation();
  const { handleActionExecution, updateActiveView } = useIqPanel();

  // Custom breadcrumbs with account name formatting
  const breadcrumbs = React.useMemo(() => {
    // Format account name from slug (e.g., 'demo' -> 'Demo', 'syntera-corp' -> 'Syntera Corp')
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
        label: 'Train',
        path: `/${slug}/knowledge/train`,
        isClickable: false
      }
    ];
  }, [slug]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Fetch documents with pagination
  const { data: documentsData, refetch } = useFetchKnowledgeDocuments({
    page: currentPage,
    page_size: pageSize,
  });

  // Ingest state per document
  const ingestMutation = useMutateKnowledgeDocumentIngest();
  const [ingestingMap, setIngestingMap] = useState<Record<string, boolean>>({});

  // Selection state
  const [selectedDocument, setSelectedDocument] = useState<KnowledgeDocument | null>(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Upload area visibility
  const [showUploadArea, setShowUploadArea] = useState(false);

  // Share ready documents with parent through window global
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__knowledgeReadyDocuments = documentsData?.documents?.filter(d => d.status === 'published' || d.status === 'approved') || [];
    }
  }, [documentsData]);

  const handleIngestDocument = async (docId: string) => {
    setIngestingMap(prev => ({ ...prev, [docId]: true }));
    try {
      await ingestMutation.mutateAsync({ docId });
      toast.success('Ingestion started');
      refetch();
    } catch (e) {
      console.error('Failed to start ingestion for', docId, e);
      toast.error('Failed to ingest document');
    } finally {
      setIngestingMap(prev => ({ ...prev, [docId]: false }));
    }
  };

  // Auto-refresh while documents are processing
  useEffect(() => {
    const processingStatuses = new Set(['parsed', 'chunked']);
    const hasProcessing = (
      (documentsData?.documents || []).some(doc => processingStatuses.has(doc.status as string)) ||
      Object.values(ingestingMap).some(Boolean)
    );
    if (!hasProcessing) return;

    const id = setInterval(async () => {
      const prev = documentsData?.documents || [];
      const result = await refetch();
      const next = result.data?.documents || [];
      const nowReady = next.filter(doc => doc.status === 'published' && prev.find(p => p.id === doc.id && processingStatuses.has(p.status as string)));
      if (nowReady.length > 0) {
        nowReady.forEach(doc => {
          toast.success(`${doc.title} is ready`);
        });
      }
    }, 2000);

    return () => clearInterval(id);
  }, [documentsData, ingestingMap, refetch]);

  const handleFinishFileProcessing = (docId: string) => {
    console.log('Document processing completed:', docId);
    refetch();
  };

  const handleAskAboutDocument = (document: KnowledgeDocument) => {
    // Select the document
    setSelectedDocument(document);

    // Create context for asking about the document
    const documentContext = `Tell me about the document "${document.title}". Status: ${document.status}, Pages: ${document.page_count || 'N/A'}, Type: ${document.file_type || 'N/A'}. What information does this document contain?`;

    // Use handleActionExecution to trigger chat
    handleActionExecution({
      id: `ask-document-${document.id}`,
      label: 'Ask about document',
      userPrompt: documentContext
    });
  };

  // Filter documents locally
  const filteredDocuments = React.useMemo(() => {
    let filtered = documentsData?.documents || [];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(d =>
        d.title?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(d => d.status === statusFilter);
    }

    return filtered;
  }, [documentsData?.documents, searchQuery, statusFilter]);

  // Calculate stats
  const stats = {
    total: documentsData?.documents?.length || 0,
    ready: documentsData?.documents?.filter(d => d.status === 'published' || d.status === 'approved').length || 0,
    processing: documentsData?.documents?.filter(d =>
      ['parsed', 'chunked'].includes(d.status)
    ).length || 0,
    errors: documentsData?.documents?.filter(d => d.status === 'failed').length || 0
  };

  // Dynamic placeholder based on ready documents
  const getPlaceholder = () => {
    const readyDocs = stats.ready;
    if (readyDocs === 0) {
      return "Upload documents to start asking questions...";
    }
    return `Ask anything about your ${readyDocs} document${readyDocs !== 1 ? 's' : ''}...`;
  };

  // Get status badge variant
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge variant="success">Published</Badge>;
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'parsed':
        return <Badge variant="warning" className="animate-pulse">Parsed</Badge>;
      case 'chunked':
        return <Badge variant="warning" className="animate-pulse">Chunked</Badge>;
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
          {document.ingested_at && (document.status === 'published' || document.status === 'approved') && (
            <p className="text-xs text-muted-foreground">
              Ingested {formatDistanceToNow(new Date(document.ingested_at), { addSuffix: true })}
            </p>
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
    <>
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
        disabled={ingestingMap[document.id] || document.status === 'parsed' || document.status === 'chunked'}
        onClick={(e) => {
          e.stopPropagation();
          handleIngestDocument(document.id);
        }}
        className="text-xs"
        title={(document.status === 'published' || document.status === 'approved') ? 'Re-ingest this document' : 'Ingest this document'}
      >
        <BrainCircuit className="h-4 w-4 mr-1" />
        {(document.status === 'published' || document.status === 'approved') ? 'Re-ingest' : 'Ingest'}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation();
              // TODO: Implement download
              console.log('Download document:', document.id);
            }}
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation();
              // TODO: Implement archive
              console.log('Archive document:', document.id);
            }}
          >
            <Archive className="h-4 w-4 mr-2" />
            Archive
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation();
              // TODO: Implement delete
              console.log('Delete document:', document.id);
            }}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  // Get quick actions for Knowledge IQ
  const quickActions = [
    {
      id: 'ask-all',
      label: 'Ask All Documents',
      icon: <MessageCircle className="h-4 w-4" />,
      action: () => {
        handleActionExecution({
          id: 'ask-all-quick',
          label: 'Ask about all documents',
          userPrompt: `I have ${stats.ready} documents ready. What would you like to know about them?`
        });
      },
      disabled: stats.ready === 0
    },
    {
      id: 'upload-document',
      label: 'Upload Document',
      icon: <Upload className="h-4 w-4" />,
      action: () => {
        // Toggle upload area
        setShowUploadArea(!showUploadArea);
      }
    },
    {
      id: 'search-documents',
      label: 'Search Documents',
      icon: <Search className="h-4 w-4" />,
      userPrompt: 'Help me search through my documents for specific information'
    },
    {
      id: 'best-practices',
      label: 'Document Best Practices',
      icon: <BookOpen className="h-4 w-4" />,
      userPrompt: 'What are the best practices for organizing and managing knowledge documents?'
    }
  ];

  // Define sidebar tabs (hidden for now)
  /* const sidebarTabs = [
    {
      id: 'filters',
      label: 'Filters',
      component: (
        <div className="p-4 space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Search</label>
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 text-sm border rounded-md bg-background"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border rounded-md bg-background"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="parsed">Parsed</option>
              <option value="chunked">Chunked</option>
              <option value="approved">Approved</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          <div className="pt-4 border-t">
            <h3 className="text-sm font-medium mb-3">Statistics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Documents</span>
                <span className="font-medium">{stats.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ready</span>
                <span className="font-medium text-green-600">{stats.ready}</span>
              </div>
              {stats.processing > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Processing</span>
                  <span className="font-medium text-yellow-600">{stats.processing}</span>
                </div>
              )}
              {stats.errors > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Errors</span>
                  <span className="font-medium text-red-600">{stats.errors}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'details',
      label: 'Details',
      component: selectedDocument ? (
        <div className="p-4 space-y-4">
          <div>
            <h3 className="text-sm font-medium mb-3">Document Details</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground">Title</label>
                <p className="text-sm font-medium">{selectedDocument.title}</p>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Status</label>
                <div className="mt-1">{getStatusBadge(selectedDocument.status)}</div>
              </div>
              {selectedDocument.file_type && (
                <div>
                  <label className="text-xs text-muted-foreground">Type</label>
                  <p className="text-sm">{selectedDocument.file_type.toUpperCase()}</p>
                </div>
              )}
              {selectedDocument.page_count && (
                <div>
                  <label className="text-xs text-muted-foreground">Pages</label>
                  <p className="text-sm">{selectedDocument.page_count}</p>
                </div>
              )}
              {selectedDocument.file_size && (
                <div>
                  <label className="text-xs text-muted-foreground">Size</label>
                  <p className="text-sm">{(selectedDocument.file_size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              )}
              <div>
                <label className="text-xs text-muted-foreground">Last Updated</label>
                <p className="text-sm">
                  {formatDistanceToNow(new Date(selectedDocument.updated_at), { addSuffix: true })}
                </p>
              </div>
              {selectedDocument.ingested_at && (
                <div>
                  <label className="text-xs text-muted-foreground">Ingested</label>
                  <p className="text-sm">
                    {formatDistanceToNow(new Date(selectedDocument.ingested_at), { addSuffix: true })}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t space-y-2">
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => handleAskAboutDocument(selectedDocument)}
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Ask About Document
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => handleIngestDocument(selectedDocument.id)}
              disabled={ingestingMap[selectedDocument.id] || selectedDocument.status === 'parsed' || selectedDocument.status === 'chunked'}
            >
              <BrainCircuit className="h-4 w-4 mr-2" />
              {(selectedDocument.status === 'published' || selectedDocument.status === 'approved') ? 'Re-ingest Document' : 'Ingest Document'}
            </Button>
          </div>
        </div>
      ) : (
        <div className="p-4 text-center text-sm text-muted-foreground">
          Select a document to view details
        </div>
      )
    }
  ]; */

  return (
    <IQPanelView
      quickActions={quickActions}
      // sidebarTabs={sidebarTabs} // Hidden for now
      inputPlaceholder={getPlaceholder()}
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
                onClick={() => {
                  // Trigger a prompt to ask about all documents
                  handleActionExecution({
                    id: 'ask-all-documents',
                    label: 'Ask about all documents',
                    userPrompt: `I have ${stats.ready} documents ready. Help me understand and analyze the content across all these documents. What insights can you provide?`
                  });
                }}
                className="text-xs"
                title={`Ask questions across all ${stats.ready} documents`}
              >
                <MessageCircle className="h-4 w-4 mr-1" />
                Ask All ({stats.ready})
              </Button>
            )}
            <Button
              size="sm"
              variant={showUploadArea ? "default" : "outline"}
              onClick={() => setShowUploadArea(!showUploadArea)}
              className="text-xs"
            >
              <Upload className="h-4 w-4 mr-1" />
              {showUploadArea ? 'Close' : 'Upload'}
            </Button>
          </>
        }
      />

      <div className="px-4 py-1">

        {/* Upload Section - Compact */}
        {showUploadArea && (
          <div className="mb-2 border border-border/50 rounded py-1 px-2 animate-fade-in">
            <KnowledgeDocumentUpload
              onFinishFileProcessing={(docId) => {
                handleFinishFileProcessing(docId);
                setShowUploadArea(false);
              }}
              maxFileSize={50 * 1024 * 1024}
              acceptedFileTypes={['.pdf', '.doc', '.docx', '.txt', '.md']}
            />
          </div>
        )}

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
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-sm border border-border/50 rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary/50"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="parsed">Parsed</option>
            <option value="chunked">Chunked</option>
            <option value="approved">Approved</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
            <option value="failed">Failed</option>
          </select>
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
          emptyMessage="No documents found. Upload your first document to get started."
          getItemId={(document) => document.id}
          actions={{
            render: renderActions
          }}
        />
      </div>
    </IQPanelView>
  );
}