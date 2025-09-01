'use client';

import { AopUploadHistory } from '@/src/features/aop/model/types';
import { Card, Badge, DataTable, Column, Button } from '@synteraiq/design-system';
import { FileSpreadsheet, Calendar, ChevronUp, ChevronDown } from 'lucide-react';
import { useState } from 'react';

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
  isLoading = false
}: AopUploadHistoryListProps) {
  const [expandedView, setExpandedView] = useState(false);

  // Define columns for the DataTable
  const columns: Column<AopUploadHistory>[] = [
    {
      key: 'fileName',
      label: 'File Name',
      render: (upload) => (
        <div className="flex items-center gap-2">
          <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
            upload.status === 'active' 
              ? 'bg-green-100 dark:bg-green-900/30' 
              : upload.status === 'partial_success'
              ? 'bg-yellow-100 dark:bg-yellow-900/30'
              : upload.status === 'processing'
              ? 'bg-yellow-100 dark:bg-yellow-900/30'
              : 'bg-red-100 dark:bg-red-900/30'
          }`}>
            <FileSpreadsheet className={`h-4 w-4 ${
              upload.status === 'active'
                ? 'text-green-600'
                : upload.status === 'partial_success'
                ? 'text-yellow-600'
                : upload.status === 'processing'
                ? 'text-yellow-600'
                : 'text-red-600'
            }`} />
          </div>
          <div>
            <p className="text-sm font-medium">{upload.fileName}</p>
            <p className="text-xs text-muted-foreground">{upload.size}</p>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (upload) => (
        <Badge 
          variant={
            upload.status === 'active' ? 'success' :
            upload.status === 'partial_success' ? 'warning' :
            upload.status === 'processing' ? 'warning' :
            'destructive'
          }
        >
          {upload.status === 'active' ? 'Success' :
           upload.status === 'partial_success' ? `${upload.successRate?.toFixed(0) ?? 'Partial'}%` :
           upload.status === 'processing' ? 'Processing' :
           'Failed'}
        </Badge>
      )
    },
    {
      key: 'fiscalYear',
      label: 'Fiscal Year',
      render: (upload) => (
        <span className="text-sm">FY {upload.fiscalYear}</span>
      )
    },
    {
      key: 'uploadDate',
      label: 'Upload Date',
      render: (upload) => (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {new Date(upload.uploadDate).toLocaleDateString()}
        </div>
      )
    },
    {
      key: 'projects',
      label: 'Projects',
      render: (upload) => (
        <div className="space-y-1">
          <div className="text-sm font-medium">
            {upload.projectCount} total
          </div>
          <div className="flex gap-2">
            {upload.projectsCreated > 0 && (
              <Badge variant="outline" className="text-xs px-1.5 py-0 text-green-600 border-green-200">
                +{upload.projectsCreated}
              </Badge>
            )}
            {upload.projectsUpdated > 0 && (
              <Badge variant="outline" className="text-xs px-1.5 py-0 text-blue-600 border-blue-200">
                ↻{upload.projectsUpdated}
              </Badge>
            )}
          </div>
        </div>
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

  // Compact card view for mobile or when collapsed
  if (!expandedView) {
    return (
      <>
        <div className="grid gap-2 mb-4">
          {uploads.map((upload, index) => (
            <Card
              key={upload.id || index}
              onClick={() => onSelectUpload(upload)}
              className={`p-3 cursor-pointer transition-all border-l-4 ${
                selectedUpload?.id === upload.id
                  ? 'border-l-purple-500 bg-purple-50 dark:bg-purple-900/20 shadow-md ring-2 ring-purple-200 dark:ring-purple-800'
                  : upload.status === 'active'
                  ? 'border-l-green-500 hover:bg-gray-50 dark:hover:bg-gray-800 hover:shadow-md'
                  : upload.status === 'partial_success'
                  ? 'border-l-yellow-500 hover:bg-gray-50 dark:hover:bg-gray-800 hover:shadow-md'
                  : upload.status === 'processing'
                  ? 'border-l-yellow-500 hover:bg-gray-50 dark:hover:bg-gray-800 hover:shadow-md'
                  : 'border-l-red-500 hover:bg-gray-50 dark:hover:bg-gray-800 hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                    upload.status === 'active' 
                      ? 'bg-green-100 dark:bg-green-900/30' 
                      : upload.status === 'partial_success'
                      ? 'bg-yellow-100 dark:bg-yellow-900/30'
                      : upload.status === 'processing'
                      ? 'bg-yellow-100 dark:bg-yellow-900/30'
                      : 'bg-red-100 dark:bg-red-900/30'
                  }`}>
                    <FileSpreadsheet className={`h-5 w-5 ${
                      upload.status === 'active'
                        ? 'text-green-600'
                        : upload.status === 'partial_success'
                        ? 'text-yellow-600'
                        : upload.status === 'processing'
                        ? 'text-yellow-600'
                        : 'text-red-600'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {upload.fileName}
                      </p>
                      <Badge 
                        variant={
                          upload.status === 'active' ? 'success' :
                          upload.status === 'partial_success' ? 'warning' :
                          upload.status === 'processing' ? 'warning' :
                          'secondary'
                        }
                        className="text-xs px-1.5 py-0"
                      >
                        {upload.status === 'active' ? 'Success' :
                         upload.status === 'partial_success' ? `${upload.successRate?.toFixed(0) ?? 'Partial'}%` :
                         upload.status === 'processing' ? 'Processing' :
                         'Failed'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(upload.uploadDate).toLocaleDateString()}
                      </span>
                      <span>FY {upload.fiscalYear}</span>
                      <span>{upload.size}</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {upload.projectCount} projects
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex flex-col items-end gap-1">
                    {upload.projectsCreated > 0 && (
                      <Badge variant="outline" className="text-xs px-1.5 py-0 text-green-600 border-green-200">
                        +{upload.projectsCreated} new
                      </Badge>
                    )}
                    {upload.projectsUpdated > 0 && (
                      <Badge variant="outline" className="text-xs px-1.5 py-0 text-blue-600 border-blue-200">
                        {upload.projectsUpdated} updated
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Pagination Controls */}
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

        {/* Toggle to table view */}
        <div className="flex justify-center mt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpandedView(true)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            <ChevronDown className="h-3.5 w-3.5 mr-1.5" />
            Switch to Table View
          </Button>
        </div>
      </>
    );
  }

  // Expanded table view
  return (
    <>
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
        emptyMessage="No uploads found"
        getItemId={(upload) => upload.id}
      />
      
      {/* Toggle back to card view */}
      <div className="flex justify-center mt-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpandedView(false)}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          <ChevronUp className="h-3.5 w-3.5 mr-1.5" />
          Switch to Card View
        </Button>
      </div>
    </>
  );
}