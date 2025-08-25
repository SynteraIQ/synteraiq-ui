'use client';

import { Card, Badge } from '@synteraiq/design-system';
import { TrendingUp, TrendingDown, Activity, Target, AlertCircle, CheckCircle } from 'lucide-react';
import { useAopIQ } from '../AopIQContext';

export function AopInsightsView() {
  const { uploadHistory, selectedUpload } = useAopIQ();

  // Calculate insights
  const totalUploads = uploadHistory?.length || 0;
  const totalProjects = uploadHistory?.reduce((sum, u) => sum + (u.projectCount || 0), 0) || 0;
  const avgProjectsPerUpload = totalUploads > 0 ? Math.round(totalProjects / totalUploads) : 0;
  const successfulUploads = uploadHistory?.filter(u => u.status === 'active').length || 0;
  const failedUploads = uploadHistory?.filter(u => u.status === 'failed').length || 0;
  const successRate = totalUploads > 0 ? Math.round((successfulUploads / totalUploads) * 100) : 0;
  const recentUploads = uploadHistory?.slice(0, 3) || [];

  return (
    <div className="p-6 space-y-6">
      {/* Summary Stats */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
          AOP Overview
        </h3>
        
        <div className="grid grid-cols-2 gap-3">
          <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/10">
            <div className="p-3">
              <div className="flex items-center justify-between">
                <Activity className="h-4 w-4 text-blue-600" />
                <Badge variant="secondary" className="text-xs px-1 py-0">Total</Badge>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-2">
                {totalUploads}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Uploads</p>
            </div>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-900/20 dark:to-purple-800/10">
            <div className="p-3">
              <div className="flex items-center justify-between">
                <Target className="h-4 w-4 text-purple-600" />
                <Badge variant="secondary" className="text-xs px-1 py-0">Active</Badge>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-2">
                {totalProjects}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Projects</p>
            </div>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-800/10">
            <div className="p-3">
              <div className="flex items-center justify-between">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <Badge variant="success" className="text-xs px-1 py-0">{successRate}%</Badge>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-2">
                {successfulUploads}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Successful</p>
            </div>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10">
            <div className="p-3">
              <div className="flex items-center justify-between">
                <TrendingUp className="h-4 w-4 text-amber-600" />
                <Badge variant="warning" className="text-xs px-1 py-0">Avg</Badge>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-2">
                {avgProjectsPerUpload}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Projects/Upload</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Trends */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
          Recent Trends
        </h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Upload Frequency
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {avgProjectsPerUpload} projects per upload avg
                </p>
              </div>
            </div>
            <Badge variant="success" className="text-xs">
              +12%
            </Badge>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Processing Speed
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Avg 2.3 minutes per file
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="text-xs">
              Stable
            </Badge>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
          Recent Activity
        </h3>
        
        <div className="space-y-2">
          {recentUploads.map((upload, index) => (
            <div 
              key={index}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <div className={`h-2 w-2 rounded-full ${
                upload.status === 'active' ? 'bg-green-500' :
                upload.status === 'processing' ? 'bg-yellow-500' :
                upload.status === 'failed' ? 'bg-red-500' :
                'bg-gray-400'
              }`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                  {upload.fileName}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {upload.projectCount} projects • {upload.uploadDate}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tips */}
      {selectedUpload && (
        <div className="mt-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <div className="flex gap-3">
            <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Quick Tip
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                You can schedule recurring uploads to automate your AOP data imports
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}