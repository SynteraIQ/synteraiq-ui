'use client';

import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { Button, Skeleton } from '@synteraiq/design-system';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download, Maximize2, Minimize2 } from 'lucide-react';
// CSS files will be imported through next.config.js or global CSS

// Configure PDF.js worker using jsdelivr CDN which is more reliable
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

console.log('PDF.js worker configured via jsdelivr:', pdfjs.GlobalWorkerOptions.workerSrc);

interface DocumentPdfViewerProps {
    fileUrl: string;
    pageCount?: number;
    onPageChange?: (page: number) => void;
    className?: string;
}

export function DocumentPdfViewer({ 
    fileUrl, 
    pageCount: initialPageCount,
    onPageChange,
    className = '' 
}: DocumentPdfViewerProps) {
    console.log('🎯 DocumentPdfViewer function called with props:', { fileUrl, initialPageCount, className });
    const [numPages, setNumPages] = useState<number | null>(initialPageCount || null);
    const [pageNumber, setPageNumber] = useState(1);
    const [scale, setScale] = useState(1.0);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    console.log('DocumentPdfViewer received fileUrl:', fileUrl);
    
    // For testing purposes, add option to use a test PDF
    const isTestMode = fileUrl.includes('test-pdf');
    const testPdfUrl = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
    const actualFileUrl = isTestMode ? testPdfUrl : fileUrl;
    
    console.log('Using URL for PDF:', actualFileUrl, isTestMode ? '(test mode)' : '(production)');
    
    // Effect to log when component mounts/updates
    useEffect(() => {
        console.log('PDF Viewer mounted/updated with URL:', fileUrl);
        if (fileUrl) {
            console.log('Attempting to load PDF from:', fileUrl);
            console.log('PDF.js version:', pdfjs.version);
            console.log('PDF.js worker src:', pdfjs.GlobalWorkerOptions.workerSrc);
        }
    }, [fileUrl]);

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        console.log('PDF loaded successfully with', numPages, 'pages');
        setNumPages(numPages);
        setIsLoading(false);
        setError(null);
    }

    function onDocumentLoadError(error: Error) {
        console.error('Error loading PDF:', error);
        console.error('File URL was:', fileUrl);
        console.error('Error details:', error.message, error.stack);
        console.error('Error name:', error.name);
        console.error('PDF.js worker URL:', pdfjs.GlobalWorkerOptions.workerSrc);
        
        // If worker fails, try disabling it
        if (error.message.includes('worker')) {
            console.log('🔄 Worker failed, trying without worker...');
            pdfjs.GlobalWorkerOptions.workerSrc = '';
            console.log('🔄 Worker disabled, new worker src:', pdfjs.GlobalWorkerOptions.workerSrc);
            
            // Force component re-render to retry loading
            setError('Worker failed, retrying without worker...');
            setTimeout(() => {
                console.log('🔄 Starting retry without worker...');
                setError(null);
                setIsLoading(true);
                // Force a state update to trigger re-render
                setNumPages(null);
                setPageNumber(1);
            }, 1500);
            return;
        }
        
        // Test if we can reach the URL directly with GET request (HEAD not supported by backend)
        fetch(actualFileUrl, { 
            method: 'GET',
            headers: {
                'Range': 'bytes=0-1023' // Just fetch first 1KB to test
            },
            mode: 'cors' 
        })
            .then(response => {
                console.log('Direct GET test (partial):', response.status, response.headers.get('content-type'));
                if (!response.ok) {
                    setError(`PDF not accessible: HTTP ${response.status} - ${response.statusText}`);
                } else {
                    // PDF is accessible, so the issue is likely with react-pdf configuration
                    console.log('PDF is accessible, react-pdf configuration issue');
                    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
                    setError(`PDF file accessible but react-pdf failed to render: ${error.message}. Check console for details.`);
                }
            })
            .catch(fetchError => {
                console.error('Direct fetch also failed:', fetchError);
                setError(`Network error accessing PDF: ${fetchError.message}`);
            });
            
        setIsLoading(false);
    }

    const changePage = (offset: number) => {
        const newPage = pageNumber + offset;
        if (numPages && newPage >= 1 && newPage <= numPages) {
            setPageNumber(newPage);
            onPageChange?.(newPage);
        }
    };

    const handleZoomIn = () => {
        setScale(Math.min(scale + 0.25, 3.0));
    };

    const handleZoomOut = () => {
        setScale(Math.max(scale - 0.25, 0.5));
    };

    const handleDownload = () => {
        window.open(actualFileUrl, '_blank');
    };

    const toggleFullscreen = () => {
        setIsFullscreen(!isFullscreen);
    };

    const scalePercent = Math.round(scale * 100);

    return (
        <div className={`flex flex-col h-full ${className}`}>
            {/* Toolbar */}
            <div className="flex items-center justify-between p-2 border-b border-border bg-background">
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => changePage(-1)}
                        disabled={pageNumber <= 1}
                        className="h-7 px-2"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-xs px-2">
                        Page {pageNumber} of {numPages || '...'}
                    </span>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => changePage(1)}
                        disabled={!numPages || pageNumber >= numPages}
                        className="h-7 px-2"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>

                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleZoomOut}
                        disabled={scale <= 0.5}
                        className="h-7 px-2"
                    >
                        <ZoomOut className="h-4 w-4" />
                    </Button>
                    <span className="text-xs px-2 min-w-[50px] text-center">
                        {scalePercent}%
                    </span>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleZoomIn}
                        disabled={scale >= 3.0}
                        className="h-7 px-2"
                    >
                        <ZoomIn className="h-4 w-4" />
                    </Button>
                    
                    <div className="w-px h-4 bg-border mx-1" />
                    
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleFullscreen}
                        className="h-7 px-2"
                    >
                        {isFullscreen ? (
                            <Minimize2 className="h-4 w-4" />
                        ) : (
                            <Maximize2 className="h-4 w-4" />
                        )}
                    </Button>
                    
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleDownload}
                        className="h-7 px-2"
                    >
                        <Download className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* PDF Viewer */}
            <div className={`flex-1 overflow-auto bg-muted/20 ${isFullscreen ? 'fixed inset-0 z-50 mt-12' : ''}`}>
                <div className="flex justify-center p-4">
                    {error ? (
                        <div className="text-center py-8 space-y-4">
                            <p className="text-sm text-destructive">{error}</p>
                            <p className="text-xs text-muted-foreground">
                                Unable to display document preview
                            </p>
                            {/* Fallback: Direct PDF embed */}
                            <div className="space-y-2">
                                <p className="text-xs text-muted-foreground">Alternative options:</p>
                                <div className="flex gap-2 justify-center">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => window.open(actualFileUrl, '_blank')}
                                    >
                                        Open PDF in New Tab
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                            // Try direct embed as last resort
                                            const iframe = document.createElement('iframe');
                                            iframe.src = actualFileUrl;
                                            iframe.style.width = '100%';
                                            iframe.style.height = '500px';
                                            const container = document.querySelector('.pdf-fallback-container');
                                            if (container) {
                                                container.appendChild(iframe);
                                            }
                                        }}
                                    >
                                        Try Direct Embed
                                    </Button>
                                </div>
                                <div className="pdf-fallback-container mt-4"></div>
                            </div>
                        </div>
                    ) : (
                        <Document
                            file={actualFileUrl}
                            onLoadSuccess={onDocumentLoadSuccess}
                            onLoadError={onDocumentLoadError}
                            key={`pdf-${actualFileUrl}-${pdfjs.GlobalWorkerOptions.workerSrc}`}
                            loading={
                                <div className="space-y-4 p-8">
                                    <Skeleton className="h-96 w-[600px]" />
                                    <Skeleton className="h-8 w-48 mx-auto" />
                                </div>
                            }
                        >
                            <Page
                                pageNumber={pageNumber}
                                scale={scale}
                                renderTextLayer={true}
                                renderAnnotationLayer={true}
                                className="shadow-lg"
                                loading={
                                    <div className="p-8">
                                        <Skeleton className="h-96 w-[600px]" />
                                    </div>
                                }
                            />
                        </Document>
                    )}
                </div>
            </div>

            {/* Page Input for Quick Navigation */}
            {numPages && numPages > 10 && (
                <div className="p-2 border-t border-border bg-background">
                    <div className="flex items-center justify-center gap-2">
                        <span className="text-xs text-muted-foreground">Go to page:</span>
                        <input
                            type="number"
                            min={1}
                            max={numPages}
                            value={pageNumber}
                            onChange={(e) => {
                                const page = parseInt(e.target.value);
                                if (page >= 1 && page <= numPages) {
                                    setPageNumber(page);
                                    onPageChange?.(page);
                                }
                            }}
                            className="w-16 px-2 py-1 text-xs border border-border rounded"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}