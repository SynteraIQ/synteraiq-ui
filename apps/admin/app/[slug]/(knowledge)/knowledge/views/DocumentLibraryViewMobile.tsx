'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Badge,
  Input,
  Card,
  CardContent
} from '@synteraiq/design-system';
import {
  ArrowLeft,
  Search,
  FileText,
  Book,
  Calendar
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useFetchKnowledgeDocuments } from '@/src/features/platform/knowledge/api/useFetchKnowledgeDocuments';
import { KnowledgeDocument } from '@/src/features/platform/knowledge/model/types';
import { getStatusBadge } from '@/src/features/platform/knowledge/utils/document-status-utils';
import { formatFileSize } from '@/src/features/platform/common/utils/file-display-utils';
import { DocumentViewerSlider } from '../ask-segs/components/DocumentViewerSlider';
import { DEFAULT_SOP_TAG, DEFAULT_MANUAL_TAG } from '@/src/features/platform/knowledge/model/constants';

interface DocumentLibraryViewMobileProps {
  slug: string;
  type: typeof DEFAULT_SOP_TAG | typeof DEFAULT_MANUAL_TAG | null;
  title?: string;
  description?: string;
  searchPlaceholder?: string;
}

export function DocumentLibraryViewMobile({
  slug,
  type,
  title,
  description,
  searchPlaceholder
}: DocumentLibraryViewMobileProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10); // Smaller page size for mobile

  // Document viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerDocId, setViewerDocId] = useState<string>('');
  const [viewerDocTitle, setViewerDocTitle] = useState<string>('');
  const [viewerPage, setViewerPage] = useState<number>(1);

  // Set defaults based on type
  const displayTitle = title || (type === DEFAULT_SOP_TAG ? 'SOP Library' : type === DEFAULT_MANUAL_TAG ? 'Manuals' : 'All Documents');
  const displayDescription = description ||
    (type === DEFAULT_SOP_TAG
      ? 'Standard Operating Procedures'
      : type === DEFAULT_MANUAL_TAG
      ? 'Technical manuals'
      : 'All documents');
  const displaySearchPlaceholder = searchPlaceholder ||
    (type === DEFAULT_SOP_TAG ? 'Search SOPs...' : type === DEFAULT_MANUAL_TAG ? 'Search manuals...' : 'Search documents...');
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

  const documents = data?.documents || [];

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3">
        <div className="flex items-center gap-3 mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="h-8 px-2"
            title="Back to Ask"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-foreground">{displayTitle}</h1>
            <p className="text-xs text-muted-foreground">{displayDescription}</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={displaySearchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 h-9"
          />
        </div>
      </header>

      {/* Document List */}
      <div className="flex-1 overflow-auto px-4 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-8">
            <IconComponent className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">{emptyMessage}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((document) => (
              <Card
                key={document.id}
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => handleDocumentClick(document)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <IconComponent className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm mb-1">{document.title}</div>
                      {document.summary && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                          {document.summary}
                        </p>
                      )}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDistanceToNow(new Date(document.created_at))} ago</span>
                        </div>
                        {document.file_size && (
                          <span>{formatFileSize(document.file_size)}</span>
                        )}
                      </div>
                      {document.tags && document.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {document.tags.slice(0, 3).map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs py-0">
                              {tag}
                            </Badge>
                          ))}
                          {document.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs py-0">
                              +{document.tags.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      {getStatusBadge(document.status)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {data && data.total_pages > 1 && (
        <div className="px-4 py-3 border-t border-border bg-card">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="h-8 px-3 text-xs"
            >
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              Page {currentPage} of {data.total_pages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(data.total_pages, currentPage + 1))}
              disabled={currentPage === data.total_pages}
              className="h-8 px-3 text-xs"
            >
              Next
            </Button>
          </div>
        </div>
      )}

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