'use client';

import { Button, DataTable, Column, Badge, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Input } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import {
  MessageCircle,
  Upload,
  Trash2,
  BookOpen,
  Search,
  BrainCircuit,
  MoreVertical,
  Archive,
  Download,
  Send,
  Sparkles
} from 'lucide-react';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useRouter, useSearchParams } from 'next/navigation';
import { KnowledgeDocumentUpload } from '@/src/features/knowledge/ui/KnowledgeDocumentUpload/KnowledgeDocumentUpload';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { formatDistanceToNow } from 'date-fns';
import { useState, useEffect } from 'react';
import { useMutateKnowledgeDocumentIngest } from '@/src/features/knowledge/api/useMutateKnowledgeDocumentIngest';
import { useMutateKnowledgeDocumentDelete } from '@/src/features/knowledge/api/useMutateKnowledgeDocumentDelete';
import { toast } from 'sonner';
import React from 'react';

interface UploadIQViewProps {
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

export function UploadIQView({ slug }: UploadIQViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const context = searchParams.get('context') || 'general';
  const { smartGoBack, navigateToBreadcrumb } = useSmartNavigation();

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
        label: 'Upload (Ingest)',
        path: `/${slug}/knowledge/upload`,
        isClickable: false
      }
    ];
  }, [slug]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Fetch documents with pagination
  const { data: documentsData, refetch } = useFetchKnowledgeDocuments({
    page: currentPage,
    page_size: pageSize,
  });

  // Ingest state per document
  const ingestMutation = useMutateKnowledgeDocumentIngest();
  const [ingestingMap, setIngestingMap] = useState<Record<string, boolean>>({});

  // Delete mutation
  const deleteMutation = useMutateKnowledgeDocumentDelete();
  const [deletingMap, setDeletingMap] = useState<Record<string, boolean>>({});

  // Selection state
  const [selectedDocument, setSelectedDocument] = useState<KnowledgeDocument | null>(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Upload area visibility
  const [showUploadArea, setShowUploadArea] = useState(false);

  // Ask question state
  const [askQuestion, setAskQuestion] = useState('');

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

  // Handle ask all documents navigation
  const handleAskAllDocuments = (question?: string) => {
    const queryToSend = question || askQuestion;
    if (queryToSend.trim()) {
      const contextParam = context !== 'general' ? `&context=${encodeURIComponent(context)}` : '';
      router.push(`/${slug}/knowledge/ask-all?q=${encodeURIComponent(queryToSend)}${contextParam}`);
    }
    setAskQuestion('');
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


  // Filter documents locally
  const filteredDocuments = React.useMemo(() => {
    let filtered = documentsData?.documents || [];

    // Apply context filter first
    if (context !== 'general') {
      filtered = filtered.filter(doc => {
        const docTitle = doc.title?.toLowerCase() || '';
        const docType = doc.file_type?.toLowerCase() || '';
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

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(d => d.status === statusFilter);
    }

    return filtered;
  }, [documentsData?.documents, searchQuery, statusFilter, context]);

  // Calculate stats
  const stats = {
    total: documentsData?.total_count || 0,
    ready: documentsData?.documents?.filter(d => d.status === 'published' || d.status === 'approved').length || 0,
    processing: documentsData?.documents?.filter(d =>
      ['parsed', 'chunked'].includes(d.status)
    ).length || 0,
    errors: documentsData?.documents?.filter(d => d.status === 'failed').length || 0
  };

  // Dynamic placeholder based on ready documents and context
  const getPlaceholder = () => {
    const readyDocs = stats.ready;
    if (readyDocs === 0) {
      if (context === 'capex') {
        return "Upload CapEx documents (proposals, AOPs, budgets) to start asking questions...";
      } else if (context === 'field') {
        return "Upload field operation documents (SOPs, manuals, safety guides) to start asking questions...";
      }
      return "Upload documents to start asking questions...";
    }

    if (context === 'capex') {
      return `Ask anything about your ${readyDocs} CapEx document${readyDocs !== 1 ? 's' : ''}...`;
    } else if (context === 'field') {
      return `Ask anything about your ${readyDocs} field operation document${readyDocs !== 1 ? 's' : ''}...`;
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
        <div className={`space-y-1 ${deletingMap[document.id] ? 'opacity-50' : ''}`}>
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
        <div className={`space-y-1 ${deletingMap[document.id] ? 'opacity-50' : ''}`}>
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
        <span className={`text-xs text-muted-foreground ${deletingMap[document.id] ? 'opacity-50' : ''}`}>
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
        disabled={deletingMap[document.id]}
      >
        <MessageCircle className="h-4 w-4 mr-1" />
        Ask
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={ingestingMap[document.id] || document.status === 'parsed' || document.status === 'chunked' || deletingMap[document.id]}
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
            onClick={async (e) => {
              e.stopPropagation();

              // Confirm deletion
              const confirmDelete = window.confirm(
                `Are you sure you want to delete "${document.title}"? This action cannot be undone.`
              );

              if (confirmDelete) {
                setDeletingMap(prev => ({ ...prev, [document.id]: true }));
                try {
                  await deleteMutation.mutateAsync(document.id);
                  // Success toast is handled in the mutation hook
                } catch (error) {
                  console.error('Failed to delete document:', error);
                  // Error toast is handled in the mutation hook
                } finally {
                  setDeletingMap(prev => ({ ...prev, [document.id]: false }));
                }
              }
            }}
            disabled={deletingMap[document.id]}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {deletingMap[document.id] ? 'Deleting...' : 'Delete'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  // Context-aware quick actions for multi-document analysis
  const quickActions = React.useMemo(() => {
    const baseActions = [
      {
        id: 'compare',
        label: 'Compare All',
        prompt: 'Compare and highlight the differences between all documents'
      },
      {
        id: 'summarize',
        label: 'Summarize',
        prompt: 'Provide a comprehensive summary of all documents'
      }
    ];

    if (context === 'capex') {
      return [
        ...baseActions,
        {
          id: 'budget-analysis',
          label: 'Budget Analysis',
          prompt: 'Analyze the budget requirements and financial aspects across all CapEx documents'
        },
        {
          id: 'approval-status',
          label: 'Approval Status',
          prompt: 'What is the current approval status and next steps for these proposals?'
        },
        {
          id: 'roi-analysis',
          label: 'ROI Analysis',
          prompt: 'Compare the ROI and financial benefits across all CapEx proposals'
        }
      ];
    } else if (context === 'field') {
      return [
        ...baseActions,
        {
          id: 'safety-compliance',
          label: 'Safety Check',
          prompt: 'Review safety requirements and compliance across all field operation documents'
        },
        {
          id: 'procedures',
          label: 'Procedures',
          prompt: 'List all the key procedures and operational steps from these documents'
        },
        {
          id: 'troubleshooting',
          label: 'Troubleshooting',
          prompt: 'What troubleshooting guides and solutions are available in these documents?'
        }
      ];
    }

    return [
      ...baseActions,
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
  }, [context]);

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
    <div className="flex flex-col h-full bg-background">
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        rightElements={null}
        showWorkspaceContext={true}
      />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="px-4 py-1 flex-1 overflow-auto">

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
            <Button
              size="sm"
              variant={showUploadArea ? "default" : "outline"}
              onClick={() => setShowUploadArea(!showUploadArea)}
              className="text-xs px-3"
            >
              <Upload className="h-4 w-4 mr-1" />
              {showUploadArea ? 'Close' : 'Upload'}
            </Button>
          </div>

          {/* Documents Table */}
          <DataTable
            data={filteredDocuments}
            columns={columns}
            selectedItem={selectedDocument}
            onSelectItem={setSelectedDocument}
            currentPage={currentPage}
            totalPages={Math.ceil((documentsData?.total_count || 0) / pageSize)}
            pageSize={pageSize}
            totalCount={documentsData?.total_count}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            emptyMessage="No documents found. Upload your first document to get started."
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
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAskAllDocuments();
                    }
                  }}
                  placeholder={getPlaceholder()}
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
              {context === 'capex'
                ? 'Type your question to search and analyze across all CapEx documents simultaneously'
                : context === 'field'
                ? 'Type your question to search and analyze across all field operation documents simultaneously'
                : 'Type your question to search and analyze across all processed documents simultaneously'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
