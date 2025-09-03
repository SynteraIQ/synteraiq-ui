'use client';

import {
  Card,
  Badge,
  MetricCard
} from '@synteraiq/design-system';
import {
  AlertCircle,
  Building2,
  BarChart3,
  Activity,
  IndianRupee
} from 'lucide-react';
import { useProjectIQ } from '@/src/providers/ProjectIQContext';

export function ProjectInsightsSidebar() {
  const { projects, filteredProjects, selectedProject } = useProjectIQ();
  
  // Use filtered projects if they differ from all projects (i.e., a filter is active)
  const displayProjects = filteredProjects.length < projects.length ? filteredProjects : projects;
  const isFiltered = filteredProjects.length < projects.length;

  // Calculate insights from displayed projects data
  const totalProjects = displayProjects.length;

  // Calculate total budget - same as list page uses project.total_budget
  const totalBudget = displayProjects.reduce((total, project) => {
    const amount = project.total_budget || 0;
    const budget = typeof amount === 'string' ? parseFloat(amount) : amount;
    return total + budget;
  }, 0);



  // Format budget in Crores (values are already in Lacs, so divide by 100)
  const formatBudget = (amount: number) => {
    if (!amount || amount === 0) return '0 Cr';
    const crores = amount / 100; // Convert Lacs to Crores (100 Lacs = 1 Crore)
    // Use compact format for large numbers
    if (crores >= 1000) {
      return `${(crores / 1000).toFixed(1)}K Cr`;
    } else if (crores >= 100) {
      return `${crores.toFixed(0)} Cr`;
    }
    return `${crores.toFixed(1)} Cr`;
  };

  // Department breakdown
  const departmentBreakdown = displayProjects.reduce((acc, project) => {
    const dept = project.department_name || project.department || 'Unknown';
    if (!acc[dept]) {
      acc[dept] = { count: 0 };
    }
    acc[dept].count += 1;
    return acc;
  }, {} as Record<string, { count: number }>);


  // Department budget breakdown
  const departmentBudgets = displayProjects.reduce((acc, project) => {
    const dept = project.department_name || project.department || 'Unknown';
    const amount = project.total_budget || 0;
    const budget = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    if (!acc[dept]) {
      acc[dept] = { budget: 0, count: 0 };
    }
    acc[dept].budget += budget;
    acc[dept].count += 1;
    return acc;
  }, {} as Record<string, { budget: number; count: number }>);

  const topDepartmentsByBudget = Object.entries(departmentBudgets)
    .sort((a, b) => b[1].budget - a[1].budget)
    .slice(0, isFiltered && Object.keys(departmentBudgets).length <= 10 ? Object.keys(departmentBudgets).length : 10);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-background to-muted/10">
        <div className="flex items-center gap-2 mb-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h3 className="text-base font-semibold text-foreground">
            {isFiltered ? 'Filtered Insights' : 'Project Insights'}
          </h3>
        </div>
        <p className="text-xs text-muted-foreground">
          {isFiltered 
            ? `Showing ${displayProjects.length} of ${projects.length} projects`
            : `Financial overview for all ${totalProjects} projects`
          }
        </p>
      </div>
      
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-4">

          {/* Budget Overview */}
          <MetricCard
            title="Total Planned Budget"
            value={formatBudget(totalBudget)}
            icon={IndianRupee}
            color="info"
            subtitle={isFiltered ? `Filtered: ${displayProjects.length} projects` : 'All projects'}
            className="w-full"
          />




          {/* Top Departments by Budget */}
          <div>
            <h4 className="text-xs font-medium text-foreground mb-3 flex items-center gap-2">
              <IndianRupee className="h-4 w-4" />
              {isFiltered ? 'Budget by Department' : 'Department-wise Budget (Top 10)'}
            </h4>

            <div className="space-y-2">
              {topDepartmentsByBudget.length > 0 ? topDepartmentsByBudget.map(([dept, data], index) => (
                <div
                  key={dept}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className={`flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold text-white ${index === 0 ? 'bg-blue-600' :
                    index === 1 ? 'bg-blue-500' :
                    index === 2 ? 'bg-blue-400' :
                    index < 6 ? 'bg-gray-500' :
                      'bg-gray-400'
                    }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {dept}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {data.count} projects • {formatBudget(data.budget)}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    #{index + 1}
                  </Badge>
                </div>
              )) : (
                <div className="text-center py-4 text-muted-foreground">
                  <Building2 className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  <p className="text-xs">No departments found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}