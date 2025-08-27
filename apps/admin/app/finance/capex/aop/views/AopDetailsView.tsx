'use client';

import { Badge, cn } from '@synteraiq/design-system';
import { 
  FileSpreadsheet, 
  Calendar, 
  User, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  Hash, 
  Clock, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Upload,
  FileText
} from 'lucide-react';
import { useAopIQ } from '../AopIQContext';

export function AopDetailsView() {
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
          
          {/* Basic Information */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">OVERVIEW</h2>
            
            <div className="space-y-5">
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">File Name</p>
                <p className="text-sm font-semibold">
                  {selectedUpload.fileName}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-x-8 gap-y-5">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Fiscal Year</p>
                  <p className="text-sm font-medium">
                    FY {selectedUpload.fiscalYear}
                  </p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Upload Date</p>
                  <p className="text-sm font-medium">
                    {selectedUpload.uploadDate ? new Date(selectedUpload.uploadDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    }) : '-'}
                  </p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Uploaded By</p>
                  <p className="text-sm font-medium">
                    {selectedUpload.uploadedBy || 'System'}
                  </p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">File Size</p>
                  <p className="text-sm font-medium">
                    {(selectedUpload as any).fileSize || '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Upload Statistics */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">STATISTICS</h2>
            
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

            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Total Rows</p>
                <p className="text-sm font-semibold">
                  {selectedUpload.totalRows || 0}
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Projects Created</p>
                <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                  {selectedUpload.projectsCreated || 0}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Projects Updated</p>
                <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {selectedUpload.projectsUpdated || 0}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Errors</p>
                <p className={cn(
                  "text-sm font-semibold",
                  errorCount > 0 ? "text-destructive" : "text-muted-foreground"
                )}>
                  {errorCount}
                </p>
              </div>
            </div>
          </div>

          {/* Processing Details */}
          {(selectedUpload as any).processingDetails && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">PROCESSING DETAILS</h2>
              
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
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">ERRORS</h2>
              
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
              <h2 className="text-xs font-semibold text-muted-foreground tracking-wider">SUMMARY</h2>
              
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

          {/* Metadata */}
          <div className="space-y-4 pt-4 border-t">
            <div className="grid grid-cols-3 gap-x-6 text-sm">
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs">Upload ID</p>
                <p className="text-xs font-mono">{selectedUpload.id || '-'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs">Version</p>
                <p className="text-xs">{selectedUpload.version || '1.0'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-muted-foreground text-xs">Type</p>
                <p className="text-xs">{(selectedUpload as any).type || 'AOP'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}