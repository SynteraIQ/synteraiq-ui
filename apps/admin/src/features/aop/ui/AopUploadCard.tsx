'use client';

import { AopUploadHistory } from '@/src/features/aop/model/types';
import { Card, Badge, StatusIcon, getStatusBadgeVariant, getStatusContainerClasses, getStatusIconContainerClasses, type SemanticStatus } from '@synteraiq/design-system';
import { FileSpreadsheet, Calendar, User } from 'lucide-react';
import { formatDate, formatFinancialYear, getRelativeTime } from '@/src/utils/date-formatter';
import { mapBackendStatusToSemantic, mapBackendStatusToLabel } from '../utils/status-mapper';

interface AopUploadCardProps {
  upload: AopUploadHistory;
  isSelected?: boolean;
  onClick: (upload: AopUploadHistory) => void;
}

export function AopUploadCard({ upload, isSelected, onClick }: AopUploadCardProps) {
  // Temporary mapping until backend provides statusSemantic and statusLabel
  const semantic: SemanticStatus = upload.statusSemantic || mapBackendStatusToSemantic(upload.status);
  const statusLabel = upload.statusLabel || mapBackendStatusToLabel(upload.status);
  const displayName = upload.uploadedByName || upload.uploadedBy;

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
              <p className="text-sm font-medium truncate">{upload.fileName}</p>
              <p className="text-xs text-muted-foreground">{upload.size}</p>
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
            <span className="text-muted-foreground">FY {formatFinancialYear(upload.fiscalYear)}</span>
          </div>

          {/* Uploaded by */}
          <div className="flex items-center gap-2 text-xs">
            <User className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">{displayName}</span>
          </div>

          {/* Upload time */}
          <div className="flex items-center justify-between text-xs">
            {/* TODO: Backend should provide formatted date and relative time */}
            <span className="text-muted-foreground" title={formatDate(upload.uploadDate)}>
              {getRelativeTime(upload.uploadDate)}
            </span>
            <StatusIcon semantic={semantic} />
          </div>
        </div>

        {/* Stats for successful uploads */}
        {semantic === 'success' && (
          <div className="pt-2 border-t grid grid-cols-2 gap-2">
            <div>
              <p className="text-xs text-muted-foreground">Projects</p>
              <p className="text-sm font-medium">{upload.projectCount || 0}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Budget</p>
              <p className="text-sm font-medium">₹{upload.totalBudget || '0'} Cr</p>
            </div>
          </div>
        )}

        {/* Error count for failed uploads */}
        {semantic === 'error' && upload.projectsFailed && upload.projectsFailed > 0 && (
          <div className="pt-2 border-t">
            <p className="text-xs text-red-600">
              {upload.projectsFailed} error(s) found
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}