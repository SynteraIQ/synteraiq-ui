'use client';

import { Card, Badge } from '@synteraiq/design-system';
import { FileSpreadsheet, Calendar, User, AlertCircle, CheckCircle, XCircle, AlertTriangle, Info, Hash, Clock } from 'lucide-react';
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
              : selectedUpload.status === 'processing'
              ? 'bg-yellow-100 dark:bg-yellow-900/20'
              : 'bg-red-100 dark:bg-red-900/20'
          }`}>
            <FileSpreadsheet className={`h-5 w-5 ${
              selectedUpload.status === 'active'
                ? 'text-green-600'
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
                        selectedUpload.status === 'processing' ? 'warning' : 
                        'destructive'}
                className="text-xs"
              >
                {selectedUpload.status === 'active' ? 'Success' :
                 selectedUpload.status === 'processing' ? 'Processing' :
                 'Failed'}
              </Badge>
              <span className="text-xs text-gray-500">FY {selectedUpload.fiscalYear}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Processing Summary */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="p-3 border-0 bg-green-50 dark:bg-green-900/10">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <div>
              <p className="text-lg font-semibold text-green-700 dark:text-green-400">
                {selectedUpload.projectsCreated}
              </p>
              <p className="text-xs text-green-600 dark:text-green-500">Created</p>
            </div>
          </div>
        </Card>

        <Card className="p-3 border-0 bg-blue-50 dark:bg-blue-900/10">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-blue-600" />
            <div>
              <p className="text-lg font-semibold text-blue-700 dark:text-blue-400">
                {selectedUpload.projectsUpdated}
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-500">Updated</p>
            </div>
          </div>
        </Card>

        <Card className="p-3 border-0 bg-amber-50 dark:bg-amber-900/10">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <div>
              <p className="text-lg font-semibold text-amber-700 dark:text-amber-400">
                {selectedUpload.projectsSkipped}
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-500">Skipped</p>
            </div>
          </div>
        </Card>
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
              <Hash className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Total Rows</span>
            </div>
            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
              {selectedUpload.totalRows}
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
              {errorCount} {errorCount === 1 ? 'error' : 'errors'}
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