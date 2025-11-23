'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Badge,
  Input,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@synteraiq/design-system';
import {
  ArrowLeft,
  Search,
  FileText,
  Book,
  Calendar,
  Download,
  Loader2
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useFetchKnowledgeDocuments } from '@/src/features/platform/knowledge/api/useFetchKnowledgeDocuments';
import { KnowledgeDocument } from '@/src/features/platform/knowledge/model/types';
import { getStatusBadge } from '@/src/features/platform/knowledge/utils/document-status-utils';
import { downloadKnowledgeDocument } from '@/src/features/platform/knowledge/utils/document-download-utils';
import { formatFileSize } from '@/src/features/platform/common/utils/file-display-utils';
import { DocumentViewerSlider } from '../ask-segs/components/DocumentViewerSlider';
import { toast } from 'sonner';
import { DEFAULT_SOP_TAG, DEFAULT_MANUAL_TAG } from '@/src/features/platform/knowledge/model/constants';

interface DocumentLibraryViewProps {
  slug: string;
  type: typeof DEFAULT_SOP_TAG | typeof DEFAULT_MANUAL_TAG | null;
  title?: string;
  description?: string;
  searchPlaceholder?: string;
}

export function DocumentLibraryView({
  slug,
  type,
  title,
  description,
  searchPlaceholder
}: DocumentLibraryViewProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);

  // Document viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerDocId, setViewerDocId] = useState<string>('');
  const [viewerDocTitle, setViewerDocTitle] = useState<string>('');
  const [viewerPage, setViewerPage] = useState<number>(1);

  // Download state per document
  const [downloadingMap, setDownloadingMap] = useState<Record<string, boolean>>({});

  // Set defaults based on type
  const displayTitle = title || (type === DEFAULT_SOP_TAG ? 'SOP Library' : type === DEFAULT_MANUAL_TAG ? 'Manuals' : 'All Documents Library');
  const displayDescription = description ||
    (type === DEFAULT_SOP_TAG
      ? 'Browse and view Standard Operating Procedures'
      : type === DEFAULT_MANUAL_TAG
      ? 'Browse and view technical manuals and documentation'
      : 'Browse and view all documents in the knowledge base');
  const displaySearchPlaceholder = searchPlaceholder ||
    (type === DEFAULT_SOP_TAG ? 'Search SOP documents...' : type === DEFAULT_MANUAL_TAG ? 'Search manuals...' : 'Search all documents...');
  const icon = type === DEFAULT_SOP_TAG ? FileText : type === DEFAULT_MANUAL_TAG ? Book : FileText;
  const IconComponent = icon;
  const emptyMessage = type === DEFAULT_SOP_TAG ? 'No SOP documents found' : type === DEFAULT_MANUAL_TAG ? 'No manual documents found' : 'No documents found';
  const tagFilter = type === DEFAULT_SOP_TAG ? [DEFAULT_SOP_TAG] : type === DEFAULT_MANUAL_TAG ? [DEFAULT_MANUAL_TAG] : [];

  // Fetch documents with appropriate tag
  const { data, isLoading } = useFetchKnowledgeDocuments({
    page: currentPage,
    page_size: pageSize,
    status_filter: 'published',
    tags: tagFilter,
    search_query: searchQuery
  });

  const handleDocumentClick = (document: KnowledgeDocument) => {
    setViewerDocId(document.id);
    setViewerDocTitle(document.title);
    setViewerPage(1);
    setViewerOpen(true);
  };

  const handleDownloadDocument = async (e: React.MouseEvent, docId: string, docTitle?: string) => {
    e.stopPropagation(); // Prevent row click
    setDownloadingMap(prev => ({ ...prev, [docId]: true }));
    try {
      await downloadKnowledgeDocument(docId, docTitle);
      toast.success('Document downloaded successfully');
    } catch (error) {
      console.error('Failed to download document', docId, error);
      toast.error('Failed to download document');
    } finally {
      setDownloadingMap(prev => ({ ...prev, [docId]: false }));
    }
  };

  const documents = data?.documents || [];

  return (
    <div className="flex h-screen bg-background">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-card border-b border-border px-8 py-2">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className="h-8"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Ask
            </Button>

            <div>
              <h1 className="text-xl font-semibold text-foreground">{displayTitle}</h1>
              <p className="text-xs text-muted-foreground">
                {displayDescription}
              </p>
            </div>
          </div>
        </header>

        {/* Search Bar */}
        <div className="px-8 py-3 border-b border-border bg-card">
          <div className="max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={displaySearchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 h-9"
              />
            </div>
          </div>
        </div>

        {/* Document List */}
        <div className="flex-1 overflow-auto px-8">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12">
              <IconComponent className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">{emptyMessage}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[35%]">Title</TableHead>
                  <TableHead className="w-[12%]">Status</TableHead>
                  <TableHead className="w-[12%]">Size</TableHead>
                  <TableHead className="w-[15%]">Created</TableHead>
                  <TableHead className="w-[13%]">Tags</TableHead>
                  <TableHead className="w-[13%]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((document) => (
                  <TableRow
                    key={document.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleDocumentClick(document)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <IconComponent className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="font-medium text-sm truncate">{document.title}</div>
                          {document.summary && (
                            <div className="text-xs text-muted-foreground truncate">
                              {document.summary}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(document.status)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {document.file_size ? formatFileSize(document.file_size) : '-'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDistanceToNow(new Date(document.created_at))} ago</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {document.tags?.slice(0, 2).map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {document.tags && document.tags.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{document.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={downloadingMap[document.id]}
                        onClick={(e) => handleDownloadDocument(e, document.id, document.title)}
                        className="text-xs h-7"
                        title="Download document"
                      >
                        {downloadingMap[document.id] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Pagination */}
        {data && data.total_pages > 1 && (
          <div className="px-8 py-3 border-t border-border bg-card flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, data.total_count)} of {data.total_count} documents
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-xs">
                Page {currentPage} of {data.total_pages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(data.total_pages, currentPage + 1))}
                disabled={currentPage === data.total_pages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Document Viewer Drawer */}
      <DocumentViewerSlider
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        documentId={viewerDocId}
        documentTitle={viewerDocTitle}
        page={viewerPage}
      />
    </div>
  );
}