'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Button } from '@synteraiq/design-system';
import { History, FileSpreadsheet, CheckCircle, XCircle, AlertCircle, Clock, FileText, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export interface UploadItem {
  id: string;
  fileName: string;
  size?: string;
  status: 'success' | 'failed' | 'processing' | 'partial';
  uploadedAt: string | Date;
  uploadedBy?: string;
  summary?: {
    itemsProcessed?: number;
    totalValue?: number | string;
    errors?: number;
    warnings?: number;
  };
  metadata?: Record<string, any>;
}

interface RecentUploadsProps {
  title?: string;
  description?: string;
  uploads: UploadItem[];
  maxItems?: number;
  onViewAll?: () => void;
  onUploadClick?: (upload: UploadItem) => void;
  emptyMessage?: string;
  emptyDescription?: string;
  itemLabel?: string; // e.g., "projects", "proposals", etc.
  valueLabel?: string; // e.g., "Total Budget", "Total Amount", etc.
  currencySymbol?: string;
  showUploadedBy?: boolean;
}

export function RecentUploads({
  title = "Recent Uploads",
  description = "Recent file uploads and their processing status",
  uploads,
  maxItems = 5,
  onViewAll,
  onUploadClick,
  emptyMessage = "No uploads yet",
  emptyDescription = "Upload your first file to get started",
  itemLabel = "items",
  valueLabel = "Total",
  currencySymbol = "₹",
  showUploadedBy = true
}: RecentUploadsProps) {
  
  const displayedUploads = uploads.slice(0, maxItems);

  const getStatusIcon = (status: UploadItem['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'processing':
        return <Clock className="h-4 w-4 text-blue-500 animate-pulse" />;
      case 'partial':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: UploadItem['status']) => {
    const variants: Record<UploadItem['status'], 'success' | 'destructive' | 'secondary' | 'warning'> = {
      success: 'success',
      failed: 'destructive',
      processing: 'secondary',
      partial: 'warning'
    };

    const labels: Record<UploadItem['status'], string> = {
      success: 'Success',
      failed: 'Failed',
      processing: 'Processing',
      partial: 'Partial'
    };

    return (
      <Badge variant={variants[status]} className="text-xs">
        {labels[status]}
      </Badge>
    );
  };

  const formatValue = (value: number | string | undefined) => {
    if (!value) return null;
    if (typeof value === 'string') return `${currencySymbol}${value}`;
    return `${currencySymbol}${value.toLocaleString()}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5 text-blue-600" />
          <span>{title}</span>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {displayedUploads.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileSpreadsheet className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">{emptyMessage}</p>
            <p className="text-xs mt-1">{emptyDescription}</p>
          </div>
        ) : (
          displayedUploads.map((upload) => (
            <div
              key={upload.id}
              className={`border rounded-lg p-4 transition-colors ${
                onUploadClick ? 'hover:bg-muted/30 cursor-pointer' : ''
              }`}
              onClick={() => onUploadClick?.(upload)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <FileSpreadsheet className="h-10 w-10 text-purple-600 mt-1 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-medium text-sm truncate pr-2">
                          {upload.fileName}
                        </p>
                        {upload.size && (
                          <p className="text-xs text-muted-foreground">{upload.size}</p>
                        )}
                      </div>
                      {getStatusBadge(upload.status)}
                    </div>

                    {/* Summary Stats */}
                    {upload.summary && (
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-2">
                        {upload.summary.itemsProcessed !== undefined && (
                          <span>{upload.summary.itemsProcessed} {itemLabel}</span>
                        )}
                        {upload.summary.totalValue !== undefined && (
                          <span>{valueLabel}: {formatValue(upload.summary.totalValue)}</span>
                        )}
                        {upload.summary.errors !== undefined && upload.summary.errors > 0 && (
                          <span className="text-red-600">{upload.summary.errors} errors</span>
                        )}
                        {upload.summary.warnings !== undefined && upload.summary.warnings > 0 && (
                          <span className="text-yellow-600">{upload.summary.warnings} warnings</span>
                        )}
                      </div>
                    )}

                    {/* Upload Info */}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>
                        {formatDistanceToNow(new Date(upload.uploadedAt), { addSuffix: true })}
                      </span>
                      {showUploadedBy && upload.uploadedBy && (
                        <>
                          <span>•</span>
                          <span>by {upload.uploadedBy}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center ml-2">
                  {getStatusIcon(upload.status)}
                </div>
              </div>
            </div>
          ))
        )}

        {/* View All Button */}
        {uploads.length > maxItems && onViewAll && (
          <div className="text-center pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onViewAll}
              className="gap-1"
            >
              View all {uploads.length} uploads
              <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}