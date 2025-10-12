'use client';

import { useFetchDocumentTags } from '@/src/features/knowledge/api/useFetchDocumentTags';
import { useMutateKnowledgeDocumentDelete } from '@/src/features/knowledge/api/useMutateKnowledgeDocumentDelete';
import { useMutateKnowledgeDocumentIngest } from '@/src/features/knowledge/api/useMutateKnowledgeDocumentIngest';
import { KnowledgeDocument } from '@/src/features/knowledge/model/types';
import { DocumentDetails } from '@/src/features/knowledge/ui/DocumentDetails/DocumentDetails';
import { DocumentFilters } from '@/src/features/knowledge/ui/DocumentFilters/DocumentFilters';
import { KnowledgeDocumentUpload } from '@/src/features/knowledge/ui/KnowledgeDocumentUpload/KnowledgeDocumentUpload';
import { useFetchDepartments } from '@/src/features/auth/api/useFetchDepartments';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useKnowledgeDocumentIQ } from '@/src/providers/KnowledgeDocumentIQContext';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { calculateDocumentStats } from '@/src/utils/document-stats-utils';
import { getStatusBadge } from '@/src/utils/document-status-utils';
import { formatFileSize, formatFileType, formatPageCount } from '@/src/utils/file-display-utils';
import { formatSlugToTitle } from '@/src/utils/slug-formatter-utils';
import { Badge, Button, Column, DataTable, Input, IQPanelView, useIqPanel, When } from '@synteraiq/design-system';
import { formatDistanceToNow } from 'date-fns';
import {
  BrainCircuit,
  LoaderIcon,
  MessageCircle,
  Send,
  Sparkles,
  Upload,
  X
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface UploadIQViewProps {
  slug: string;
}

// Main component that uses the context
function UploadIQViewComponent({ slug }: UploadIQViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const context = searchParams.get('context') || 'general';
  const { smartGoBack, navigateToBreadcrumb } = useSmartNavigation();
  const { SidebarButton, updateActiveView } = useIqPanel();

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
    statusFilter,
    setStatusFilter,
    selectedTagsFilter,
    setSelectedTagsFilter,
    tagFilterInput,
    setTagFilterInput,
    departmentFilter,
    setDepartmentFilter,
    handleDocumentClick,
    handlePageChange,
    handlePageSizeChange,
    openUpdateTagsDialog,
    onManageDocument,
    refetch
  } = useKnowledgeDocumentIQ();

  // Custom breadcrumbs with account name formatting
  const breadcrumbs = React.useMemo(() => {
    const accountName = formatSlugToTitle(slug);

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

  // Ingest state per document
  const ingestMutation = useMutateKnowledgeDocumentIngest();
  const [ingestingMap, setIngestingMap] = useState<Record<string, boolean>>({});

  // Delete mutation
  const deleteMutation = useMutateKnowledgeDocumentDelete();
  const [deletingMap, setDeletingMap] = useState<Record<string, boolean>>({});

  // Upload area visibility
  const [showUploadArea, setShowUploadArea] = useState(false);

  // Department selection state
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | undefined>(undefined);

  // Ask question state
  const [askQuestion, setAskQuestion] = useState('');


  // Fetch available tags for filtering
  const { data: tagsData, isLoading: isLoadingTags } = useFetchDocumentTags();

  // Fetch departments for selector
  const { data: departmentsResponse, isLoading: isLoadingDepartments } = useFetchDepartments();
  const departments = departmentsResponse?.data?.items || [];

  // Share ready documents with parent through window global
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__knowledgeReadyDocuments = documents?.filter(d => d.status === 'published' || d.status === 'approved') || [];
    }
  }, [documents]);

  const handleIngestDocument = async (docId: string) => {
    setIngestingMap(prev => ({ ...prev, [docId]: true }));
    try {
      await ingestMutation.mutateAsync({ docId });
      toast.success('Document Ingested Successfully');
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
    const processingStatuses = new Set(['parsed']);
    const hasProcessing = (
      (documents || []).some(doc => processingStatuses.has(doc.status as string)) ||
      Object.values(ingestingMap).some(Boolean)
    );
    if (!hasProcessing) return;

    const id = setInterval(async () => {
      const prev = documents || [];
      await refetch();
    }, 2000);

    return () => clearInterval(id);
  }, [documents, ingestingMap, refetch]);

  const handleFinishFileProcessing = (docId: string) => {
    console.log('Document processing completed:', docId);
    refetch();
  };

  // Note: All filtering is now done server-side via the API

  // Calculate stats
  const stats = calculateDocumentStats(documents);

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
              <span className="uppercase">{formatFileType(document.file_type)}</span>
            )}
            {document.page_count && (
              <>
                <span className="text-muted-foreground/50">•</span>
                <span>{formatPageCount(document.page_count)}</span>
              </>
            )}
            {document.file_size && (
              <>
                <span className="text-muted-foreground/50">•</span>
                <span>{formatFileSize(document.file_size)}</span>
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
      key: 'department',
      label: 'Department',
      render: (document) => (
        <div className={`text-xs text-muted-foreground`}>
          {document.department_id ? document.department_name : 'No department'}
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
        <span className={`text-xs text-muted-foreground ${deletingMap[document.id] ? 'opacity-50' : ''}`}>
          {formatDistanceToNow(new Date(document.updated_at), { addSuffix: true })}
        </span>
      )
    }
  ];

  // Render actions for each document
  const renderActions = (document: KnowledgeDocument) => (
    <>
      <When condition={document.status === 'published'}>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/${slug}/knowledge/ask/${document.id}`);
          }}
          title="Ask about this document"
          className="text-xs text-primary hover:text-primary/80"
          disabled={deletingMap[document.id] || ingestingMap[document.id]}
        >
          <MessageCircle className="h-4 w-4 mr-1" />
          Ask
        </Button>
      </When>

      <Button
        variant="ghost"
        size="sm"
        disabled={ingestingMap[document.id] || document.status === 'parsed' || deletingMap[document.id]}
        onClick={(e) => {
          e.stopPropagation();
          handleIngestDocument(document.id);
        }}
        className="text-xs"
        title={(document.status === 'published' || document.status === 'approved') ? 'Re-ingest this document' : 'Ingest this document'}
      >
        {ingestingMap[document.id] || deletingMap[document.id] ? (
          <LoaderIcon className='animate-spin-slow' />
        ) : (
          <BrainCircuit className="h-4 w-4 mr-1" />
        )}
        {(document.status === 'published' || document.status === 'approved') ? 'Re-ingest' : 'Ingest'}
      </Button>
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

  // Define sidebar tabs
  const sidebarTabs = [
    {
      id: 'details',
      label: 'Details',
      component: <DocumentDetails />
    }
  ];

  // Bottom component for custom input area
  const bottomComponent = (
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
  );

  return (
    <IQPanelView
      showChat={false}
      sidebarTabs={sidebarTabs}
      shouldShowSidebarHeader={false}
      isSidebarOpenByDefault={false}
      className='h-full flex flex-col'

    >
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        rightElements={<SidebarButton />}
        showWorkspaceContext={false}
      />

      {/* Main Content Area */}
      <div className="px-4 py-1 flex-1 ">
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
              departmentId={selectedDepartmentId}
              departments={departments}
              onDepartmentChange={setSelectedDepartmentId}
              showDepartmentSelector={departments.length > 0}
            />
          </div>
        )}
        <div className="flex items-center  py-2">
          {!showUploadArea && (
            <Button
              size="lg"
              variant="outline"
              onClick={() => setShowUploadArea(!showUploadArea)}
              className="text-xs px-3"
            >
              <Upload className="h-4 w-4 mr-1 my-2" />
              Upload Documents
            </Button>
          )
          }
        </div>

        {/* Search and Filter Bar */}
        <DocumentFilters
          className="mb-3"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedTags={selectedTagsFilter}
          onTagsChange={{
            onSelect: (tag) => {
              if (!selectedTagsFilter.includes(tag)) {
                setSelectedTagsFilter([...selectedTagsFilter, tag]);
              }
            },
            onRemove: (tag) => {
              setSelectedTagsFilter(selectedTagsFilter.filter(t => t !== tag));
            },
            onRemoveAll: () => {
              setSelectedTagsFilter([]);
            }
          }}
          tagFilterInput={tagFilterInput}
          onTagFilterInputChange={setTagFilterInput}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          departmentFilter={departmentFilter}
          onDepartmentFilterChange={setDepartmentFilter}
          availableTags={tagsData?.tags || []}
          isLoadingTags={isLoadingTags}
          availableDepartments={departments}
          isLoadingDepartments={isLoadingDepartments}
        />

        {/* Documents Table */}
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
          emptyMessage="No documents found. Upload your first document to get started."
          getItemId={(document) => document.id}
          isLoading={isLoading}
          actions={{
            render: renderActions
          }}
        />
      </div>
      <div className="mt-auto">
        {bottomComponent}
      </div>
    </IQPanelView >
  );
}

// Main component wrapped with providers
export function UploadIQView({ slug }: UploadIQViewProps) {
  return (
    <>
      <UploadIQViewComponent slug={slug} />

    </>
  );
}