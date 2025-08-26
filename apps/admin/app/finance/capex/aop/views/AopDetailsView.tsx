'use client';

import { Card, Badge } from '@synteraiq/design-system';
import { FileSpreadsheet, Calendar, User, AlertCircle, CheckCircle, XCircle, AlertTriangle, Info, Hash, Clock, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { useAopIQ } from '../AopIQContext';

export function AopDetailsView() {
  const { selectedUpload } = useAopIQ();

  if (!selectedUpload) {
    return (
      <div className="p-6 text-center">
        <FileSpreadsheet className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
          No Upload Selected
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Select an upload from the history to view details
        </p>
      </div>
    );
  }

  // Parse errors if they exist
  const hasErrors = selectedUpload.errors && selectedUpload.errors.length > 0;
  const errorCount = selectedUpload.errors?.length || 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
            selectedUpload.status === 'active' 
              ? 'bg-green-100 dark:bg-green-900/20' 
              : selectedUpload.status === 'partial_success'
              ? 'bg-yellow-100 dark:bg-yellow-900/20'
              : selectedUpload.status === 'processing'
              ? 'bg-yellow-100 dark:bg-yellow-900/20'
              : 'bg-red-100 dark:bg-red-900/20'
          }`}>
            <FileSpreadsheet className={`h-5 w-5 ${
              selectedUpload.status === 'active'
                ? 'text-green-600'
                : selectedUpload.status === 'partial_success'
                ? 'text-yellow-600'
                : selectedUpload.status === 'processing'
                ? 'text-yellow-600'
                : 'text-red-600'
            }`} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              {selectedUpload.fileName}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge 
                variant={selectedUpload.status === 'active' ? 'success' : 
                        selectedUpload.status === 'partial_success' ? 'warning' :
                        selectedUpload.status === 'processing' ? 'warning' : 
                        'destructive'}
                className="text-xs"
              >
                {selectedUpload.status === 'active' ? 'Success' :
                 selectedUpload.status === 'partial_success' ? `Partial (${selectedUpload.successRate?.toFixed(0) ?? ''}%)` :
                 selectedUpload.status === 'processing' ? 'Processing' :
                 'Failed'}
              </Badge>
              <span className="text-xs text-gray-500">FY {selectedUpload.fiscalYear}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Statistics Summary */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
          <Activity className="h-4 w-4" />
          Upload Statistics
        </h4>
        
        {/* Success Rate if available */}
        {selectedUpload.successRate !== undefined && (
          <Card className={`p-3 mb-3 border-l-4 ${
            selectedUpload.successRate === 100 ? 'border-l-green-500 bg-green-50 dark:bg-green-900/10' :
            selectedUpload.successRate >= 75 ? 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/10' :
            selectedUpload.successRate >= 50 ? 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/10' :
            'border-l-red-500 bg-red-50 dark:bg-red-900/10'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {selectedUpload.successRate === 100 ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : selectedUpload.successRate >= 50 ? (
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-red-600" />
                )}
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Success Rate
                </span>
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                {selectedUpload.successRate.toFixed(1)}%
              </span>
            </div>
          </Card>
        )}
        
        {/* Main Statistics Grid */}
        <div className="grid grid-cols-2 gap-2 mb-2">
          {/* Total Rows */}
          <Card className="p-3 border-0 bg-gray-50 dark:bg-gray-800/50">
            <div className="flex items-center gap-2">
              <Hash className="h-4 w-4 text-gray-500" />
              <div className="flex-1">
                <p className="text-xs text-gray-600 dark:text-gray-400">Total Rows</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {selectedUpload.totalRows}
                </p>
              </div>
            </div>
          </Card>

          {/* Projects Created */}
          <Card className="p-3 border-0 bg-green-50 dark:bg-green-900/10">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <div className="flex-1">
                <p className="text-xs text-green-600 dark:text-green-500">Created</p>
                <p className="text-lg font-semibold text-green-700 dark:text-green-400">
                  {selectedUpload.projectsCreated}
                </p>
              </div>
            </div>
          </Card>

          {/* Projects Updated */}
          <Card className="p-3 border-0 bg-blue-50 dark:bg-blue-900/10">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-600" />
              <div className="flex-1">
                <p className="text-xs text-blue-600 dark:text-blue-500">Updated</p>
                <p className="text-lg font-semibold text-blue-700 dark:text-blue-400">
                  {selectedUpload.projectsUpdated}
                </p>
              </div>
            </div>
          </Card>

          {/* Failed or Skipped */}
          <Card className="p-3 border-0 bg-red-50 dark:bg-red-900/10">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-600" />
              <div className="flex-1">
                <p className="text-xs text-red-600 dark:text-red-500">Failed</p>
                <p className="text-lg font-semibold text-red-700 dark:text-red-400">
                  {selectedUpload.projectsFailed ?? selectedUpload.totalFailed ?? selectedUpload.projectsSkipped}
                </p>
              </div>
            </div>
          </Card>
        </div>
        
        {/* Summary Stats Bar */}
        {(selectedUpload.totalSuccessful !== undefined || selectedUpload.totalFailed !== undefined) && (
          <div className="flex items-center gap-4 p-2 bg-gray-100 dark:bg-gray-800 rounded-lg mt-2">
            {selectedUpload.totalSuccessful !== undefined && (
              <div className="flex items-center gap-1 text-xs">
                <CheckCircle className="h-3 w-3 text-green-600" />
                <span className="text-gray-600 dark:text-gray-400">Successful:</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {selectedUpload.totalSuccessful}
                </span>
              </div>
            )}
            {selectedUpload.totalFailed !== undefined && (
              <div className="flex items-center gap-1 text-xs">
                <XCircle className="h-3 w-3 text-red-600" />
                <span className="text-gray-600 dark:text-gray-400">Failed:</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {selectedUpload.totalFailed}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* File Information */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">
          File Information
        </h4>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between py-1.5">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Uploaded</span>
            </div>
            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
              {new Date(selectedUpload.uploadDate).toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5">
            <div className="flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Uploaded By</span>
            </div>
            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
              User
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-xs text-gray-600 dark:text-gray-400">File Size</span>
            </div>
            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
              {selectedUpload.size}
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5">
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Processing Time</span>
            </div>
            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
              {selectedUpload.processingTime ? `${(selectedUpload.processingTime / 1000).toFixed(2)}s` : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Errors Section */}
      {hasErrors && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-500" />
              Validation Errors
            </h4>
            <Badge variant="destructive" className="text-xs">
              {selectedUpload.errorCount ?? errorCount} {(selectedUpload.errorCount ?? errorCount) === 1 ? 'error' : 'errors'}
              {selectedUpload.errorCount && selectedUpload.errorCount > (selectedUpload.errors?.length || 0) && (
                <span className="ml-1">(showing {selectedUpload.errors?.length})</span>
              )}
            </Badge>
          </div>
          
          <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10 p-3">
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {selectedUpload.errors?.map((error, index) => (
                <div 
                  key={index} 
                  className="flex items-start gap-2 p-2 bg-white dark:bg-gray-800 rounded border border-red-200 dark:border-red-800"
                >
                  <AlertCircle className="h-3.5 w-3.5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-900 dark:text-gray-100 break-words">
                      {error}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Success Message */}
      {!hasErrors && selectedUpload.status === 'active' && (
        <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-green-800 dark:text-green-300">
                Upload Successful
              </p>
              <p className="text-xs text-green-700 dark:text-green-400 mt-1">
                All {selectedUpload.projectCount} projects were processed successfully.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Version Note */}
      {selectedUpload.versionNote && (
        <div>
          <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
            Notes
          </h4>
          <Card className="border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-3">
            <p className="text-xs text-gray-700 dark:text-gray-300">
              {selectedUpload.versionNote}
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}