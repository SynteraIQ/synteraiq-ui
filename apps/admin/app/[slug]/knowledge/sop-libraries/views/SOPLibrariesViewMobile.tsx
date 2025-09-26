'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Badge,
  Input,
  Card
} from '@synteraiq/design-system';
import {
  ArrowLeft,
  Search,
  FileText,
  Calendar,
  Eye,
  ChevronRight
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useFetchKnowledgeDocuments } from '@/src/features/knowledge/api/useFetchKnowledgeDocuments';
import { KnowledgeDocument } from '@/src/features/knowledge/model/types';
import { getStatusBadge } from '@/src/utils/document-status-utils';
import { formatFileSize } from '@/src/utils/file-display-utils';
import { DocumentViewerSlider } from '../../ask-segs/components/DocumentViewerSlider';

interface SOPLibrariesViewMobileProps {
  slug: string;
}

export function SOPLibrariesViewMobile({ slug }: SOPLibrariesViewMobileProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  // Document viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerDocId, setViewerDocId] = useState<string>('');
  const [viewerDocTitle, setViewerDocTitle] = useState<string>('');
  const [viewerPage, setViewerPage] = useState<number>(1);

  // Fetch documents with SOP tag
  const { data, isLoading } = useFetchKnowledgeDocuments({
    page: currentPage,
    page_size: pageSize,
    status_filter: 'ready',
    tags: ['SOP'],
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
      {/* Mobile Header */}
      <header className="bg-card border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/${slug}/knowledge/ask-segs`)}
            className="p-1"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-foreground">SOP Libraries</h1>
            <p className="text-xs text-muted-foreground">
              Standard Operating Procedures
            </p>
          </div>
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-4 py-3 bg-card border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search SOPs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 h-9 text-sm"
          />
        </div>
      </div>

      {/* Document List */}
      <div className="flex-1 overflow-auto px-4 py-3 space-y-2">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        ) : documents.length === 0 ? (
          <Card className="p-6 text-center">
            <FileText className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No SOP documents found</p>
          </Card>
        ) : (
          <>
            {documents.map((document) => (
              <Card
                key={document.id}
                className="p-3 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => handleDocumentClick(document)}
              >
                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate pr-2">
                      {document.title}
                    </div>
                    {document.summary && (
                      <div className="text-xs text-muted-foreground line-clamp-2 mt-1">
                        {document.summary}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {getStatusBadge(document.status)}
                      {document.file_size && (
                        <span className="text-xs text-muted-foreground">
                          {formatFileSize(document.file_size)}
                        </span>
                      )}
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDistanceToNow(new Date(document.created_at))} ago</span>
                      </div>
                    </div>
                    {document.tags && document.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {document.tags.slice(0, 3).map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs py-0 px-1.5">
                            {tag}
                          </Badge>
                        ))}
                        {document.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs py-0 px-1.5">
                            +{document.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                </div>
              </Card>
            ))}
          </>
        )}
      </div>

      {/* Pagination */}
      {data && data.total_pages > 1 && (
        <div className="px-4 py-3 border-t border-border bg-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">
              Page {currentPage} of {data.total_pages}
            </span>
            <span className="text-xs text-muted-foreground">
              {data.total_count} documents
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="flex-1"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(data.total_pages, currentPage + 1))}
              disabled={currentPage === data.total_pages}
              className="flex-1"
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