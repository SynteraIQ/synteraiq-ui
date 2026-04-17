'use client';

import { AopUploadHistory } from '@/src/features/playbooks/capex/aop/model/types';
import { Badge, Button, getStatusBadgeVariant, getStatusIconContainerClasses, type SemanticStatus, linearTokens, Pagination } from '@synteraiq/design-system';
import { FileSpreadsheet, Calendar, Info } from 'lucide-react';
import { formatDateTimeIST, formatFinancialYear } from '@/src/features/platform/common/utils/date-formatter';
import React, { useState, useMemo, useCallback } from 'react';

// Column type definition
interface Column<T> {
  key: string;
  label: string;
  width?: string;
  className?: string;
  render: (item: T) => React.ReactNode;
}

interface AopUploadHistoryListProps {
  uploads?: AopUploadHistory[];
  selectedUpload: AopUploadHistory | null;
  onSelectUpload: (upload: AopUploadHistory) => void;
  isLoading?: boolean;
  // Backend-driven pagination props (optional - if provided, use backend pagination)
  totalCount?: number;
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export function AopUploadHistoryList({
  uploads = [],
  selectedUpload,
  onSelectUpload,
  isLoading = false,
  // Backend pagination props
  totalCount: propTotalCount,
  currentPage: propCurrentPage,
  totalPages: propTotalPages,
  pageSize: propPageSize,
  onPageChange: propOnPageChange,
  onPageSizeChange: propOnPageSizeChange,
}: AopUploadHistoryListProps) {
  // Ensure uploads is always an array
  const safeUploads = Array.isArray(uploads) ? uploads : [];

  // Determine if using backend-driven pagination (props provided)
  const isBackendPagination = propOnPageChange !== undefined && propOnPageSizeChange !== undefined;

  // Local pagination state (fallback when backend pagination not provided)
  const [localCurrentPage, setLocalCurrentPage] = useState(1);
  const [localPageSize, setLocalPageSize] = useState(10);

  // Use backend props if provided, otherwise use local state
  const currentPage = isBackendPagination ? (propCurrentPage ?? 1) : localCurrentPage;
  const pageSize = isBackendPagination ? (propPageSize ?? 10) : localPageSize;
  const totalCount = isBackendPagination ? (propTotalCount ?? safeUploads.length) : safeUploads.length;
  const totalPages = isBackendPagination ? (propTotalPages ?? 1) : Math.ceil(totalCount / pageSize);

  // For backend pagination, uploads are already paginated; for local, slice them
  const displayedUploads = useMemo(() => {
    if (isBackendPagination) {
      return safeUploads; // Already paginated from backend
    }
    // Client-side pagination
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return safeUploads.slice(startIndex, endIndex);
  }, [safeUploads, currentPage, pageSize, isBackendPagination]);

  const handlePageChange = useCallback((page: number) => {
    if (isBackendPagination && propOnPageChange) {
      propOnPageChange(page);
    } else {
      setLocalCurrentPage(page);
    }
  }, [isBackendPagination, propOnPageChange]);

  const handlePageSizeChange = useCallback((size: number) => {
    if (isBackendPagination && propOnPageSizeChange) {
      propOnPageSizeChange(size);
    } else {
      setLocalPageSize(size);
      setLocalCurrentPage(1); // Reset to first page when changing page size
    }
  }, [isBackendPagination, propOnPageSizeChange]);
  
  // Format status for display
  const formatStatus = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const columns: Column<AopUploadHistory>[] = [
    {
      key: 'fileName',
      label: 'File',
      width: '300px',
      render: (upload: AopUploadHistory) => {
        const semantic: SemanticStatus = upload.status_semantic || upload.statusSemantic || 'neutral';
        const fileName = upload.filename || upload.fileName || 'Unknown file';
        return (
          <div className="flex items-center gap-2">
            <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${getStatusIconContainerClasses(semantic)}`}>
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <p className="text-sm font-medium">{fileName}</p>
          </div>
        );
      }
    },
    {
      key: 'status',
      label: 'Status',
      width: '120px',
      render: (upload: AopUploadHistory) => {
        const semantic: SemanticStatus = upload.status_semantic || upload.statusSemantic || 'neutral';
        const statusLabel = upload.statusLabel || upload.status || 'Unknown';
        return (
          <Badge variant={getStatusBadgeVariant(semantic)}>
            {statusLabel}
          </Badge>
        );
      }
    },
    {
      key: 'fiscalYear',
      label: 'FY',
      width: '120px',
      render: (upload: AopUploadHistory) => {
        const fiscalYearDisplay = upload.fiscal_year_display || upload.fiscalYearDisplay ||
          (upload.fiscal_year ? `FY ${upload.fiscal_year}` :
            upload.fiscalYear ? `FY ${formatFinancialYear(upload.fiscalYear)}` : 'Unknown');
        return (
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3 text-muted-foreground" />
            <span className="text-sm">{fiscalYearDisplay}</span>
          </div>
        );
      }
    },
    {
      key: 'uploadedBy',
      label: 'Uploaded By',
      width: '160px',
      render: (upload: AopUploadHistory) => {
        const uploadedByName = upload.uploaded_by_name || upload.uploadedByName || upload.uploadedBy || 'Unknown';
        return <span className="text-sm">{uploadedByName}</span>;
      }
    },
    {
      key: 'uploadDate',
      label: 'Date',
      width: '160px',
      render: (upload: AopUploadHistory) => {
        const raw = upload.uploaded_at || upload.uploadDate || upload.uploadedAt;
        const uploadDateDisplay = raw
          ? formatDateTimeIST(raw)
          : upload.uploaded_at_display || upload.uploadDateDisplay || 'Unknown';
        const relativeTime = upload.uploaded_at_relative || upload.uploadDateRelative;

        return (
          <div className="flex flex-col">
            <span className="text-sm">{uploadDateDisplay}</span>
            {relativeTime && (
              <span className="text-xs text-muted-foreground">{relativeTime}</span>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <div className="space-y-3">
      {/* Top Filter Bar (Linear-style) */}
      <div className="flex items-center justify-between gap-3">
        {/* Left: Info + count */}
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
          <p className={linearTokens.text.body.small}>
            {totalCount} uploads
          </p>
        </div>
        
        {/* Right: Stats */}
        <div className="flex items-center gap-2">
          {/* Removed filter UI - filtering now handled by backend */}
        </div>
      </div>

      {/* Upload History Table */}
      {safeUploads.length === 0 ? (
        <div className="p-16 text-center">
          <FileSpreadsheet className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className={`${linearTokens.text.body.primary} mb-2`}>
            No uploads yet
          </h3>
          <p className={linearTokens.text.body.secondary}>
            Upload your first AOP file to get started
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Table */}
          <div className="border border-border/40 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border/40">
                <tr>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '300px'}}>File</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '120px'}}>Status</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '120px'}}>FY</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '160px'}}>Uploaded By</th>
                  <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '160px'}}>Date</th>
                </tr>
              </thead>
              <tbody>
                {displayedUploads.map((upload) => (
                  <tr 
                    key={upload.id}
                    onClick={() => onSelectUpload(upload)}
                    className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors ${
                      selectedUpload?.id === upload.id ? 'bg-muted/50' : ''
                    }`}
                  >
                    <td className="px-4 py-3">{columns[0]?.render?.(upload)}</td>
                    <td className="px-4 py-3">{columns[1]?.render?.(upload)}</td>
                    <td className="px-4 py-3">{columns[2]?.render?.(upload)}</td>
                    <td className="px-4 py-3">{columns[3]?.render?.(upload)}</td>
                    <td className="px-4 py-3">{columns[4]?.render?.(upload)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Footer */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalCount={totalCount}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      )}
    </div>
  );
}