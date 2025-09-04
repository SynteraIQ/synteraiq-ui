'use client';

import {
  Badge,
  MetricCard
} from '@synteraiq/design-system';
import {
  TrendingUp,
  Activity,
  AlertCircle,
  CheckCircle,
  Upload,
  FileText
} from 'lucide-react';
import { useAopIQ } from '@/src/providers/AopIQContext';

export function AopInsightsSidebar() {
  const { uploadHistory, paginatedUploads, selectedUpload, totalCount } = useAopIQ();

  // Calculate insights from current page results (dynamic with search)
  const totalUploadsOnPage = paginatedUploads?.length || 0;
  const successfulUploads = paginatedUploads?.filter(u => {
    const semantic = u.status_semantic || u.statusSemantic;
    return semantic === 'success' || u.status === 'SUCCESS' || u.status === 'success' || u.status === 'active';
  }).length || 0;
  const failedUploads = paginatedUploads?.filter(u => {
    const semantic = u.status_semantic || u.statusSemantic;
    return semantic === 'error' || u.status === 'FAILED' || u.status === 'failed';
  }).length || 0;
  const successRate = totalUploadsOnPage > 0 ? Math.round((successfulUploads / totalUploadsOnPage) * 100) : 0;
  const recentUploads = paginatedUploads?.slice(0, 3) || [];
  
  // Total count from backend (includes all search results across pages)
  const totalUploads = totalCount || 0;

  // Total budget calculation removed - it was misleading as it only showed budget from current page
  // If budget insights are needed, they should come from a dedicated backend endpoint
  // that calculates actual AOP project totals, not upload metadata

  return (
    <div className="p-6 space-y-6">
      {/* Uploads Grid */}
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          title="Total Uploads"
          value={totalUploads}
          icon={Upload}
          color="default"
          subtitle="Across all results"
        />
        <MetricCard
          title="Successful Uploads"
          value={successfulUploads}
          icon={CheckCircle}
          color="success"
          subtitle={`${successRate}% on current page`}
          trend={successRate > 80 ? { value: successRate, isPositive: true } : undefined}
        />
      </div>

      {/* Failed Uploads - Only show if there are any */}
      {failedUploads > 0 && (
        <MetricCard
          title="Failed Uploads"
          value={failedUploads}
          icon={AlertCircle}
          color="danger"
          subtitle="On current page"
          className="w-full"
        />
      )}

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
            
              </div>
            </div>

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
                (upload.status_semantic || upload.statusSemantic) === 'success' ? 'bg-green-500' :
                  (upload.status_semantic || upload.statusSemantic) === 'processing' ? 'bg-yellow-500' :
                    (upload.status_semantic || upload.statusSemantic) === 'error' ? 'bg-red-500' :
                      'bg-gray-400'
                }`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                  {upload.filename || upload.fileName}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {upload.project_count || upload.projectCount || 0} projects • {upload.uploaded_at_relative || upload.uploadDateRelative || upload.uploaded_at_display || upload.uploadDateDisplay || upload.uploadDate}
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