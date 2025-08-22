'use client';

import React from 'react';
import { 
  Card,
  Badge,
  Progress,
  Button
} from '@synteraiq/design-system';
import { 
  FileSpreadsheet,
  Download,
  Eye,
  Edit,
  CheckCircle,
  Clock,
  AlertCircle,
  TrendingUp,
  Calendar,
  DollarSign,
  ChevronRight,
  FileText,
  Users,
  Target,
  BarChart3
} from 'lucide-react';

interface AopDetailsPanelProps {
  aop?: any;
}

export const AopDetailsPanel: React.FC<AopDetailsPanelProps> = ({ aop }) => {
  if (!aop) {
    return (
      <div className="p-6 text-center">
        <FileSpreadsheet className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">
          Select an AOP to view details
        </p>
      </div>
    );
  }

  // Mock additional details if not provided
  const aopDetails = {
    ...aop,
    description: aop.description || 'Annual budget allocation for department operations and strategic initiatives',
    created_by: aop.created_by || 'John Doe',
    created_date: aop.created_date || '2024-01-01',
    last_modified: aop.last_modified || '2024-01-15',
    fiscal_year: aop.fiscal_year || 'FY 2025',
    approval_level: aop.approval_level || 2,
    total_levels: aop.total_levels || 4,
    comments: aop.comments || 3,
    attachments: aop.attachments || 2,
    projects: aop.projects || [
      { name: 'Infrastructure Upgrade', amount: '₹50L', status: 'active', progress: 45 },
      { name: 'Cloud Migration', amount: '₹75L', status: 'planned', progress: 0 },
      { name: 'Security Enhancement', amount: '₹35L', status: 'completed', progress: 100 }
    ],
    quarters: aop.quarters || ['Q1: ₹50L', 'Q2: ₹75L', 'Q3: ₹60L', 'Q4: ₹65L'],
    workflow_steps: aop.workflow_steps || [
      { step: 'AOP Created', status: 'completed', timestamp: '2024-01-01', user: 'John Doe' },
      { step: 'Department Review', status: 'completed', timestamp: '2024-01-05', user: 'Jane Smith' },
      { step: 'Finance Validation', status: 'in_progress', timestamp: '2024-01-10', user: 'Finance Team' },
      { step: 'Final Approval', status: 'pending', timestamp: '-', user: 'CFO' }
    ],
    budget_breakdown: {
      allocated: '₹2.2Cr',
      utilized: '₹0.9Cr',
      committed: '₹0.8Cr',
      available: '₹0.5Cr'
    },
    variance: {
      budget_vs_actual: '+12%',
      yoy_growth: '+18%',
      quarterly_trend: 'increasing'
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in_progress':
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'rejected':
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'approved':
      case 'completed':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'pending':
      case 'in_progress':
      case 'planned':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'draft':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
      case 'rejected':
      case 'failed':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
    }
  };

  const overallProgress = aopDetails.projects
    ? Math.round(aopDetails.projects.reduce((acc: number, p: any) => acc + (p.progress || 0), 0) / aopDetails.projects.length)
    : 0;

  return (
    <div className="p-4 space-y-4">
      {/* Header Section */}
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold">{aopDetails.id}</h2>
            <p className="text-sm text-muted-foreground">{aopDetails.name}</p>
          </div>
          <Badge className={getStatusColor(aopDetails.status)}>
            {aopDetails.status}
          </Badge>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Eye className="h-3 w-3 mr-1" />
            View
          </Button>
          <Button variant="outline" size="sm">
            <Edit className="h-3 w-3 mr-1" />
            Edit
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-3 w-3 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-2">
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="h-3 w-3 text-purple-600" />
            <span className="text-xs text-muted-foreground">Total Budget</span>
          </div>
          <div className="text-base font-semibold">{aopDetails.amount}</div>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <Target className="h-3 w-3 text-blue-600" />
            <span className="text-xs text-muted-foreground">Progress</span>
          </div>
          <div className="text-base font-semibold">{overallProgress}%</div>
        </Card>
      </div>

      {/* Budget Breakdown */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3">Budget Breakdown</h3>
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Allocated</span>
            <span className="font-medium">{aopDetails.budget_breakdown.allocated}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Utilized</span>
            <span className="font-medium text-green-600">{aopDetails.budget_breakdown.utilized}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Committed</span>
            <span className="font-medium text-yellow-600">{aopDetails.budget_breakdown.committed}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Available</span>
            <span className="font-medium text-blue-600">{aopDetails.budget_breakdown.available}</span>
          </div>
        </div>
      </Card>

      {/* Quarterly Distribution */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Quarterly Distribution
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {aopDetails.quarters.map((quarter: string, idx: number) => (
            <div key={idx} className="p-2 bg-muted/50 rounded text-xs">
              <div className="font-medium">{quarter}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Projects */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          Projects ({aopDetails.projects.length})
        </h3>
        <div className="space-y-2">
          {aopDetails.projects.map((project: any, idx: number) => (
            <div key={idx} className="p-2 border rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs font-medium">{project.name}</p>
                  <p className="text-xs text-muted-foreground">{project.amount}</p>
                </div>
                <Badge variant="outline" className={`text-xs ${getStatusColor(project.status)}`}>
                  {project.status}
                </Badge>
              </div>
              <Progress value={project.progress} className="h-1" />
              <p className="text-xs text-muted-foreground mt-1">{project.progress}% complete</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Workflow Status */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3">Approval Workflow</h3>
        <div className="space-y-3">
          {aopDetails.workflow_steps.map((step: any, idx: number) => (
            <div key={idx} className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {getStatusIcon(step.status)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium">{step.step}</p>
                  <span className="text-xs text-muted-foreground">{step.timestamp}</span>
                </div>
                <p className="text-xs text-muted-foreground">{step.user}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Approval Progress</span>
            <span className="font-medium">{aopDetails.approval_level}/{aopDetails.total_levels}</span>
          </div>
          <Progress value={(aopDetails.approval_level / aopDetails.total_levels) * 100} className="mt-2 h-1" />
        </div>
      </Card>

      {/* Variance Analysis */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <TrendingUp className="h-4 w-4" />
          Variance Analysis
        </h3>
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Budget vs Actual</span>
            <span className="font-medium text-green-600">{aopDetails.variance.budget_vs_actual}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">YoY Growth</span>
            <span className="font-medium text-blue-600">{aopDetails.variance.yoy_growth}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Quarterly Trend</span>
            <span className="font-medium capitalize">{aopDetails.variance.quarterly_trend}</span>
          </div>
        </div>
      </Card>

      {/* Metadata */}
      <Card className="p-3">
        <h3 className="text-sm font-semibold mb-3">Information</h3>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Fiscal Year</span>
            <span>{aopDetails.fiscal_year}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Department</span>
            <span>{aopDetails.department}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created By</span>
            <span>{aopDetails.created_by}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created Date</span>
            <span>{aopDetails.created_date}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Last Modified</span>
            <span>{aopDetails.last_modified}</span>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="flex-1">
          <FileText className="h-3 w-3 mr-1" />
          Comments ({aopDetails.comments})
        </Button>
        <Button variant="outline" size="sm" className="flex-1">
          <FileSpreadsheet className="h-3 w-3 mr-1" />
          Attachments ({aopDetails.attachments})
        </Button>
      </div>
    </div>
  );
};