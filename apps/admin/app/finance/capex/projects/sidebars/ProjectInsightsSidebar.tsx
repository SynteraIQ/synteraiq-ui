'use client';

import { Card, Badge, cn } from '@synteraiq/design-system';
import { 
  Target, 
  AlertCircle, 
  CheckCircle, 
  Building2, 
  BarChart3, 
  Activity, 
  IndianRupee,
  TrendingUp,
  TrendingDown,
  Users
} from 'lucide-react';
import { useProjectIQ } from '../ProjectIQContext';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  subtitle?: string;
  color?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

function MetricCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  subtitle,
  color = 'default',
  className 
}: MetricCardProps) {
  const colorStyles = {
    default: 'bg-background border-border',
    success: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800',
    warning: 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800',
    danger: 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800',
    info: 'bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800',
  };

  const iconColors = {
    default: 'text-muted-foreground',
    success: 'text-emerald-600 dark:text-emerald-400',
    warning: 'text-amber-600 dark:text-amber-400',
    danger: 'text-red-600 dark:text-red-400',
    info: 'text-blue-600 dark:text-blue-400',
  };

  return (
    <Card className={cn(
      "p-4 transition-all hover:shadow-md border",
      colorStyles[color],
      className
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
            {title}
          </p>
          <p className="text-2xl font-bold text-foreground">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">
              {subtitle}
            </p>
          )}
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              {trend.isPositive ? (
                <TrendingUp className="h-3 w-3 text-emerald-600" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600" />
              )}
              <span className={cn(
                "text-xs font-medium",
                trend.isPositive ? "text-emerald-600" : "text-red-600"
              )}>
                {trend.value}%
              </span>
            </div>
          )}
        </div>
        <div className={cn(
          "p-2 rounded-lg bg-background/50",
          iconColors[color]
        )}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

export function ProjectInsightsSidebar() {
  const { projects, selectedProject } = useProjectIQ();

  // Calculate insights from projects data
  const totalProjects = projects.length;
  
  // Status breakdown
  const activeProjects = projects.filter(p => 
    p.status?.toLowerCase().includes('progress') || 
    p.status?.toLowerCase().includes('active')
  ).length;
  
  const completedProjects = projects.filter(p => 
    p.status?.toLowerCase().includes('completed') || 
    p.status?.toLowerCase().includes('approved')
  ).length;
  
  const delayedProjects = projects.filter(p => 
    p.status?.toLowerCase().includes('delayed')
  ).length;

  // Calculate total budget - sum all project budgets (values are already in Lacs)
  const totalBudget = projects.reduce((total, project) => {
    // The total_budget field is already in Lacs (coming as string from API)
    let budget = 0;
    
    if (project.total_budget) {
      // Convert string to number (it's already in Lacs)
      budget = parseFloat(project.total_budget) || 0;
    }
    
    return total + budget;
  }, 0);

  // Format budget in Crores (values are already in Lacs, so divide by 100)
  const formatBudget = (amount: number) => {
    if (!amount || amount === 0) return '₹0.00 Cr';
    const crores = amount / 100; // Convert Lacs to Crores (100 Lacs = 1 Crore)
    return `₹${crores.toFixed(2)} Cr`;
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

  const topDepartments = Object.entries(departmentBreakdown)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 3);

  // Priority breakdown
  const highPriorityProjects = projects.filter(p => 
    p.priority?.toLowerCase().includes('high') || 
    p.priority?.toLowerCase().includes('critical')
  ).length;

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
          Overview and analytics for all projects
        </p>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-6">

          {/* Primary Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              title="Total Projects"
              value={totalProjects}
              icon={Users}
              color="default"
              subtitle="All projects"
            />
            <MetricCard
              title="Total Budget"
              value={formatBudget(totalBudget)}
              icon={IndianRupee}
              color="info"
              subtitle="Combined budget"
            />
            <MetricCard
              title="Active"
              value={activeProjects}
              icon={Activity}
              color="success"
              subtitle="In progress"
            />
            <MetricCard
              title="High Priority"
              value={highPriorityProjects}
              icon={Target}
              color="warning"
              subtitle="Critical projects"
            />
          </div>

          {/* Completed Projects */}
          <MetricCard
            title="Completed"
            value={completedProjects}
            icon={CheckCircle}
            color="default"
            subtitle="Finished projects"
            className="w-full"
          />

          {/* Delayed Projects - Only show if there are any */}
          {delayedProjects > 0 && (
            <MetricCard
              title="Delayed"
              value={delayedProjects}
              icon={AlertCircle}
              color="danger"
              subtitle="Requires attention"
              className="w-full"
            />
          )}

          {/* Top Departments */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Top Departments
            </h4>
            
            <div className="space-y-2">
              {topDepartments.length > 0 ? topDepartments.map(([dept, data], index) => (
                <div 
                  key={dept}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className={`flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold text-white ${
                    index === 0 ? 'bg-yellow-500' :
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
                      {data.count} projects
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

          {/* Status Distribution */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Project Status
            </h4>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Active Projects</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {activeProjects}
                </Badge>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Completed</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {completedProjects}
                </Badge>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-500"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Delayed</span>
                </div>
                <Badge variant={delayedProjects > 0 ? "destructive" : "outline"} className="text-xs">
                  {delayedProjects}
                </Badge>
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
                    {selectedProject.name} - {selectedProject.status}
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