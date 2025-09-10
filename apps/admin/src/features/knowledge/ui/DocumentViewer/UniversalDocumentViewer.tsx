'use client';

import { useState, useEffect } from 'react';
import { Button, Skeleton } from '@synteraiq/design-system';
import { FileText, Download, ExternalLink, AlertCircle } from 'lucide-react';
import { DocumentPdfViewer } from '../DocumentPdfViewer/DocumentPdfViewer';

interface UniversalDocumentViewerProps {
    fileUrl: string;
    contentType: string;
    documentId: string;
    title?: string;
}

export function UniversalDocumentViewer({ 
    fileUrl, 
    contentType,
    documentId,
    title = 'Document'
}: UniversalDocumentViewerProps) {
    const [viewerType, setViewerType] = useState<'pdf' | 'office' | 'unsupported'>('pdf');
    
    useEffect(() => {
        // Determine viewer type based on content type or file extension
        if (contentType === 'application/pdf' || fileUrl.endsWith('.pdf')) {
            setViewerType('pdf');
        } else if (
            contentType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
            contentType === 'application/msword' ||
            fileUrl.endsWith('.docx') || 
            fileUrl.endsWith('.doc') ||
            fileUrl.endsWith('.xlsx') ||
            fileUrl.endsWith('.pptx')
        ) {
            setViewerType('office');
        } else {
            setViewerType('unsupported');
        }
    }, [contentType, fileUrl]);

    // For PDF files - use existing PDF viewer
    if (viewerType === 'pdf') {
        return <DocumentPdfViewer fileUrl={fileUrl} className="h-full" />;
    }

    // For Office documents - use Office Online Viewer or Google Docs Viewer
    if (viewerType === 'office') {
        // Option 1: Microsoft Office Online Viewer (Free, no API key needed)
        const officeViewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`;
        
        // Option 2: Google Docs Viewer (Free, works with public URLs)
        // const googleViewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`;

        return (
            <div className="h-full flex flex-col">
                {/* Header */}
                <div className="p-3 border-b border-border bg-muted/30">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <h3 className="text-sm font-semibold text-foreground truncate">
                                {title}
                            </h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(fileUrl, '_blank')}
                                className="h-7 px-2"
                            >
                                <Download className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(officeViewerUrl, '_blank')}
                                className="h-7 px-2"
                            >
                                <ExternalLink className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Office Viewer iframe */}
                <div className="flex-1 bg-background">
                    <iframe
                        src={officeViewerUrl}
                        className="w-full h-full border-0"
                        title="Document Viewer"
                        allowFullScreen
                    />
                </div>
            </div>
        );
    }

    // For unsupported file types
    return (
        <div className="h-full flex items-center justify-center">
            <div className="text-center space-y-3 p-8">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
                <div>
                    <p className="text-sm font-medium text-foreground">
                        Preview not available
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                        This document type cannot be previewed
                    </p>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(fileUrl, '_blank')}
                >
                    <Download className="h-4 w-4 mr-2" />
                    Download Document
                </Button>
            </div>
        </div>
    );
}