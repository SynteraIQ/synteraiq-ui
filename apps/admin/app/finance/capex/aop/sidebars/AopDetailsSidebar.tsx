'use client';

import { Badge, cn } from '@synteraiq/design-system';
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
import { useAopIQ } from '@/src/providers/AopIQContext';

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

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'active':
      case 'success':
        return 'success';
      case 'partial_success':
      case 'processing':
        return 'warning';
      case 'failed':
      case 'error':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Success';
      case 'partial_success':
        return `Partial (${selectedUpload.successRate?.toFixed(0) ?? ''}%)`;
      case 'processing':
        return 'Processing';
      case 'failed':
        return 'Failed';
      default:
        return status;
    }
  };

  // Parse errors if they exist
  const hasErrors = selectedUpload.errors && selectedUpload.errors.length > 0;
  const errorCount = selectedUpload.errors?.length || 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-foreground">AOP Upload</h1>
          <Badge 
            variant={getStatusVariant(selectedUpload.status)}
            className="text-xs"
          >
            {getStatusLabel(selectedUpload.status)}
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
                  {selectedUpload.fileName}
                </p>
              </div>
              
              {/* Two columns grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">Fiscal Year</p>
                    <p className="text-sm font-medium">
                      FY {selectedUpload.fiscalYear}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">Upload Date</p>
                    <p className="text-sm font-medium">
                      {selectedUpload.uploadDate ? new Date(selectedUpload.uploadDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      }) : '-'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 col-span-2">
                  <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">Uploaded By</p>
                    <p className="text-sm font-medium">
                      {selectedUpload.uploadedBy || 'System'}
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
            {selectedUpload.successRate !== undefined && (
              <>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-muted-foreground">Success Rate</p>
                    <p className="text-sm font-semibold">
                      {selectedUpload.successRate.toFixed(1)}%
                    </p>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-2">
                    <div 
                      className={cn(
                        "h-2 rounded-full transition-all",
                        selectedUpload.successRate === 100 ? "bg-green-500" :
                        selectedUpload.successRate >= 75 ? "bg-blue-500" :
                        selectedUpload.successRate >= 50 ? "bg-yellow-500" :
                        "bg-red-500"
                      )}
                      style={{ 
                        width: `${selectedUpload.successRate}%` 
                      }}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/30 rounded-lg p-3 flex items-start gap-3">
                <div className="p-2 bg-background rounded">
                  <Database className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground mb-1">Total Rows</p>
                  <p className="text-lg font-semibold">
                    {selectedUpload.totalRows || 0}
                  </p>
                </div>
              </div>
              
              <div className="bg-green-500/10 dark:bg-green-500/20 rounded-lg p-3 flex items-start gap-3">
                <div className="p-2 bg-green-500/20 rounded">
                  <FolderPlus className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground mb-1">Created</p>
                  <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                    {selectedUpload.projectsCreated || 0}
                  </p>
                </div>
              </div>

              <div className="bg-blue-500/10 dark:bg-blue-500/20 rounded-lg p-3 flex items-start gap-3">
                <div className="p-2 bg-blue-500/20 rounded">
                  <RefreshCw className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground mb-1">Updated</p>
                  <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                    {selectedUpload.projectsUpdated || 0}
                  </p>
                </div>
              </div>

              <div className={cn(
                "rounded-lg p-3 flex items-start gap-3",
                errorCount > 0 ? "bg-destructive/10" : "bg-muted/30"
              )}>
                <div className={cn(
                  "p-2 rounded",
                  errorCount > 0 ? "bg-destructive/20" : "bg-background"
                )}>
                  {errorCount > 0 ? (
                    <AlertOctagon className="h-4 w-4 text-destructive" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground mb-1">Errors</p>
                  <p className={cn(
                    "text-lg font-semibold",
                    errorCount > 0 ? "text-destructive" : "text-muted-foreground"
                  )}>
                    {errorCount}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Processing Details */}
          {(selectedUpload as any).processingDetails && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-semibold text-foreground tracking-wider uppercase">Processing Details</h2>
              </div>
              
              <div className="space-y-3">
                {(selectedUpload as any).processingDetails.duration && (
                  <div className="grid grid-cols-2 gap-x-8">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Processing Time</p>
                      <p className="text-sm font-medium">
                        {(selectedUpload as any).processingDetails.duration}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Validation Status</p>
                      <p className="text-sm font-medium">
                        {(selectedUpload as any).processingDetails.validationStatus || 'Completed'}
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
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <h2 className="text-xs font-semibold text-foreground tracking-wider uppercase">Error Details</h2>
              </div>
              
              <div className="space-y-2">
                {selectedUpload.errors?.slice(0, 5).map((error: any, index) => (
                  <div key={index} className="p-3 bg-destructive/10 rounded-lg">
                    <div className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 text-destructive mt-0.5" />
                      <div className="flex-1">
                        <p className="text-xs font-medium text-destructive mb-1">
                          Row {error?.row || index + 1}
                        </p>
                        <p className="text-sm text-foreground/80">
                          {error?.message || error}
                        </p>
                        {error?.field && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Field: {error?.field}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {selectedUpload.errors && selectedUpload.errors.length > 5 && (
                  <p className="text-xs text-muted-foreground text-center">
                    And {selectedUpload.errors!.length - 5} more errors...
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Summary Statistics */}
          {(selectedUpload as any).summary && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-semibold text-foreground tracking-wider uppercase">Summary</h2>
              </div>
              
              <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                {(selectedUpload as any).summary.totalBudget && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Total Budget</p>
                    <p className="text-sm font-semibold">
                      ₹{((selectedUpload as any).summary.totalBudget / 100000).toFixed(1)}L
                    </p>
                  </div>
                )}
                
                {(selectedUpload as any).summary.departmentCount && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Departments</p>
                    <p className="text-sm font-medium">
                      {(selectedUpload as any).summary.departmentCount}
                    </p>
                  </div>
                )}
                
                {(selectedUpload as any).summary.categoryBreakdown && (
                  <>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">CAPEX Projects</p>
                      <p className="text-sm font-medium">
                        {(selectedUpload as any).summary.categoryBreakdown.capex || 0}
                      </p>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">OPEX Projects</p>
                      <p className="text-sm font-medium">
                        {(selectedUpload as any).summary.categoryBreakdown.opex || 0}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}