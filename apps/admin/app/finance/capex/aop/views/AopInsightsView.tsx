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
  FileText,
  IndianRupee
} from 'lucide-react';
import { useAopIQ } from '../AopIQContext';
import { useFetchProjects } from '@/src/features/projects/api/useFetchProjects';

export function AopInsightsView() {
  const { uploadHistory, selectedUpload } = useAopIQ();
  const { data: projects } = useFetchProjects();

  // Calculate insights
  const totalUploads = uploadHistory?.length || 0;
  const totalProjects = uploadHistory?.reduce((sum, u) => sum + (u.projectCount || 0), 0) || 0;
  const avgProjectsPerUpload = totalUploads > 0 ? Math.round(totalProjects / totalUploads) : 0;
  const successfulUploads = uploadHistory?.filter(u => u.status === 'active').length || 0;
  const failedUploads = uploadHistory?.filter(u => u.status === 'failed').length || 0;
  const successRate = totalUploads > 0 ? Math.round((successfulUploads / totalUploads) * 100) : 0;
  const recentUploads = uploadHistory?.slice(0, 3) || [];

  // Calculate total budget from projects (values are already in Lacs)
  const totalBudget = (projects || []).reduce((total, project) => {
    let budget = 0;
    if (project.planned) {
      budget = typeof project.planned === 'string' ? parseFloat(project.planned) : project.planned || 0;
    } else if (project.total_budget) {
      budget = typeof project.total_budget === 'string' ? parseFloat(project.total_budget) : project.total_budget || 0;
    }
    return total + budget;
  }, 0);

  // Format budget in Crores (values are already in Lacs, so divide by 100)
  const formatBudget = (amount: number) => {
    if (!amount || amount === 0) return '₹0 Cr';
    const crores = amount / 100; // Convert Lacs to Crores
    // Use compact format for large numbers
    if (crores >= 1000) {
      return `₹${(crores / 1000).toFixed(1)}K Cr`;
    } else if (crores >= 100) {
      return `₹${crores.toFixed(0)} Cr`;
    }
    return `₹${crores.toFixed(1)} Cr`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Total Budget - Full Width at Top */}
      <MetricCard
        title="Total Budget"
        value={formatBudget(totalBudget)}
        icon={IndianRupee}
        color="info"
        subtitle="Combined budget"
        className="w-full"
      />

      {/* Uploads Grid */}
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          title="Total Uploads"
          value={totalUploads}
          icon={Upload}
          color="default"
          subtitle="All uploads"
        />
        <MetricCard
          title="Successful Uploads"
          value={successfulUploads}
          icon={CheckCircle}
          color="success"
          subtitle={`${successRate}% success rate`}
          trend={successRate > 80 ? { value: successRate, isPositive: true } : undefined}
        />
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          title="Total Projects"
          value={totalProjects}
          icon={FileText}
          color="info"
          subtitle="Active projects"
        />
        <MetricCard
          title="Average Projects"
          value={avgProjectsPerUpload}
          icon={Activity}
          color="warning"
          subtitle="Per upload"
        />
      </div>

      {/* Failed Uploads - Only show if there are any */}
      {failedUploads > 0 && (
        <MetricCard
          title="Failed Uploads"
          value={failedUploads}
          icon={AlertCircle}
          color="danger"
          subtitle="Requires attention"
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