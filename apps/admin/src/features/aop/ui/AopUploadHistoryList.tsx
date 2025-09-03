'use client';

import { AopUploadHistory } from '@/src/features/aop/model/types';
import { Card, Badge, DataTable, Column, Button, Pagination } from '@synteraiq/design-system';
import { FileSpreadsheet, Calendar, ChevronUp, ChevronDown } from 'lucide-react';
import { AopUploadCard } from './AopUploadCard';
import { formatDate, formatFinancialYear } from '@/src/utils/date-formatter';

interface AopUploadHistoryListProps {
  uploads: AopUploadHistory[];
  selectedUpload: AopUploadHistory | null;
  onSelectUpload: (upload: AopUploadHistory) => void;
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  isLoading?: boolean;
  viewMode?: 'table' | 'card';
}

export function AopUploadHistoryList({
  uploads,
  selectedUpload,
  onSelectUpload,
  currentPage = 1,
  totalPages = 1,
  pageSize = 5,
  totalCount = 0,
  onPageChange,
  onPageSizeChange,
  isLoading = false,
  viewMode = 'table'
}: AopUploadHistoryListProps) {

  // Define columns for the DataTable
  const columns: Column<AopUploadHistory>[] = [
    {
      key: 'fileName',
      label: 'File Name',
      render: (upload) => (
        <div className="flex items-center gap-2">
          <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
            upload.status?.toLowerCase() === 'success' || upload.status?.toLowerCase() === 'active'
              ? 'bg-green-100 dark:bg-green-900/30' 
              : upload.status?.toLowerCase() === 'partial_success'
              ? 'bg-yellow-100 dark:bg-yellow-900/30'
              : upload.status?.toLowerCase() === 'processing'
              ? 'bg-yellow-100 dark:bg-yellow-900/30'
              : 'bg-red-100 dark:bg-red-900/30'
          }`}>
            <FileSpreadsheet className={`h-4 w-4 ${
              upload.status?.toLowerCase() === 'success' || upload.status?.toLowerCase() === 'active'
                ? 'text-green-600'
                : upload.status?.toLowerCase() === 'partial_success'
                ? 'text-yellow-600'
                : upload.status?.toLowerCase() === 'processing'
                ? 'text-yellow-600'
                : 'text-red-600'
            }`} />
          </div>
          <div>
            <p className="text-sm font-medium">{upload.fileName}</p>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (upload) => {
        const statusLower = upload.status?.toLowerCase();
        const variant = 
          statusLower === 'success' || statusLower === 'active' ? 'success' :
          statusLower === 'partial_success' ? 'warning' :
          statusLower === 'processing' ? 'warning' :
          statusLower === 'failed' ? 'destructive' :
          'default';
          
        const displayText = 
          statusLower === 'success' || statusLower === 'active' ? 'Success' :
          statusLower === 'partial_success' ? 'Partial Success' :
          statusLower === 'processing' ? 'Processing' :
          statusLower === 'failed' ? 'Failed' :
          upload.status || 'Unknown';
          
        return (
          <Badge variant={variant}>
            {displayText}
          </Badge>
        );
      }
    },
    {
      key: 'fiscalYear',
      label: 'Financial Year',
      render: (upload) => (
        <div className="flex items-center gap-1">
          <Calendar className="h-3 w-3 text-muted-foreground" />
          <span className="text-sm">FY {formatFinancialYear(upload.fiscalYear)}</span>
        </div>
      )
    },
    {
      key: 'uploadedBy',
      label: 'Uploaded By',
      render: (upload) => (
        <span className="text-sm">{upload.uploadedBy}</span>
      )
    },
    {
      key: 'uploadDate',
      label: 'Upload Date',
      render: (upload) => (
        <span className="text-sm">
          {formatDate(upload.uploadDate)}
        </span>
      )
    }
  ];

  // Empty state
  if (uploads.length === 0 && !isLoading) {
    return (
      <Card className="text-center py-12 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 border-dashed">
        <FileSpreadsheet className="h-12 w-12 text-gray-300 mx-auto mb-3" />
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
          No uploads yet
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
          Start by uploading your first AOP file using the quick upload section above
        </p>
      </Card>
    );
  }

  return (
    <>
      {/* Results count */}
      {totalCount > 0 && (
        <div className="mb-3 px-1">
          <span className="text-xs text-muted-foreground">
            Showing {uploads.length} of {totalCount} uploads
          </span>
        </div>
      )}

      {/* Render based on view mode */}
      {viewMode === 'table' ? (
        <DataTable
          data={uploads}
          columns={columns}
          selectedItem={selectedUpload}
          onSelectItem={onSelectUpload}
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          emptyMessage="No upload history found"
          getItemId={(upload) => upload.id}
        />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {uploads.map((upload) => (
              <AopUploadCard
                key={upload.id}
                upload={upload}
                isSelected={selectedUpload?.id === upload.id}
                onClick={onSelectUpload}
              />
            ))}
          </div>
          
          {/* Pagination for card view */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-2 py-3 border-t">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <span className="text-xs text-muted-foreground">
                  ({totalCount} total)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange?.(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange?.(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}