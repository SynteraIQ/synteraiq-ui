'use client';

import { useEffect, useState } from 'react';
import { FileText, Download, ExternalLink, Loader2 } from 'lucide-react';
import { Button, Skeleton } from '@synteraiq/design-system';
import { authStorage } from '@/src/features/auth/utils/auth-storage';

interface DocumentViewerProps {
  documentId: string;
  fileName?: string;
  fileUrl?: string;
}

export function DocumentViewer({ documentId, fileName, fileUrl }: DocumentViewerProps) {
  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDocumentUrl = async () => {
      try {
        setIsLoading(true);
        
        // If fileUrl is provided directly, use it
        if (fileUrl) {
          setDocumentUrl(fileUrl);
          setIsLoading(false);
          return;
        }

        // Otherwise fetch the document file URL from the API
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const apiUrl = `${baseUrl}/knowledge/documents/${documentId}/file`;
        
        // Get auth token
        const token = authStorage.getAccessToken();
        
        if (token) {
          // Fetch the file with authentication and convert to blob URL
          fetch(apiUrl, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })
          .then(async response => {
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
            return response.blob();
          })
          .then(blob => {
            // Create a blob URL for the file
            const blobUrl = URL.createObjectURL(blob);
            setDocumentUrl(blobUrl);
            setIsLoading(false);
          })
          .catch(err => {
            console.error('Failed to fetch document file:', err);
            setError(err.message || 'Failed to load document');
            setIsLoading(false);
          });
        } else {
          // No token available
          setError('Please sign in to view documents');
          setIsLoading(false);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load document');
        setIsLoading(false);
      }
    };

    fetchDocumentUrl();
  }, [documentId, fileUrl]);

  const getFileType = (fileName: string | undefined) => {
    if (!fileName) return 'pdf'; // Default to PDF
    const extension = fileName.split('.').pop()?.toLowerCase();
    return extension;
  };

  const downloadFile = async () => {
    if (!documentId) return;
    
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const apiUrl = `${baseUrl}/knowledge/documents/${documentId}/file`;
    const token = authStorage.getAccessToken();
    
    if (!token) {
      setError('Please sign in to download documents');
      return;
    }
    
    try {
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to download file');
      }
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      // Create a temporary link and trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || `document-${documentId}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      // Clean up the blob URL
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download file:', err);
      setError('Failed to download file');
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex flex-col border">
        <div className="border-b bg-muted/30 px-0 py-3">
          <h3 className="text-sm font-semibold text-foreground px-4">Document Preview</h3>
        </div>
        <div className="flex items-center justify-center p-8 flex-1">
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
      <div className="h-full flex flex-col border">
        <div className="border-b bg-muted/30 px-0 py-3">
          <h3 className="text-sm font-semibold text-foreground px-4">Document Preview</h3>
        </div>
        <div className="flex items-center justify-center p-8 flex-1">
          <div className="text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto" />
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

  return (
    <div className="h-full flex flex-col border">
      <div className="border-b bg-muted/30 px-0 py-3">
        <div className="flex items-center justify-between px-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Document Preview</h3>
            {fileName && (
              <p className="text-xs text-muted-foreground mt-0.5">{fileName}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              onClick={downloadFile}
              size="sm"
              variant="outline"
              className="h-7 text-xs"
            >
              <Download className="h-3 w-3 mr-1" />
              Download
            </Button>
            {documentUrl && (
              <Button
                onClick={() => window.open(documentUrl, '_blank')}
                size="sm"
                variant="outline"
                className="h-7 text-xs"
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Open
              </Button>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden">
        {isPdf && documentUrl ? (
          <iframe
            src={documentUrl}
            className="w-full h-full border-0"
            title={fileName || 'Document'}
          />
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