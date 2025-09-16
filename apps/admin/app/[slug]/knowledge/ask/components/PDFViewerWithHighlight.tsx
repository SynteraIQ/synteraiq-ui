'use client';

import { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Loader2 } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerWithHighlightProps {
  pdfUrl: string;
  currentPage?: number;
  highlightText?: string;
  onPageChange?: (page: number) => void;
}

function PDFViewerWithHighlight({ 
  pdfUrl, 
  currentPage = 1, 
  highlightText,
  onPageChange 
}: PDFViewerWithHighlightProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(currentPage);
  const [scale, setScale] = useState(1.0);
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pageWidth, setPageWidth] = useState<number>(600);

  // Update page when currentPage prop changes
  useEffect(() => {
    if (currentPage && currentPage !== pageNumber) {
      setPageNumber(currentPage);
    }
  }, [currentPage]);

  // Calculate page width based on container
  useEffect(() => {
    const updatePageWidth = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        setPageWidth(Math.min(containerWidth - 40, 800)); // Max width 800px
      }
    };

    updatePageWidth();
    window.addEventListener('resize', updatePageWidth);
    return () => window.removeEventListener('resize', updatePageWidth);
  }, []);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setIsLoading(false);
  };

  const changePage = (offset: number) => {
    const newPage = pageNumber + offset;
    if (newPage >= 1 && newPage <= (numPages || 1)) {
      setPageNumber(newPage);
      onPageChange?.(newPage);
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= (numPages || 1)) {
      setPageNumber(page);
      onPageChange?.(page);
    }
  };

  // Highlight text on the page
  const customTextRenderer = ({ str, itemIndex }: any) => {
    if (!highlightText) return str;
    
    const regex = new RegExp(`(${highlightText})`, 'gi');
    const parts = str.split(regex);
    
    if (parts.length === 1) return str;
    
    return (
      <span>
        {parts.map((part: string, index: number) => 
          regex.test(part) ? (
            <mark key={index} className="bg-yellow-300 text-black px-0.5">
              {part}
            </mark>
          ) : (
            <span key={index}>{part}</span>
          )
        )}
      </span>
    );
  };

  return (
    <div className="flex flex-col h-full bg-background" ref={containerRef}>
      {/* PDF Controls */}
      <div className="flex items-center justify-between p-2 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => changePage(-1)}
            disabled={pageNumber <= 1}
            className="h-7 w-7 p-0"
          >
            <ChevronLeft className="h-3 w-3" />
          </Button>
          
          <span className="text-xs font-medium min-w-[100px] text-center">
            Page {pageNumber} of {numPages || '...'}
          </span>
          
          <Button
            size="sm"
            variant="outline"
            onClick={() => changePage(1)}
            disabled={pageNumber >= (numPages || 1)}
            className="h-7 w-7 p-0"
          >
            <ChevronRight className="h-3 w-3" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setScale(Math.max(0.5, scale - 0.1))}
            className="h-7 w-7 p-0"
          >
            <ZoomOut className="h-3 w-3" />
          </Button>
          
          <span className="text-xs font-medium min-w-[50px] text-center">
            {Math.round(scale * 100)}%
          </span>
          
          <Button
            size="sm"
            variant="outline"
            onClick={() => setScale(Math.min(2, scale + 0.1))}
            className="h-7 w-7 p-0"
          >
            <ZoomIn className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* PDF Document */}
      <div className="flex-1 overflow-auto p-4">
        <div className="flex justify-center">
          <Document
            file={pdfUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            }
            error={
              <div className="text-center p-8">
                <p className="text-sm text-destructive">Failed to load PDF</p>
              </div>
            }
          >
            <Page
              pageNumber={pageNumber}
              width={pageWidth * scale}
              customTextRenderer={customTextRenderer}
              className="shadow-lg"
              renderTextLayer={true}
              renderAnnotationLayer={true}
            />
          </Document>
        </div>
      </div>

      {/* Quick page navigation for highlighted content */}
      {highlightText && (
        <div className="p-2 border-t bg-yellow-50 dark:bg-yellow-900/20">
          <p className="text-xs text-center">
            Highlighting: <span className="font-semibold">{highlightText}</span>
          </p>
        </div>
      )}
    </div>
  );
}

// Export both as named and default export
export { PDFViewerWithHighlight };
export default PDFViewerWithHighlight;