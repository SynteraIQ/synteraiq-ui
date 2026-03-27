'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { X, ChevronLeft, ChevronRight, Loader2, FileText, Download, LayoutGrid } from 'lucide-react';
import { Button, Badge } from '@synteraiq/design-system';
import { DocumentViewer } from './DocumentViewer';
import { cn } from '@synteraiq/design-system';
import { downloadKnowledgeDocument } from '@/src/features/platform/knowledge/utils/document-download-utils';
import { toast } from 'sonner';

interface DocumentViewerSliderProps {
  isOpen: boolean;
  onClose: () => void;
  documentId: string;
  documentTitle: string;
  page?: number;
  allPages?: number[]; // All pages referenced in the citation
  currentPageIndex?: number;
  onPageChange?: (pageIndex: number) => void;
}

export function DocumentViewerSlider({
  isOpen,
  onClose,
  documentId,
  documentTitle,
  page = 1,
  allPages = [],
  currentPageIndex = 0,
  onPageChange
}: DocumentViewerSliderProps) {
  const params = useParams();
  const router = useRouter();
  const slug = typeof params?.slug === 'string' ? params.slug : undefined;
  const rawWs = params?.workspaceSlug;
  const workspaceSlug = Array.isArray(rawWs) ? rawWs[0] : rawWs;
  const tenantBasePath =
    slug != null
      ? workspaceSlug
        ? `/${slug}/workspaces/${workspaceSlug}`
        : `/${slug}`
      : null;

  const [currentPage, setCurrentPage] = useState(page);
  const [localPageIndex, setLocalPageIndex] = useState(currentPageIndex);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (allPages.length > 0 && allPages[localPageIndex]) {
      setCurrentPage(allPages[localPageIndex]);
    } else {
      setCurrentPage(page);
    }
  }, [localPageIndex, allPages, page]);

  const handlePreviousPage = () => {
    if (localPageIndex > 0) {
      const newIndex = localPageIndex - 1;
      setLocalPageIndex(newIndex);
      onPageChange?.(newIndex);
    }
  };

  const handleNextPage = () => {
    if (localPageIndex < allPages.length - 1) {
      const newIndex = localPageIndex + 1;
      setLocalPageIndex(newIndex);
      onPageChange?.(newIndex);
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await downloadKnowledgeDocument(documentId, documentTitle);
      toast.success('Document downloaded successfully');
    } catch (error) {
      console.error('Failed to download document', documentId, error);
      toast.error('Failed to download document');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity z-40',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
      />

      {/* Slider Panel */}
      <div
        className={cn(
          'fixed right-0 top-0 h-full bg-background border-l shadow-xl transition-transform duration-300 z-50',
          'w-full sm:w-[90%] md:w-[75%] lg:w-[60%] lg:max-w-[900px]',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <div className="flex items-center gap-3 flex-1">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold truncate">{documentTitle}</h3>
                {allPages.length > 0 && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">
                      Page {currentPage}
                    </span>
                    {allPages.length > 1 && (
                      <>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">
                          {localPageIndex + 1} of {allPages.length} referenced pages
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Page Navigation for multiple pages */}
            {allPages.length > 1 && (
              <div className="flex items-center gap-2 mr-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousPage}
                  disabled={localPageIndex === 0}
                  className="h-7 w-7 p-0"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                <Badge variant="secondary" className="text-xs px-2">
                  {allPages[localPageIndex]}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={localPageIndex === allPages.length - 1}
                  className="h-7 w-7 p-0"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}

            {tenantBasePath ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 mr-1"
                title="Open chat, PDF, and knowledge graph"
                onClick={() => {
                  onClose();
                  router.push(`${tenantBasePath}/knowledge/documents/${documentId}`);
                }}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            ) : null}

            {/* Download Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDownload}
              disabled={isDownloading}
              className="h-8 w-8 p-0 mr-2"
              title="Download document"
            >
              {isDownloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
            </Button>

            {/* Close Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Document Viewer */}
          <div className="flex-1 overflow-hidden bg-muted/5">
            {isOpen && (
              <DocumentViewer
                key={`${documentId}-${currentPage}`}
                documentId={documentId}
                fileName={documentTitle}
                currentPage={currentPage}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}