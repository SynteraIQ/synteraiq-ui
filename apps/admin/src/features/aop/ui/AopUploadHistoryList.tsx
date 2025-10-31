'use client';

import { AopUploadHistory } from '@/src/features/aop/model/types';
import { Badge, Button, getStatusBadgeVariant, getStatusIconContainerClasses, type SemanticStatus, linearTokens } from '@synteraiq/design-system';
import { FileSpreadsheet, Calendar, Info } from 'lucide-react';
import { formatDate, formatFinancialYear } from '@/src/utils/date-formatter';
import React, { useState, useMemo } from 'react';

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
}

export function AopUploadHistoryList({
  uploads = [],
  selectedUpload,
  onSelectUpload,
  isLoading = false,
}: AopUploadHistoryListProps) {
  // Infinite scroll state (Linear-style)
  const [itemsToShow, setItemsToShow] = useState<number>(50);
  
  // Filter state
  const [timeFilter, setTimeFilter] = useState<string>('30');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Client-side filtering
  const filteredUploads = useMemo(() => {
    let filtered = uploads;
    
    // Time filter
    if (timeFilter !== 'all') {
      const daysAgo = parseInt(timeFilter);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - daysAgo);
      filtered = filtered.filter(u => {
        if (!u.uploaded_at) return true;
        // Parse DD/MM/YYYY format
        let uploadDate = new Date();
        const parts = u.uploaded_at.split('/');
        if (parts.length === 3) {
          uploadDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
        }
        return uploadDate >= cutoff;
      });
    }
    
    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(u => u.status === statusFilter);
    }
    
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(u =>
        u.filename?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.fileName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.uploaded_by_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.uploadedByName?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filtered;
  }, [uploads, timeFilter, statusFilter, searchQuery]);
  
  // Infinite scroll
  const displayedUploads = useMemo(() => {
    return filteredUploads.slice(0, itemsToShow);
  }, [filteredUploads, itemsToShow]);
  
  const hasMore = displayedUploads.length < filteredUploads.length;
  const totalCount = uploads.length;
  const totalFilteredCount = filteredUploads.length;
  
  // Reset scroll when filters change
  const resetScroll = () => setItemsToShow(50);
  
  // Extract unique values
  const uniqueStatuses = useMemo(() => {
    return Array.from(new Set(uploads.map(u => u.status))).filter(Boolean);
  }, [uploads]);
  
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
        const uploadDateDisplay = upload.uploaded_at_display || upload.uploadDateDisplay ||
          (upload.uploaded_at ? formatDate(upload.uploaded_at) :
            upload.uploadDate ? formatDate(upload.uploadDate) : 'Unknown');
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
            {totalFilteredCount === totalCount 
              ? `${totalCount} uploads` 
              : `Showing ${totalFilteredCount} of ${totalCount} uploads`}
            {(statusFilter || timeFilter !== '30' || searchQuery) && (
              <span className="text-primary ml-1">
                • {[statusFilter, timeFilter !== '30' ? true : null, searchQuery ? true : null].filter(Boolean).length} filter(s) active
              </span>
            )}
          </p>
        </div>
        
        {/* Right: Filters */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors w-48"
          />
          
          {/* Time Filter */}
          <select
            value={timeFilter}
            onChange={(e) => { setTimeFilter(e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="all">All time</option>
          </select>
          
          {/* Status Filter */}
          <select
            value={statusFilter || 'all'}
            onChange={(e) => { setStatusFilter(e.target.value === 'all' ? null : e.target.value); resetScroll(); }}
            className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <option value="all">All Status</option>
            {uniqueStatuses.map((status) => (
              <option key={status} value={status}>{formatStatus(status)}</option>
            ))}
          </select>
          
          {/* Clear Button */}
          {(statusFilter || timeFilter !== '30' || searchQuery) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTimeFilter('30');
                setStatusFilter(null);
                setSearchQuery('');
                resetScroll();
              }}
              className="h-8 text-xs"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Upload History Table */}
      {filteredUploads.length === 0 ? (
        <div className="p-16 text-center">
          <FileSpreadsheet className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className={`${linearTokens.text.body.primary} mb-2`}>
            {searchQuery || statusFilter ? 'No uploads match your filters' : 'No uploads yet'}
          </h3>
          <p className={linearTokens.text.body.secondary}>
            {searchQuery || statusFilter 
              ? 'Try adjusting your filters' 
              : 'Upload your first AOP file to get started'}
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
          
          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center py-4">
              <Button
                variant="outline"
                onClick={() => setItemsToShow(prev => prev + 50)}
                className="h-9 text-sm"
              >
                Load more ({filteredUploads.length - displayedUploads.length} remaining)
              </Button>
            </div>
          )}
          
          {/* Summary */}
          <div className="flex justify-center">
            <span className={linearTokens.text.body.small}>
              Showing {displayedUploads.length} of {totalFilteredCount} uploads
            </span>
          </div>
        </div>
      )}
    </div>
  );
}