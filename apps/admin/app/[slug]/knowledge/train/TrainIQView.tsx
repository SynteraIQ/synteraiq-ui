'use client';

import { HeaderV2, IQPanelView, Card, useIqPanel, Button, Skeleton, Checkbox } from '@synteraiq/design-system';
import { 
  Brain, 
  FileText, 
  Clock, 
  MessageSquare, 
  AlertCircle, 
  Trash2, 
  Loader2, 
  Upload, 
  File, 
  FileImage, 
  FileSpreadsheet, 
  Presentation 
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { KnowledgeDocumentUpload } from '@/src/features/knowledge/ui/KnowledgeDocumentUpload/KnowledgeDocumentUpload';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { formatDistanceToNow } from 'date-fns';
import { useState, useCallback, useEffect } from 'react';
import { useMutateKnowledgeDocumentIngest } from '@/src/features/knowledge/api/useMutateKnowledgeDocumentIngest';
import { toast } from 'sonner';
import type { DocumentStatus } from '@/src/features/knowledge/model/types';
import React from 'react';

interface TrainIQViewProps {
  slug: string;
}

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

// Helper function to get file type icon and colors
function getFileTypeConfig(filename: string, documentType?: string, mimeType?: string) {
    let extension = filename.split('.').pop()?.toLowerCase() || '';
    
    // If no extension, try to infer from document type or mime type
    if (!extension && documentType) {
        extension = documentType.toLowerCase();
    }
    if (!extension && mimeType) {
        if (mimeType.includes('pdf')) extension = 'pdf';
        else if (mimeType.includes('word') || mimeType.includes('document')) extension = 'docx';
        else if (mimeType.includes('sheet') || mimeType.includes('excel')) extension = 'xlsx';
        else if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) extension = 'pptx';
        else if (mimeType.includes('image')) extension = 'png';
        else if (mimeType.includes('text')) extension = 'txt';
    }
    
    switch (extension) {
        case 'pdf':
            return { 
                icon: File, 
                bgColor: 'bg-red-100', 
                iconColor: 'text-red-700',
                borderColor: 'border-red-200',
                label: 'PDF'
            };
        case 'doc':
            return { 
                icon: FileText, 
                bgColor: 'bg-blue-100', 
                iconColor: 'text-blue-700',
                borderColor: 'border-blue-200',
                label: 'DOC'
            };
        case 'docx':
            return { 
                icon: FileText, 
                bgColor: 'bg-blue-500', 
                iconColor: 'text-white',
                borderColor: 'border-blue-200',
                label: 'DOCX'
            };
        case 'xls':
            return { 
                icon: FileSpreadsheet, 
                bgColor: 'bg-green-100', 
                iconColor: 'text-green-700',
                borderColor: 'border-green-200',
                label: 'XLS'
            };
        case 'xlsx':
            return { 
                icon: FileSpreadsheet, 
                bgColor: 'bg-green-100', 
                iconColor: 'text-green-700',
                borderColor: 'border-green-200',
                label: 'XLSX'
            };
        case 'ppt':
            return { 
                icon: Presentation, 
                bgColor: 'bg-orange-100', 
                iconColor: 'text-orange-700',
                borderColor: 'border-orange-200',
                label: 'PPT'
            };
        case 'pptx':
            return { 
                icon: Presentation, 
                bgColor: 'bg-orange-100', 
                iconColor: 'text-orange-700',
                borderColor: 'border-orange-200',
                label: 'PPTX'
            };
        case 'jpg':
            return { 
                icon: FileImage, 
                bgColor: 'bg-purple-100', 
                iconColor: 'text-purple-700',
                borderColor: 'border-purple-200',
                label: 'JPG'
            };
        case 'jpeg':
            return { 
                icon: FileImage, 
                bgColor: 'bg-purple-100', 
                iconColor: 'text-purple-700',
                borderColor: 'border-purple-200',
                label: 'JPEG'
            };
        case 'png':
            return { 
                icon: FileImage, 
                bgColor: 'bg-purple-100', 
                iconColor: 'text-purple-700',
                borderColor: 'border-purple-200',
                label: 'PNG'
            };
        case 'gif':
            return { 
                icon: FileImage, 
                bgColor: 'bg-purple-100', 
                iconColor: 'text-purple-700',
                borderColor: 'border-purple-200',
                label: 'GIF'
            };
        case 'txt':
            return { 
                icon: FileText, 
                bgColor: 'bg-gray-100', 
                iconColor: 'text-gray-700',
                borderColor: 'border-gray-200',
                label: 'TXT'
            };
        case 'md':
            return { 
                icon: FileText, 
                bgColor: 'bg-gray-100', 
                iconColor: 'text-gray-700',
                borderColor: 'border-gray-200',
                label: 'MD'
            };
        default:
            return { 
                icon: File, 
                bgColor: 'bg-gray-100', 
                iconColor: 'text-gray-700',
                borderColor: 'border-gray-200',
                label: 'DOC'
            };
    }
}

