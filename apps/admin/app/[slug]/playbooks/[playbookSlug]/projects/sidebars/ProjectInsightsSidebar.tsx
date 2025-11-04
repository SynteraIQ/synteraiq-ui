'use client';

import {
  Card,
  Badge,
  MetricCard,
  cn,
  linearTokens,
} from '@synteraiq/design-system';
import {
  AlertCircle,
  Building2,
  BarChart3,
  Activity,
  IndianRupee,
  CheckCircle,
  Clock,
  Pause,
  TrendingUp,
} from 'lucide-react';
import { useProjectIQ } from '@/src/capex/providers/ProjectIQContext';

export function ProjectInsightsSidebar() {
  const { projects, filteredProjects, selectedProject } = useProjectIQ();

  // Ensure both projects and filteredProjects are always arrays
  const safeProjects = Array.isArray(projects) ? projects : [];
  const safeFilteredProjects = Array.isArray(filteredProjects) ? filteredProjects : [];

  // Use filtered projects if they differ from all projects (i.e., a filter is active)
  const displayProjects = safeFilteredProjects.length < safeProjects.length ? safeFilteredProjects : safeProjects;
  const isFiltered = safeFilteredProjects.length < safeProjects.length;

  // Calculate insights from displayed projects data
  const totalProjects = displayProjects.length;

  // Calculate status breakdown
  const statusMetrics = {
    workInProgress: displayProjects.filter(p => p.status?.toLowerCase().includes('progress')).length,
    addition: displayProjects.filter(p => p.status?.toLowerCase().includes('addition')).length,
    provisional: displayProjects.filter(p => p.status?.toLowerCase().includes('provisional')).length,
    delayed: displayProjects.filter(p => p.status?.toLowerCase().includes('delayed')).length,
  };

  // Status colors
  const statusColors = {
    inProgress: '#3b82f6',
    addition: '#10b981',
    provisional: '#f59e0b',
    delayed: '#ef4444',
  };

  // Calculate total budget - same as list page uses project.total_budget
  const totalBudget = displayProjects.reduce((total, project) => {
    const amount = project.total_budget || 0;
    const budget = typeof amount === 'string' ? parseFloat(amount) : amount;
    return total + budget;
  }, 0);

  // Helper to format currency for display (display only - no data manipulation)
  const formatCurrencyDisplay = (amount: number): string => {
    if (amount === 0) return '₹0';
    const absAmount = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';

    if (absAmount >= 10000000) {  // 1 Crore or more
      return `${sign}₹${(absAmount / 10000000).toLocaleString('en-IN', { maximumFractionDigits: 1 })} Cr`;
    } else if (absAmount >= 100000) {  // 1 Lakh or more
      return `${sign}₹${(absAmount / 100000).toLocaleString('en-IN', { maximumFractionDigits: 1 })} L`;
    } else {
      return `${sign}₹${absAmount.toLocaleString('en-IN')}`;
    }
  };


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
    <div className={linearTokens.sidebar.container}>
      {/* Budget Overview */}
      <div className={linearTokens.sidebar.metricCard.base}>
        <div className={linearTokens.sidebar.metricCard.header}>
          <span className={linearTokens.sidebar.metricCard.label}>Total Budget</span>
          <IndianRupee className={linearTokens.sidebar.metricCard.icon} />
        </div>
        <p className={linearTokens.sidebar.metricCard.value}>{formatCurrencyDisplay(totalBudget)}</p>
        <p className={linearTokens.sidebar.metricCard.subtext}>
          {totalProjects} {totalProjects === 1 ? 'project' : 'projects'}
        </p>
      </div>

      {/* Project Status */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <div className={linearTokens.sidebar.metricCard.base}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">In Progress</span>
            </div>
            <p className="text-xl font-semibold text-foreground">{statusMetrics.workInProgress}</p>
          </div>
          
          <div className={linearTokens.sidebar.metricCard.base}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Addition</span>
            </div>
            <p className="text-xl font-semibold text-foreground">{statusMetrics.addition}</p>
          </div>
          
          <div className={linearTokens.sidebar.metricCard.base}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Provisional</span>
            </div>
            <p className="text-xl font-semibold text-foreground">{statusMetrics.provisional}</p>
          </div>
          
          <div className={linearTokens.sidebar.metricCard.base}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Delayed</span>
            </div>
            <p className="text-xl font-semibold text-foreground">{statusMetrics.delayed}</p>
          </div>
        </div>
      </div>

      <div className={linearTokens.sidebar.section.divider} />

      {/* Top Departments */}
      <div>
        <h3 className={linearTokens.sidebar.section.header}>Top Departments</h3>
        <div className="space-y-1.5">
          {topDepartmentsByBudget.length > 0 ? topDepartmentsByBudget.slice(0, 5).map(([dept, data], index) => (
            <div
              key={dept}
              className="flex items-center justify-between p-2 rounded hover:bg-muted/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {dept}
                </p>
                <p className="text-xs text-muted-foreground">
                  {data.count} {data.count === 1 ? 'project' : 'projects'}
                </p>
              </div>
              <span className="text-sm font-semibold text-foreground ml-2">
                {formatCurrencyDisplay(data.budget)}
              </span>
            </div>
          )) : (
            <div className={linearTokens.state.empty.container}>
              <Building2 className={linearTokens.state.empty.icon} />
              <p className={linearTokens.state.empty.description}>No departments found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}