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
  const { projects, selectedProject } = useProjectIQ();

  // Calculate insights from projects data
  const totalProjects = projects.length;

  // Calculate total budget - sum all project budgets (values are already in Lacs)
  const totalBudget = projects.reduce((total, project) => {
    // Use planned field (new) or total_budget field (legacy) - both in Lacs
    let budget = 0;

    if (project.planned) {
      // Convert to number (it's already in Lacs)
      budget = typeof project.planned === 'string' ? parseFloat(project.planned) : project.planned || 0;
    } else if (project.total_budget) {
      // Fallback to legacy field
      budget = typeof project.total_budget === 'string' ? parseFloat(project.total_budget) : project.total_budget || 0;
    }

    return total + budget;
  }, 0);

  // Budget utilization
  const totalActuals = projects.reduce((total, project) => {
    const actuals = typeof project.total_actuals === 'string' ? 
      parseFloat(project.total_actuals) : project.total_actuals || 0;
    return total + actuals;
  }, 0);

  const budgetUtilization = totalBudget > 0 ? 
    ((totalActuals / totalBudget) * 100).toFixed(1) : '0';

  // Project type breakdown
  const capexProjects = projects.filter(p => 
    p.type?.toLowerCase() === 'capex'
  ).length;
  
  const opexProjects = projects.filter(p => 
    p.type?.toLowerCase() === 'opex'
  ).length;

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
  const departmentBreakdown = projects.reduce((acc, project) => {
    const dept = project.department_name || project.department || 'Unknown';
    if (!acc[dept]) {
      acc[dept] = { count: 0 };
    }
    acc[dept].count += 1;
    return acc;
  }, {} as Record<string, { count: number }>);


  // Department budget breakdown
  const departmentBudgets = projects.reduce((acc, project) => {
    const dept = project.department_name || project.department || 'Unknown';
    const budget = typeof project.planned === 'string' ? 
      parseFloat(project.planned) : project.planned || 0;
    
    if (!acc[dept]) {
      acc[dept] = { budget: 0, count: 0 };
    }
    acc[dept].budget += budget;
    acc[dept].count += 1;
    return acc;
  }, {} as Record<string, { budget: number; count: number }>);

  const topDepartmentsByBudget = Object.entries(departmentBudgets)
    .sort((a, b) => b[1].budget - a[1].budget)
    .slice(0, 3);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-background to-muted/10">
        <div className="flex items-center gap-2 mb-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h3 className="text-base font-semibold text-foreground">
            Project Insights
          </h3>
        </div>
        <p className="text-xs text-muted-foreground">
          Overview and analytics for all {totalProjects} projects
        </p>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-4">

          {/* Budget Overview - 2 Column Grid */}
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              title="Total Budget"
              value={formatBudget(totalBudget)}
              icon={IndianRupee}
              color="info"
              subtitle="All projects"
            />
            <MetricCard
              title="Utilization"
              value={`${budgetUtilization}%`}
              icon={Activity}
              color={parseFloat(budgetUtilization) > 80 ? "warning" : "success"}
              subtitle="Actual/Budget"
            />
          </div>

          {/* Project Type Distribution */}
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              title="CAPEX"
              value={capexProjects}
              icon={Building2}
              color="primary"
              subtitle="Capital expenditure"
            />
            <MetricCard
              title="OPEX"
              value={opexProjects}
              icon={Activity}
              color="secondary"
              subtitle="Operating expense"
            />
          </div>

          {/* Top Departments by Budget */}
          <div>
            <h4 className="text-xs font-medium text-foreground mb-3 flex items-center gap-2">
              <IndianRupee className="h-4 w-4" />
              Top Departments by Budget
            </h4>

            <div className="space-y-2">
              {topDepartmentsByBudget.length > 0 ? topDepartmentsByBudget.map(([dept, data], index) => (
                <div
                  key={dept}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className={`flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold text-white ${index === 0 ? 'bg-yellow-500' :
                    index === 1 ? 'bg-gray-400' :
                      'bg-orange-600'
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

          {/* Budget Distribution by Type */}
          <div>
            <h4 className="text-xs font-medium text-foreground mb-3 flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Budget Breakdown
            </h4>

            <div className="space-y-3">
              {/* Budget by Type */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>By Type</span>
                  <span>{formatBudget(totalBudget)}</span>
                </div>
                <div className="w-full bg-muted/50 rounded-full h-3 flex overflow-hidden">
                  {capexProjects > 0 && (
                    <div 
                      className="bg-primary h-full transition-all"
                      style={{ width: `${(capexProjects / totalProjects) * 100}%` }}
                      title={`CAPEX: ${capexProjects} projects`}
                    />
                  )}
                  {opexProjects > 0 && (
                    <div 
                      className="bg-orange-500 h-full transition-all"
                      style={{ width: `${(opexProjects / totalProjects) * 100}%` }}
                      title={`OPEX: ${opexProjects} projects`}
                    />
                  )}
                  {(totalProjects - capexProjects - opexProjects) > 0 && (
                    <div 
                      className="bg-gray-400 h-full transition-all"
                      style={{ width: `${((totalProjects - capexProjects - opexProjects) / totalProjects) * 100}%` }}
                      title={`Other: ${totalProjects - capexProjects - opexProjects} projects`}
                    />
                  )}
                </div>
                <div className="flex justify-between text-xs">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <div className="h-2 w-2 rounded-full bg-primary"></div>
                      <span className="text-muted-foreground">CAPEX</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-2 w-2 rounded-full bg-orange-500"></div>
                      <span className="text-muted-foreground">OPEX</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Tip */}
          {selectedProject && (
            <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <div className="flex gap-3">
                <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                    Selected Project
                  </p>
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                    {selectedProject.name} - {selectedProject.department_name || selectedProject.department}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}