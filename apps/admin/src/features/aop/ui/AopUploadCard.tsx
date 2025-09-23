'use client';

import { AopUploadHistory } from '@/src/features/aop/model/types';
import { Card, Badge, getStatusBadgeVariant, getStatusContainerClasses, getStatusIconContainerClasses, type SemanticStatus } from '@synteraiq/design-system';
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
      className={`cursor-pointer transition-all ${getStatusContainerClasses(semantic)} ${isSelected ? 'ring-2 ring-primary' : ''
        }`}
      onClick={() => onClick(upload)}
    >
      <div className="p-4 space-y-3">
        {/* Header with status icon and badge */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className={`h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getStatusIconContainerClasses(semantic)}`}>
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{fileName}</p>
              {fileSizeDisplay && <p className="text-xs text-muted-foreground truncate">{fileSizeDisplay}</p>}
            </div>
          </div>
          <Badge variant={getStatusBadgeVariant(semantic)} className="flex-shrink-0">
            {statusLabel}
          </Badge>
        </div>

        {/* Upload details */}
        <div className="space-y-2">
          {/* Financial Year */}
          <div className="flex items-center gap-2 text-xs min-w-0">
            <Calendar className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            <span className="text-muted-foreground truncate">{fiscalYearDisplay}</span>
          </div>

          {/* Uploaded by */}
          <div className="flex items-center gap-2 text-xs min-w-0">
            <User className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            <span className="text-muted-foreground truncate">{displayName}</span>
          </div>

          {/* Upload Date with relative time */}
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{uploadDateDisplay}</span>
            {relativeTime && (
              <span className="text-xs text-muted-foreground opacity-75">{relativeTime}</span>
            )}
          </div>

          {/* Additional info - Stats for successful uploads */}
          {semantic === 'success' && (
            <div className=" grid grid-cols-2 gap-2">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Projects</p>
                <p className="text-sm font-medium truncate">{upload.project_count || upload.projectCount || 0}</p>
              </div>

            </div>
          )}

          {/* Summary for uploads */}
          {upload.summary && (
            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground line-clamp-2" title={upload.summary}>{upload.summary}</p>
            </div>
          )}

          {/* Error count for failed uploads */}
          {semantic === 'error' && (upload.error_count || upload.errorCount) && (
            <div className="pt-2 border-t">
              <p className="text-xs text-red-600 truncate">
                {upload.error_count || upload.errorCount} error(s) found
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}