'use client';

import { useEffect, useState, lazy, Suspense } from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { Button } from '@synteraiq/design-system';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { env } from "@/src/features/platform/common/config/env";

// Lazy load the PDF viewer to avoid SSR issues
const PDFViewerWithHighlight = lazy(() => 
  import('./PDFViewerWithHighlight').then(module => ({ 
    default: module.PDFViewerWithHighlight 
  }))
);

interface DocumentViewerProps {
  documentId: string;
  fileName?: string;
  fileUrl?: string;
  currentPage?: number;
  highlightText?: string;
  onPageChange?: (page: number) => void;
}

export function DocumentViewer({ documentId, fileName, fileUrl, currentPage, highlightText, onPageChange }: DocumentViewerProps) {
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detectedFileType, setDetectedFileType] = useState<string>('pdf'); // Store detected file type

  useEffect(() => {
    let blobUrl: string | null = null;

    const fetchDocumentUrl = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // If fileUrl is provided directly, use it
        if (fileUrl) {
          console.log('Using provided fileUrl:', fileUrl);
          setDocumentUrl(fileUrl);
          setIsLoading(false);
          return;
        }

        // Otherwise fetch the document file URL from the API
        const baseUrl = env.API_URL || 'http://localhost:8000/api/v1';
        const apiUrl = `${baseUrl}/knowledge/documents/${documentId}/file?format=pdf`;
        
        console.log('Fetching document from:', apiUrl);
        
        // Get auth token
        const token = authStorage.getAccessToken();
        
        if (!token) {
          console.error('No authentication token available');
          setError('Please sign in to view documents');
          setIsLoading(false);
          return;
        }

        // Fetch the file with authentication and convert to blob URL
        const response = await fetch(apiUrl, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        console.log('Document fetch response status:', response.status);

        if (!response.ok) {
          if (response.status === 403) {
            throw new Error('You do not have permission to view this file');
          } else if (response.status === 401) {
            throw new Error('Please sign in to view this file');
          } else if (response.status === 404) {
            throw new Error('File not found');
          }
          throw new Error(`Failed to load file (${response.status})`);
        }

        const blob = await response.blob();
        console.log('Blob size:', blob.size, 'Type:', blob.type);
        
        // Create a blob URL for the file
        blobUrl = URL.createObjectURL(blob);
        console.log('Created blob URL:', blobUrl);
        
        setDocumentUrl(blobUrl);
        setDetectedFileType('pdf');
        setIsLoading(false);
      } catch (err) {
        console.error('Failed to fetch document file:', err);
        setError(err instanceof Error ? err.message : 'Failed to load document');
        setIsLoading(false);
      }
    };

    // Only fetch if we have a documentId
    if (documentId) {
      fetchDocumentUrl();
    } else {
      console.warn('No documentId provided to DocumentViewer');
      setError('No document ID provided');
      setIsLoading(false);
    }

    // Cleanup function to revoke blob URL when component unmounts or dependencies change
    return () => {
      if (blobUrl) {
        console.log('Cleaning up blob URL:', blobUrl);
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [documentId, fileUrl]);

  const getFileType = (fileName: string | undefined) => {
    // First try to get extension from filename
    if (fileName && fileName.includes('.')) {
      const extension = fileName.split('.').pop()?.toLowerCase();
      if (extension) {
        console.log('File type from filename:', extension);
        return extension;
      }
    }
    // Otherwise use the detected type from blob
    console.log('Using detected file type:', detectedFileType);
    return detectedFileType;
  };

  if (isLoading) {
    return (
      <div className="h-full flex flex-col bg-background">
        <div className="px-3 py-2 border-b" />
        <div className="flex items-center justify-center flex-1">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
            <p className="mt-2 text-xs text-muted-foreground">Loading document...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex flex-col bg-background">
        <div className="px-3 py-2 border-b" />
        <div className="flex items-center justify-center flex-1">
          <div className="text-center">
            <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto" />
            <p className="mt-2 text-xs text-destructive">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const fileType = getFileType(fileName);
  const isPdf = fileType === 'pdf';
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(fileType || '');
  const isText = ['txt', 'md', 'csv'].includes(fileType || '');
  
  console.log('Rendering DocumentViewer:', {
    fileName,
    fileType,
    isPdf,
    isImage,
    isText,
    documentUrl,
    detectedFileType
  });

  return (
    <div className="h-full flex flex-col bg-background">
      {currentPage && currentPage > 1 ? (
        <div className="px-3 py-2 border-b">
          <span className="text-xs px-2 py-0.5 bg-muted rounded text-muted-foreground">
            Page {currentPage}
          </span>
        </div>
      ) : null}
      
      <div className="flex-1 overflow-hidden">
        {isPdf && documentUrl ? (
          <Suspense fallback={
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          }>
            <PDFViewerWithHighlight
              pdfUrl={documentUrl}
              currentPage={currentPage}
              highlightText={highlightText}
              onPageChange={onPageChange}
            />
          </Suspense>
        ) : isImage && documentUrl ? (
          <div className="p-4 h-full overflow-auto">
            <img
              src={documentUrl}
              alt={fileName || 'Document'}
              className="max-w-full h-auto rounded-md"
            />
          </div>
        ) : isText && documentUrl ? (
          <div className="p-4 h-full">
            <iframe
              src={documentUrl}
              className="w-full h-full border rounded-md"
              title={fileName || 'Document'}
            />
          </div>
        ) : (
          <div className="flex items-center justify-center p-8 h-full">
            <div className="text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto" />
              <p className="mt-2 text-xs text-muted-foreground">
                Preview not available for this file type
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Use the download or open button to view the file
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}