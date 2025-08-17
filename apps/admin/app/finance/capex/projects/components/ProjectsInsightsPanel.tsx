'use client';

import React from 'react';
import { 
  Card,
  Badge,
  Progress
} from '@synteraiq/design-system';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign,
  Users,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Target,
  FolderOpen,
  Building
} from 'lucide-react';

interface ProjectsInsightsPanelProps {
  snapshot?: any;
  sessionId?: string;
  projects?: any[];
}

export const ProjectsInsightsPanel: React.FC<ProjectsInsightsPanelProps> = ({ 
  snapshot,
  sessionId,
  projects = []
}) => {
  // Calculate insights from projects
  const totalProjects = projects.length;
  const totalBudget = '₹4.8Cr';
  const activeProjects = projects.filter(p => p.status === 'active').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  const plannedProjects = projects.filter(p => p.status === 'planned').length;
  const crossDeptProjects = projects.filter(p => p.crossDepartments).length;
  
  // Department distribution
  const deptBudgets = {
    IT: { budget: '₹2.75Cr', projects: 2, utilization: 65 },
    Facilities: { budget: '₹1.2Cr', projects: 1, utilization: 0 },
    Security: { budget: '₹50L', projects: 1, utilization: 30 },
    Marketing: { budget: '₹35L', projects: 1, utilization: 100 }
  };

  // Calculate average progress
  const avgProgress = Math.round(
    projects.reduce((acc, p) => acc + (p.progress || 0), 0) / totalProjects
  );

  const insights = {
    projectMetrics: {
      total: totalProjects,
      active: activeProjects,
      completed: completedProjects,
      planned: plannedProjects,
      crossDept: crossDeptProjects
    },
    budgetMetrics: {
      total: totalBudget,
      utilized: '₹2.1Cr',
      committed: '₹1.5Cr',
      available: '₹1.2Cr'
    },
    performance: {
      onSchedule: 3,
      delayed: 1,
      atRisk: 1,
      avgProgress: avgProgress
    },
    timeline: {
      q1Projects: 4,
      q2Projects: 1,
      q3Projects: 0,
      q4Projects: 0
    }
  };

  return (
    <div className="space-y-4">
      {/* Project Overview */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <FolderOpen className="h-4 w-4 text-cyan-600" />
            <span className="text-xs font-medium text-muted-foreground">Total Projects</span>
          </div>
          <div className="text-lg font-semibold">{insights.projectMetrics.total}</div>
          <div className="text-xs text-muted-foreground mt-1">
            From 2 AOPs
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="h-4 w-4 text-purple-600" />
            <span className="text-xs font-medium text-muted-foreground">Total Budget</span>
          </div>
          <div className="text-lg font-semibold">{insights.budgetMetrics.total}</div>
          <div className="text-xs text-muted-foreground mt-1">
            {insights.budgetMetrics.utilized} utilized
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="h-4 w-4 text-green-600" />
            <span className="text-xs font-medium text-muted-foreground">Active Projects</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold">{insights.projectMetrics.active}</span>
            <span className="text-xs text-muted-foreground">/ {insights.projectMetrics.total}</span>
          </div>
          <Progress value={(insights.projectMetrics.active / insights.projectMetrics.total) * 100} className="mt-2 h-1" />
        </Card>

        <Card className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-orange-600" />
            <span className="text-xs font-medium text-muted-foreground">Cross-Dept</span>
          </div>
          <div className="text-lg font-semibold">{insights.projectMetrics.crossDept}</div>
          <div className="text-xs text-muted-foreground mt-1">
            Multi-team projects
          </div>
        </Card>
      </div>

      {/* Project Status */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3">Project Status Distribution</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-600" />
              <span className="text-xs">Active</span>
            </div>
            <div className="flex items-center gap-2">
              <Progress value={(activeProjects / totalProjects) * 100} className="w-20 h-1.5" />
              <span className="text-xs font-medium">{activeProjects}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-600" />
              <span className="text-xs">Planned</span>
            </div>
            <div className="flex items-center gap-2">
              <Progress value={(plannedProjects / totalProjects) * 100} className="w-20 h-1.5" />
              <span className="text-xs font-medium">{plannedProjects}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-gray-600" />
              <span className="text-xs">Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <Progress value={(completedProjects / totalProjects) * 100} className="w-20 h-1.5" />
              <span className="text-xs font-medium">{completedProjects}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Department Budgets */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Building className="h-4 w-4" />
          Department Allocation
        </h3>
        <div className="space-y-2">
          {Object.entries(deptBudgets).map(([dept, data]) => (
            <div key={dept} className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium">{dept}</span>
                <span className="text-muted-foreground">{data.budget}</span>
              </div>
              <div className="flex items-center gap-2">
                <Progress value={data.utilization} className="flex-1 h-1.5" />
                <span className="text-xs text-muted-foreground">{data.utilization}%</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Budget Breakdown */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <PieChart className="h-4 w-4" />
          Budget Utilization
        </h3>
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Total Budget</span>
            <span className="font-medium">{insights.budgetMetrics.total}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Utilized</span>
            <span className="font-medium text-green-600">{insights.budgetMetrics.utilized}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Committed</span>
            <span className="font-medium text-yellow-600">{insights.budgetMetrics.committed}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Available</span>
            <span className="font-medium text-blue-600">{insights.budgetMetrics.available}</span>
          </div>
        </div>
        <Progress 
          value={(2.1 / 4.8) * 100} 
          className="mt-3 h-2" 
        />
      </Card>

      {/* Performance Metrics */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3">Performance Indicators</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="flex items-center gap-1 mb-1">
              <CheckCircle className="h-3 w-3 text-green-600" />
              <span className="text-xs text-muted-foreground">On Schedule</span>
            </div>
            <div className="text-lg font-semibold">{insights.performance.onSchedule}</div>
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              <AlertCircle className="h-3 w-3 text-yellow-600" />
              <span className="text-xs text-muted-foreground">At Risk</span>
            </div>
            <div className="text-lg font-semibold">{insights.performance.atRisk}</div>
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              <Clock className="h-3 w-3 text-red-600" />
              <span className="text-xs text-muted-foreground">Delayed</span>
            </div>
            <div className="text-lg font-semibold">{insights.performance.delayed}</div>
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              <Target className="h-3 w-3 text-purple-600" />
              <span className="text-xs text-muted-foreground">Avg Progress</span>
            </div>
            <div className="text-lg font-semibold">{insights.performance.avgProgress}%</div>
          </div>
        </div>
      </Card>

      {/* Timeline Distribution */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Quarterly Timeline
        </h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs">Q1 2024</span>
            <div className="flex items-center gap-2">
              <Progress value={80} className="w-20 h-1.5" />
              <span className="text-xs font-medium">{insights.timeline.q1Projects} projects</span>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs">Q2 2024</span>
            <div className="flex items-center gap-2">
              <Progress value={20} className="w-20 h-1.5" />
              <span className="text-xs font-medium">{insights.timeline.q2Projects} project</span>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs">Q3 2024</span>
            <div className="flex items-center gap-2">
              <Progress value={0} className="w-20 h-1.5" />
              <span className="text-xs font-medium">{insights.timeline.q3Projects} projects</span>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs">Q4 2024</span>
            <div className="flex items-center gap-2">
              <Progress value={0} className="w-20 h-1.5" />
              <span className="text-xs font-medium">{insights.timeline.q4Projects} projects</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Key Insights */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-purple-600" />
          Key Insights
        </h3>
        <div className="space-y-2">
          <div className="p-2 rounded-lg bg-muted/50">
            <p className="text-xs">
              <span className="font-medium">High IT Investment:</span> IT department has 57% of total budget allocation
            </p>
          </div>
          <div className="p-2 rounded-lg bg-muted/50">
            <p className="text-xs">
              <span className="font-medium">Cross-Department Trend:</span> 40% of projects involve multiple departments
            </p>
          </div>
          <div className="p-2 rounded-lg bg-muted/50">
            <p className="text-xs">
              <span className="font-medium">Q1 Heavy:</span> 80% of projects scheduled for Q1 2024
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};