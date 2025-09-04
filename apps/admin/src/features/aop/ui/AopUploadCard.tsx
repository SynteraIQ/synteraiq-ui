'use client';

import { AopUploadHistory } from '@/src/features/aop/model/types';
import { Card, Badge, StatusIcon, getStatusBadgeVariant, getStatusContainerClasses, getStatusIconContainerClasses, type SemanticStatus } from '@synteraiq/design-system';
import { FileSpreadsheet, Calendar, User } from 'lucide-react';
import { formatDate, formatFinancialYear, getRelativeTime } from '@/src/utils/date-formatter';

interface AopUploadCardProps {
  upload: AopUploadHistory;
  isSelected?: boolean;
  onClick: (upload: AopUploadHistory) => void;
}

export function AopUploadCard({ upload, isSelected, onClick }: AopUploadCardProps) {
  // Use new backend fields with fallback to legacy
  const semantic: SemanticStatus = upload.status_semantic || upload.statusSemantic || 'neutral';
  const statusLabel = upload.statusLabel || upload.status || 'Unknown';
  const fileName = upload.filename || upload.fileName || 'Unknown file';
  const displayName = upload.uploaded_by_name || upload.uploadedByName || upload.uploadedBy || 'Unknown';
  const fileSizeDisplay = upload.file_size_display || upload.size || '';
  const fiscalYearDisplay = upload.fiscal_year_display || upload.fiscalYearDisplay || 
                           (upload.fiscal_year ? `FY ${upload.fiscal_year}` : 
                            upload.fiscalYear ? `FY ${formatFinancialYear(upload.fiscalYear)}` : 'Unknown');
  const uploadDateDisplay = upload.uploaded_at_display || upload.uploadDateDisplay ||
                           (upload.uploaded_at ? formatDate(upload.uploaded_at) :
                            upload.uploadDate ? formatDate(upload.uploadDate) : 'Unknown');
  const relativeTime = upload.uploaded_at_relative || upload.uploadDateRelative ||
                      (upload.uploaded_at ? getRelativeTime(upload.uploaded_at) :
                       upload.uploadDate ? getRelativeTime(upload.uploadDate) : '');

  return (
    <Card
      className={`cursor-pointer transition-all ${getStatusContainerClasses(semantic)} ${
        isSelected ? 'ring-2 ring-primary' : ''
      }`}
      onClick={() => onClick(upload)}
    >
      <div className="p-4 space-y-3">
        {/* Header with status icon and badge */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${getStatusIconContainerClasses(semantic)}`}>
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium truncate">{fileName}</p>
              {fileSizeDisplay && <p className="text-xs text-muted-foreground">{fileSizeDisplay}</p>}
            </div>
          </div>
          <Badge variant={getStatusBadgeVariant(semantic)}>
            {statusLabel}
          </Badge>
        </div>

        {/* Upload details */}
        <div className="space-y-2">
          {/* Financial Year */}
          <div className="flex items-center gap-2 text-xs">
            <Calendar className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">{fiscalYearDisplay}</span>
          </div>

          {/* Uploaded by */}
          <div className="flex items-center gap-2 text-xs">
            <User className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">{displayName}</span>
          </div>

          {/* Upload time */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground" title={uploadDateDisplay}>
              {relativeTime || uploadDateDisplay}
            </span>
            <StatusIcon semantic={semantic} />
          </div>
        </div>

        {/* Stats for successful uploads */}
        {semantic === 'success' && (
          <div className="pt-2 border-t grid grid-cols-2 gap-2">
            <div>
              <p className="text-xs text-muted-foreground">Projects</p>
              <p className="text-sm font-medium">{upload.project_count || upload.projectCount || 0}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Budget</p>
              <p className="text-sm font-medium">
                {upload.total_budget_display || upload.totalBudgetDisplay || 
                 (upload.total_budget ? `₹${upload.total_budget} Cr` : 
                  upload.totalBudget ? `₹${upload.totalBudget} Cr` : 'N/A')}
              </p>
            </div>
          </div>
        )}

        {/* Summary for uploads */}
        {upload.summary && (
          <div className="pt-2 border-t">
            <p className="text-xs text-muted-foreground">{upload.summary}</p>
          </div>
        )}

        {/* Error count for failed uploads */}
        {semantic === 'error' && (upload.error_count || upload.errorCount) && (
          <div className="pt-2 border-t">
            <p className="text-xs text-red-600">
              {upload.error_count || upload.errorCount} error(s) found
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}