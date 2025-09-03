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

  // For now, let's check what data we have
  if (projects.length > 0) {
    console.log('Sample project data:', projects[0]);
    if (projects[0].years && projects[0].years.length > 0) {
      console.log('First year data:', projects[0].years[0]);
      console.log('Year fields:', Object.keys(projects[0].years[0]));
    }
    console.log('Project fields:', Object.keys(projects[0]));
  }

  // Calculate total actuals - sum from each project's years data
  const totalActuals = projects.reduce((total, project) => {
    let projectActuals = 0;
    
    // Try to get actuals from years array
    if (project.years && Array.isArray(project.years) && project.years.length > 0) {
      projectActuals = project.years.reduce((sum, year) => {
        const yearActual = typeof year.actuals === 'string' ? 
          parseFloat(year.actuals) : (year.actuals || 0);
        return sum + yearActual;
      }, 0);
    }
    
    // If no actuals from years, try total_actuals field
    if (projectActuals === 0 && project.total_actuals) {
      projectActuals = typeof project.total_actuals === 'string' ? 
        parseFloat(project.total_actuals) : project.total_actuals;
    }
    
    return total + projectActuals;
  }, 0);
  
  console.log('Total Budget:', totalBudget, 'Total Actuals:', totalActuals);

  const budgetUtilization = totalBudget > 0 ? 
    ((totalActuals / totalBudget) * 100).toFixed(1) : '0';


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
    .slice(0, 5);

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
          Financial overview and department analytics
        </p>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-4">

          {/* Budget Overview */}
          <MetricCard
            title="Total Budget"
            value={formatBudget(totalBudget)}
            icon={IndianRupee}
            color="info"
            subtitle="All projects"
            className="w-full"
          />

          {/* Budget Utilization */}
          <MetricCard
            title="Budget Utilization"
            value={`${budgetUtilization}%`}
            icon={Activity}
            color={parseFloat(budgetUtilization) > 80 ? "warning" : "success"}
            subtitle="Actual vs Planned"
            className="w-full"
          />



          {/* Top Departments by Budget */}
          <div>
            <h4 className="text-xs font-medium text-foreground mb-3 flex items-center gap-2">
              <IndianRupee className="h-4 w-4" />
              Department-wise Budget (Top 5)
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
                    index === 3 ? 'bg-gray-500' :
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