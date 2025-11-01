'use client';

import React, { useState } from 'react';
import { Button } from '../shared/ui';
import { Card } from '../shared/ui';
import { Badge } from '../shared/ui';
import { FileText, Download, Eye, Copy, CheckCircle, Loader2 } from 'lucide-react';
import { cn } from '../../utils';

interface DocumentDownloadCardProps {
  documentUrl?: string;
  documentName: string;
  fileSize?: string;
  preview?: string;
  className?: string;
}

export function DocumentDownloadCard({
  documentUrl,
  documentName,
  fileSize,
  preview,
  className
}: DocumentDownloadCardProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleDownload = async () => {
    if (!documentUrl) {
      // If no URL, generate from preview content
      const blob = new Blob([preview || ''], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = documentName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      return;
    }

    setIsDownloading(true);
    try {
      // Fetch the document from the backend
      const response = await fetch(documentUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = documentName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopy = async () => {
    if (preview) {
      await navigator.clipboard.writeText(preview);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const fileExtension = documentName.split('.').pop()?.toUpperCase() || 'DOC';

  return (
    <Card className={cn("p-4 space-y-3", className)}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h4 className="text-sm font-medium">{documentName}</h4>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-xs">
                {fileExtension}
              </Badge>
              {fileSize && (
                <span className="text-xs text-muted-foreground">{fileSize}</span>
              )}
            </div>
          </div>
        </div>
        <Badge variant="outline" className="text-xs">
          <CheckCircle className="w-3 h-3 mr-1" />
          Ready
        </Badge>
      </div>

      {/* Preview Section */}
      {preview && (
        <div className="space-y-2">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="text-xs text-primary hover:underline flex items-center gap-1"
          >
            <Eye className="w-3 h-3" />
            {showPreview ? 'Hide' : 'Show'} Preview
          </button>
          
          {showPreview && (
            <div className="bg-muted/50 p-3 rounded-lg max-h-48 overflow-y-auto">
              <pre className="text-xs whitespace-pre-wrap font-mono">
                {preview.length > 500 ? `${preview.slice(0, 500)}...` : preview}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={handleDownload}
          disabled={isDownloading}
          className="flex-1"
        >
          {isDownloading ? (
            <>
              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              Downloading...
            </>
          ) : (
            <>
              <Download className="w-4 h-4 mr-1" />
              Download
            </>
          )}
        </Button>
        
        {preview && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopy}
            disabled={isCopied}
          >
            {isCopied ? (
              <>
                <CheckCircle className="w-4 h-4 mr-1" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-1" />
                Copy
              </>
            )}
          </Button>
        )}
      </div>

      {/* Info Text */}
      <p className="text-xs text-muted-foreground text-center">
        Document generated with your organization's context and data
      </p>
    </Card>
  );
}