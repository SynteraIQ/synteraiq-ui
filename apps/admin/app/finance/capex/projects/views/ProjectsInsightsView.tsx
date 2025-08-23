'use client';

import { Card, Badge } from '@synteraiq/design-system';
import { Activity, FolderOpen, DollarSign } from 'lucide-react';
import { useProjectsIQ } from '../ProjectsIQContext';

export function ProjectsInsightsView() {
  const { projects, filterMetadata } = useProjectsIQ();

  // Calculate insights
  const totalProjects = projects?.length || 0;
  const totalBudget = projects?.reduce((sum, p) => sum + (p.total_budget || 0), 0) || 0;
  const approvedProjects = projects?.filter(p => p.status === 'Approved')?.length || 0;
  const pendingProjects = projects?.filter(p => p.status === 'Pending')?.length || 0;
  
  const departmentStats = filterMetadata?.departments?.map((dept: string) => {
    const deptProjects = projects?.filter(p => p.department === dept) || [];
    return {
      name: dept,
      count: deptProjects.length,
      budget: deptProjects.reduce((sum, p) => sum + (p.total_budget || 0), 0)
    };
  }).sort((a: any, b: any) => b.count - a.count).slice(0, 3) || [];

  const formatBudget = (amount: number) => {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(1)}Cr`;
    } else if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${(amount / 1000).toFixed(0)}K`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Summary Stats */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
          Projects Overview
        </h3>
        
        <div className="grid grid-cols-2 gap-3">
          <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/10">
            <div className="p-3">
              <div className="flex items-center justify-between">
                <FolderOpen className="h-4 w-4 text-blue-600" />
                <span className="text-xs text-blue-600 font-medium">Active</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-2">
                {totalProjects}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Total Projects</p>
            </div>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-800/10">
            <div className="p-3">
              <div className="flex items-center justify-between">
                <DollarSign className="h-4 w-4 text-green-600" />
                <span className="text-xs text-green-600 font-medium">Budget</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-2">
                {formatBudget(totalBudget)}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Total Budget</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Status Distribution */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
          Status Distribution
        </h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Approved
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Ready for execution
                </p>
              </div>
            </div>
            <Badge variant="success" className="text-xs">
              {approvedProjects}
            </Badge>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-yellow-500" />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Pending
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Awaiting approval
                </p>
              </div>
            </div>
            <Badge variant="warning" className="text-xs">
              {pendingProjects}
            </Badge>
          </div>
        </div>
      </div>

      {/* Department Leaders */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
          Top Departments
        </h3>
        
        <div className="space-y-2">
          {departmentStats.map((dept: any, index: number) => (
            <div 
              key={dept.name}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <div className={`text-xs font-bold w-5 ${
                index === 0 ? 'text-yellow-600' :
                index === 1 ? 'text-gray-500' :
                'text-orange-600'
              }`}>
                #{index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                  {dept.name}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {dept.count} projects • {formatBudget(dept.budget)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="mt-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <div className="flex gap-3">
          <Activity className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
              Project Health
            </p>
            <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
              {Math.round((approvedProjects / totalProjects) * 100)}% approval rate across all projects
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}