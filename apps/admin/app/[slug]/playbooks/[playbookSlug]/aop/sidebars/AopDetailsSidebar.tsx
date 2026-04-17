'use client';

import { Badge, cn, linearTokens } from '@synteraiq/design-system';
import { formatDateTimeIST, formatFinancialYear } from '@/src/features/platform/common/utils/date-formatter';
import { 
  FileSpreadsheet, 
  Calendar, 
  User, 
  AlertCircle, 
  XCircle, 
  Info, 
  Clock, 
  TrendingUp, 
  Activity,
  FileText,
  Database,
  FolderPlus,
  RefreshCw,
  AlertOctagon,
  CheckCircle2,
  FileUp
} from 'lucide-react';
import { useAopIQ } from '@/src/features/playbooks/capex/providers/AopIQContext';

interface ErrorDetail {
  row?: number;
  message?: string;
  field?: string;
}

interface ProcessingDetails {
  duration?: string;
  validationStatus?: string;
}

export function AopDetailsSidebar() {
  const { selectedUpload } = useAopIQ();

  if (!selectedUpload) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <FileSpreadsheet className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select an upload from the history to view details</p>
      </div>
    );
  }

  // Use backend semantic status
  const semantic = selectedUpload.status_semantic || selectedUpload.statusSemantic || 'neutral';
  const statusLabel = selectedUpload.statusLabel || selectedUpload.status || 'Unknown';
  
  const getStatusVariant = (semantic: string) => {
    switch (semantic) {
      case 'success':
        return 'success';
      case 'warning':
      case 'processing':
        return 'warning';
      case 'error':
        return 'destructive';
      case 'info':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  // Parse errors if they exist
  const hasErrors = (selectedUpload.error_details?.length || selectedUpload.errors?.length || 0) > 0;
  const errorCount = selectedUpload.error_count || selectedUpload.errorCount || selectedUpload.error_details?.length || selectedUpload.errors?.length || 0;
  const errorDetails = selectedUpload.error_details || selectedUpload.errors || [];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-foreground">AOP Upload</h1>
          <Badge 
            variant={getStatusVariant(semantic)}
            className="text-xs"
          >
            {statusLabel}
          </Badge>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-6 py-6 space-y-8">
          
          {/* Upload Information Card */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FileUp className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-semibold text-foreground tracking-wider uppercase">Upload Information</h2>
            </div>
            
            <div className="bg-muted/30 rounded-lg p-4">
              {/* File Name as Title */}
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border/50">
                <FileText className="h-4 w-4 text-primary" />
                <p className="text-sm font-semibold text-foreground">
                  {selectedUpload.filename || selectedUpload.fileName}
                </p>
              </div>
              
              {/* Two columns grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">Financial Year</p>
                    <p className="text-sm font-medium">
                      {selectedUpload.fiscal_year_display || selectedUpload.fiscalYearDisplay || 
                       (selectedUpload.fiscal_year ? `FY ${selectedUpload.fiscal_year}` : 
                        selectedUpload.fiscalYear ? `FY ${formatFinancialYear(selectedUpload.fiscalYear)}` : 'Unknown')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">Uploaded time (IST)</p>
                    <p className="text-sm font-medium">
                      {(() => {
                        const raw =
                          selectedUpload.uploaded_at ||
                          selectedUpload.uploadDate ||
                          selectedUpload.uploadedAt;
                        if (raw) {
                          return formatDateTimeIST(raw);
                        }
                        return (
                          selectedUpload.uploaded_at_display ||
                          selectedUpload.uploadDateDisplay ||
                          'Unknown'
                        );
                      })()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 col-span-2">
                  <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">Uploaded By</p>
                    <p className="text-sm font-medium">
                      {selectedUpload.uploaded_by_name || selectedUpload.uploadedByName || selectedUpload.uploadedBy || 'System'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Processing Statistics */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-semibold text-foreground tracking-wider uppercase">Processing Statistics</h2>
            </div>
            
            {/* Success Rate */}
            {(selectedUpload.success_rate !== undefined || selectedUpload.successRate !== undefined) && (
              <>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-muted-foreground">Success Rate</p>
                    <p className="text-sm font-semibold">
                      {selectedUpload.success_rate_display || 
                       `${(selectedUpload.success_rate || selectedUpload.successRate || 0).toFixed(1)}%`}
                    </p>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-2">
                    <div 
                      className={cn(
                        "h-2 rounded-full transition-all",
                        (selectedUpload.success_rate || selectedUpload.successRate || 0) === 100 ? "bg-green-500" :
                        (selectedUpload.success_rate || selectedUpload.successRate || 0) >= 75 ? "bg-blue-500" :
                        (selectedUpload.success_rate || selectedUpload.successRate || 0) >= 50 ? "bg-yellow-500" :
                        "bg-red-500"
                      )}
                      style={{ 
                        width: `${selectedUpload.success_rate || selectedUpload.successRate || 0}%` 
                      }}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div className={linearTokens.sidebar.metricCard.base}>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Total</span>
                <p className="text-xl font-semibold text-foreground mt-1">
                  {selectedUpload.project_count || selectedUpload.projectCount || 0}
                </p>
              </div>
              
              <div className={linearTokens.sidebar.metricCard.base}>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Created</span>
                <p className="text-xl font-semibold text-foreground mt-1">
                  {selectedUpload.projects_created || selectedUpload.projectsCreated || 0}
                </p>
              </div>

              <div className={linearTokens.sidebar.metricCard.base}>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Updated</span>
                <p className="text-xl font-semibold text-foreground mt-1">
                  {selectedUpload.projects_updated || selectedUpload.projectsUpdated || 0}
                </p>
              </div>

              <div className={linearTokens.sidebar.metricCard.base}>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Errors</span>
                <p className={cn(
                  "text-xl font-semibold mt-1",
                  errorCount > 0 ? "text-destructive" : "text-muted-foreground"
                )}>
                  {errorCount}
                </p>
              </div>
            </div>
          </div>

          {/* Processing Details */}
          {(selectedUpload as { processingDetails?: ProcessingDetails }).processingDetails && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-semibold text-foreground tracking-wider uppercase">Processing Details</h2>
              </div>

              <div className="space-y-3">
                {(selectedUpload as { processingDetails?: ProcessingDetails }).processingDetails?.duration && (
                  <div className="grid grid-cols-2 gap-x-8">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Processing Time</p>
                      <p className="text-sm font-medium">
                        {(selectedUpload as { processingDetails?: ProcessingDetails }).processingDetails?.duration}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Validation Status</p>
                      <p className="text-sm font-medium">
                        {(selectedUpload as { processingDetails?: ProcessingDetails }).processingDetails?.validationStatus || 'Completed'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Error Details */}
          {hasErrors && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">Error Details</h2>
              
              <div className="space-y-2">
                {errorDetails?.slice(0, 5).map((error: ErrorDetail | string, index: number) => (
                  <div key={index} className={linearTokens.sidebar.infoCard.container}>
                    <div className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground mb-1">
                          Row {typeof error === 'object' ? error.row || index + 1 : index + 1}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {typeof error === 'object' ? error.message || '' : error}
                        </p>
                        {typeof error === 'object' && error.field && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Field: {error.field}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {errorDetails && errorDetails.length > 5 && (
                  <p className="text-xs text-muted-foreground text-center">
                    +{errorDetails.length - 5} more errors
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Summary Statistics */}
          {(selectedUpload.summary || selectedUpload.total_budget_display) && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-semibold text-foreground tracking-wider uppercase">Summary</h2>
              </div>
              
              {selectedUpload.summary && (
                <p className="text-sm text-muted-foreground">{selectedUpload.summary}</p>
              )}
              
              <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                {(selectedUpload.total_budget_display || selectedUpload.totalBudgetDisplay) && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Total Budget</p>
                    <p className="text-sm font-semibold">
                      {selectedUpload.total_budget_display || selectedUpload.totalBudgetDisplay}
                    </p>
                  </div>
                )}
                
                {(selectedUpload.processing_time_display || selectedUpload.processing_time) && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Processing Time</p>
                    <p className="text-sm font-medium">
                      {selectedUpload.processing_time_display || 
                       `${selectedUpload.processing_time || selectedUpload.processingTime || 0}s`}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}