// Document thumbnail component
function DocumentThumbnail({ document }: { document: any }) {
    // Try to get file extension from filename, original_filename, or title
    const filename = document.filename || document.original_filename || document.file_name || document.title || '';
    const config = getFileTypeConfig(filename, document.type, document.mime_type || document.mimeType);
    const statusConfig = getStatusBadgeConfig(document.status);
    
    // Get status indicator color
    const getStatusIndicatorColor = () => {
        switch (document.status) {
            case 'ready':
                return 'bg-green-500';
            case 'processing':
            case 'parsing':
            case 'chunking':
            case 'embedding':
            case 'indexing':
                return 'bg-yellow-500';
            case 'error':
                return 'bg-red-500';
            default:
                return 'bg-gray-400';
        }
    };
    
    return (
        <div className="relative w-8 h-10 rounded-md bg-white shadow-sm group-hover:shadow-md transition-all duration-200 overflow-hidden border border-gray-200">
            {/* Document content preview area with gradient and pattern */}
            <div className={`w-full h-6 ${config.bgColor} relative overflow-hidden rounded-t-md`}>
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <div className="absolute top-0.5 left-0.5 right-0.5">
                    <div className="h-0.5 bg-white/40 rounded-full mb-0.5"></div>
                    <div className="h-0.5 bg-white/30 rounded-full w-3/4"></div>
                </div>
            </div>
            
            {/* Document paper area with file type */}
            <div className="w-full h-4 bg-white relative flex items-center justify-center rounded-b-md">
                <div className={`text-xs font-medium ${config.iconColor}`}>
                    {config.label}
                </div>
            </div>
            
            {/* Status indicator */}
            <div className={`absolute top-0.5 right-0.5 w-1.5 h-1.5 ${getStatusIndicatorColor()} rounded-full border border-white shadow-sm`}>
                {(['processing','parsing','chunking','embedding','indexing'] as const).includes(document.status as any) && (
                    <div className="w-full h-full bg-white/30 rounded-full animate-pulse"></div>
                )}
            </div>
        </div>
    );
}

