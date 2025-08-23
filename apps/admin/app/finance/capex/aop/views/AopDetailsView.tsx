'use client';

import { Card, Badge, Button } from '@synteraiq/design-system';
import { FileSpreadsheet, Download, Eye, Calendar, User, DollarSign } from 'lucide-react';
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

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
            <FileSpreadsheet className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              {selectedUpload.fileName}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Uploaded {selectedUpload.uploadDate}
            </p>
          </div>
        </div>
        <Badge 
          variant={selectedUpload.status === 'active' ? 'success' : 
                  selectedUpload.status === 'processing' ? 'warning' : 
                  selectedUpload.status === 'failed' ? 'destructive' : 'default'}
        >
          {selectedUpload.status}
        </Badge>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-0 bg-gray-50 dark:bg-gray-800/50">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-4 w-4 text-gray-500" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Budget</p>
            </div>
            <p className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {selectedUpload.totalBudget}
            </p>
          </div>
        </Card>

        <Card className="border-0 bg-gray-50 dark:bg-gray-800/50">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <FileSpreadsheet className="h-4 w-4 text-gray-500" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Projects</p>
            </div>
            <p className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {selectedUpload.projectCount}
            </p>
          </div>
        </Card>
      </div>

      {/* Upload Information */}
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
          Upload Information
        </h4>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Upload Date</span>
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {selectedUpload.uploadDate}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Uploaded By</span>
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {selectedUpload.uploadedBy || 'System'}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">File Size</span>
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {selectedUpload.size || '2.4 MB'}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4">
        <Button className="flex-1">
          <Eye className="h-4 w-4 mr-1" />
          View Details
        </Button>
        <Button variant="outline" className="flex-1">
          <Download className="h-4 w-4 mr-1" />
          Download
        </Button>
      </div>
    </div>
  );
}