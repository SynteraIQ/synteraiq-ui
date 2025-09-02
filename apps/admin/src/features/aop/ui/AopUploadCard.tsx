'use client';

import { AopUploadHistory } from '@/src/features/aop/model/types';
import { Card, Badge } from '@synteraiq/design-system';
import { FileSpreadsheet, Calendar, User, CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';
import { formatDate, formatFinancialYear, getRelativeTime } from '@/src/utils/date-formatter';

interface AopUploadCardProps {
  upload: AopUploadHistory;
  isSelected?: boolean;
  onClick: (upload: AopUploadHistory) => void;
}

export function AopUploadCard({ upload, isSelected, onClick }: AopUploadCardProps) {
  const getStatusColor = () => {
    switch (upload.status) {
      case 'active':
        return 'border-green-200 bg-green-50/50 hover:bg-green-50 dark:border-green-800 dark:bg-green-950/20 dark:hover:bg-green-950/40';
      case 'partial_success':
        return 'border-yellow-200 bg-yellow-50/50 hover:bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/20 dark:hover:bg-yellow-950/40';
      case 'processing':
        return 'border-blue-200 bg-blue-50/50 hover:bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20 dark:hover:bg-blue-950/40';
      case 'failed':
        return 'border-red-200 bg-red-50/50 hover:bg-red-50 dark:border-red-800 dark:bg-red-950/20 dark:hover:bg-red-950/40';
      default:
        return 'hover:bg-muted/50';
    }
  };

  const getStatusIcon = () => {
    switch (upload.status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'partial_success':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'processing':
        return <Clock className="h-4 w-4 text-blue-600" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <FileSpreadsheet className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadgeVariant = () => {
    switch (upload.status) {
      case 'active':
        return 'success';
      case 'partial_success':
        return 'warning';
      case 'processing':
        return 'secondary';
      case 'failed':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = () => {
    switch (upload.status) {
      case 'active':
        return 'Success';
      case 'partial_success':
        return 'Partial Success';
      case 'processing':
        return 'Processing';
      case 'failed':
        return 'Failed';
      default:
        return upload.status;
    }
  };

  return (
    <Card
      className={`cursor-pointer transition-all ${getStatusColor()} ${
        isSelected ? 'ring-2 ring-primary' : ''
      }`}
      onClick={() => onClick(upload)}
    >
      <div className="p-4 space-y-3">
        {/* Header with status icon and badge */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
              upload.status === 'active' 
                ? 'bg-green-100 dark:bg-green-900/30' 
                : upload.status === 'partial_success'
                ? 'bg-yellow-100 dark:bg-yellow-900/30'
                : upload.status === 'processing'
                ? 'bg-blue-100 dark:bg-blue-900/30'
                : 'bg-red-100 dark:bg-red-900/30'
            }`}>
              <FileSpreadsheet className={`h-5 w-5 ${
                upload.status === 'active'
                  ? 'text-green-600'
                  : upload.status === 'partial_success'
                  ? 'text-yellow-600'
                  : upload.status === 'processing'
                  ? 'text-blue-600'
                  : 'text-red-600'
              }`} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium truncate">{upload.fileName}</p>
              <p className="text-xs text-muted-foreground">{upload.size}</p>
            </div>
          </div>
          <Badge variant={getStatusBadgeVariant() as any}>
            {getStatusLabel()}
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
            <span className="text-muted-foreground">{upload.uploadedBy}</span>
          </div>

          {/* Upload time */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground" title={formatDate(upload.uploadDate)}>
              {getRelativeTime(upload.uploadDate)}
            </span>
            {getStatusIcon()}
          </div>
        </div>

        {/* Stats for successful uploads */}
        {upload.status === 'active' && upload.summary && (
          <div className="pt-2 border-t grid grid-cols-2 gap-2">
            <div>
              <p className="text-xs text-muted-foreground">Projects</p>
              <p className="text-sm font-medium">{upload.summary.projectsLoaded || 0}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Budget</p>
              <p className="text-sm font-medium">₹{upload.summary.totalBudget || 0} Cr</p>
            </div>
          </div>
        )}

        {/* Error count for failed uploads */}
        {upload.status === 'failed' && upload.summary?.errors && (
          <div className="pt-2 border-t">
            <p className="text-xs text-red-600">
              {upload.summary.errors} error(s) found
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}