export function TrainIQView({ slug }: TrainIQViewProps) {
  const router = useRouter();
  const { smartGoBack, navigateToBreadcrumb } = useSmartNavigation();
  const { SidebarButton } = useIqPanel();

  // Custom breadcrumbs
  const breadcrumbs = React.useMemo(() => [
    {
      label: slug,
      path: `/${slug}`,
      isClickable: true
    },
    {
      label: 'KnowledgeIQ',
      path: `/${slug}/knowledge`,
      isClickable: true
    },
    {
      label: 'TrainIQ',
      path: `/${slug}/knowledge/train`,
      isClickable: false
    }
  ], [slug]);
  
  // Fetch documents
  const { data: documentsData, isLoading, error, refetch } = useFetchKnowledgeDocuments({
    page: 1,
    page_size: 20,
  });
  
  // Ingest state per document
  const ingestMutation = useMutateKnowledgeDocumentIngest();
  const [ingestingMap, setIngestingMap] = useState<Record<string, boolean>>({});
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  const handleIngestDocument = async (docId: string) => {
    setIngestingMap(prev => ({ ...prev, [docId]: true }));
    try {
      await ingestMutation.mutateAsync({ docId });
      toast.success('Document ingestion started', { description: 'We will notify you when it is ready.' });
    } catch (e) {
      console.error('Failed to start ingestion for', docId, e);
      toast.error('Failed to start ingestion', { description: (e as Error)?.message });
    } finally {
      setIngestingMap(prev => ({ ...prev, [docId]: false }));
    }
  };

  // Auto-refresh while documents are processing
  useEffect(() => {
    const processingStatuses = new Set(['processing', 'parsing', 'chunking', 'embedding', 'indexing']);
    const hasProcessing = (
      (documentsData?.documents || []).some(doc => processingStatuses.has(doc.status as string)) ||
      Object.values(ingestingMap).some(Boolean)
    );
    if (!hasProcessing) return;
    
    const id = setInterval(async () => {
      const prev = documentsData?.documents || [];
      const result = await refetch();
      const next = result.data?.documents || [];
      const nowReady = next.filter(doc => doc.status === 'ready' && prev.find(p => p.id === doc.id && processingStatuses.has(p.status as string)));
      if (nowReady.length > 0) {
        nowReady.forEach(doc => {
          toast.success('Document ready', { description: `${doc.title} is now ready for Q&A.` });
        });
      }
    }, 2000);
    
    return () => clearInterval(id);
  }, [documentsData, ingestingMap, refetch]);

  const handleFinishFileProcessing = (docId: string) => {
    console.log('Document processing completed:', docId);
    refetch();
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
    setSelectAll(false);
  };

  // Handle select all
  const handleSelectAll = useCallback(() => {
    if (selectAll || selectedDocuments.size > 0) {
      setSelectedDocuments(new Set());
      setSelectAll(false);
    } else {
      const allIds = documentsData?.documents.map(doc => doc.id) || [];
      setSelectedDocuments(new Set(allIds));
      setSelectAll(true);
    }
  }, [selectAll, selectedDocuments.size, documentsData]);

  // Handle bulk actions
  const handleBulkDelete = () => {
    console.log('Delete documents:', Array.from(selectedDocuments));
    // Implement delete functionality
  };

  // Calculate stats
  const stats = {
    total: documentsData?.documents?.length || 0,
    ready: documentsData?.documents?.filter(d => d.status === 'ready').length || 0,
    processing: documentsData?.documents?.filter(d => 
      ['processing', 'parsing', 'chunking', 'embedding', 'indexing'].includes(d.status)
    ).length || 0,
    errors: documentsData?.documents?.filter(d => d.status === 'error').length || 0
  };


  return (
    <IQPanelView
      inputPlaceholder="Ask questions about your documents..."
    >
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        rightElements={<SidebarButton />}
      />

      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto w-full">
        {/* Hero Section */}
        <div className="text-center mb-2">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="p-1.5 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg">
              <Brain className="h-4 w-4 text-primary" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">TrainIQ</h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Upload and train AI on your documents
          </p>
        </div>

        {/* File Upload Section */}
        <div className="[&_.space-y-4]:space-y-2 [&_.space-y-3]:space-y-1.5 [&_.mb-4]:mb-2 [&_.p-4]:p-2.5">
          <KnowledgeDocumentUpload
            onFinishFileProcessing={handleFinishFileProcessing}
            maxFileSize={50 * 1024 * 1024} // 50MB
            acceptedFileTypes={['.pdf', '.doc', '.docx', '.txt', '.md']}
          />
        </div>

       
        {/* Documents List */}
        <Card>
          <div className="p-3 border-b bg-muted/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {documentsData && documentsData.documents.length > 0 && (
                  <Checkbox
                    checked={selectAll || (selectedDocuments.size > 0 && selectedDocuments.size === documentsData.documents.length)}
                    onCheckedChange={handleSelectAll}
                  />
                )}
                <h2 className="text-sm font-semibold">Documents</h2>
                <span className="text-xs text-muted-foreground">
                  ({stats.total})
                </span>
              </div>
              {selectedDocuments.size > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {selectedDocuments.size} selected
                  </span>
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={handleBulkDelete}>
                    <Trash2 className="h-3 w-3 mr-1" />
                    Delete
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="divide-y">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="p-3">
                  <div className="flex items-start gap-3">
                    <Skeleton className="w-4 h-4 mt-1" />
                    <Skeleton className="w-8 h-10 rounded-md" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-3/4 mb-1.5" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="p-4">
              <div className="flex flex-col items-center justify-center text-center">
                <AlertCircle className="h-6 w-6 text-muted-foreground mb-1.5" />
                <p className="text-sm text-muted-foreground">
                  Unable to load documents
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {error.message}
                </p>
              </div>
            </div>
          )}

          {/* Documents List */}
          {!isLoading && !error && documentsData && (
            <div className="divide-y">
              {documentsData.documents.length > 0 ? (
                documentsData.documents.map((document) => (
                  <div
                    key={document.id}
                    className="p-3 hover:bg-muted/30 transition-colors border-b last:border-b-0 group"
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedDocuments.has(document.id)}
                        onCheckedChange={() => toggleDocumentSelection(document.id)}
                        className="mt-1"
                      />
                      
                      {/* Document Thumbnail */}
                      <DocumentThumbnail document={document} />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0 flex items-center gap-3">
                            <div className="flex-1 min-w-0">
                              <h3 className="text-sm font-medium text-foreground truncate">
                                {document.title}
                              </h3>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground flex-shrink-0">
                              <Clock className="h-3 w-3" />
                              <span>{formatDistanceToNow(new Date(document.updated_at), { addSuffix: true })}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {/* Always show Ingest button */}
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 px-4 text-sm font-medium border border-gray-300 rounded-full bg-white hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm hover:shadow-md"
                              disabled={ingestingMap[document.id] || document.status === 'processing'}
                              onClick={() => handleIngestDocument(document.id)}
                            >
                              {(ingestingMap[document.id] || document.status === 'processing') ? (
                                <>
                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                  Ingesting
                                </>
                              ) : (
                                <>
                                  <Upload className="h-4 w-4 mr-2" />
                                  Ingest
                                </>
                              )}
                            </Button>
                            
                            {/* Show Ask button only when ready */}
                            {document.status === 'ready' && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-4 text-sm font-medium border border-gray-300 rounded-full bg-white hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm hover:shadow-md"
                                onClick={() => router.push(`/${slug}/knowledge/ask/${document.id}`)}
                              >
                                <MessageSquare className="h-4 w-4 mr-2" />
                                Ask
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center">
                  <FileText className="h-6 w-6 text-muted-foreground mx-auto mb-1.5" />
                  <p className="text-sm text-muted-foreground">
                    No documents uploaded yet
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Upload your first document to get started
                  </p>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </IQPanelView>
  );
}