'use client';

import React from 'react';
import { 
  Card,
  Badge,
  Progress,
  Button
} from '@synteraiq/design-system';
import { 
  FolderOpen,
  Download,
  Eye,
  MessageSquare,
  TrendingUp,
  Calendar,
  DollarSign,
  Users,
  Clock,
  X,
  BarChart3,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

interface ProjectDetailsPanelProps {
  project?: any;
  onClose?: () => void;
  onChatAction?: (action: string, context: any) => void;
  simplified?: boolean;
}

export const ProjectDetailsPanel: React.FC<ProjectDetailsPanelProps> = ({ project, onClose, onChatAction, simplified }) => {
  if (!project) {
    return (
      <div className="p-6 text-center">
        <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">
          Select a project to view details
        </p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const normalizedStatus = status?.toLowerCase();
    switch (normalizedStatus) {
      case 'active':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'planned':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'completed':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
      case 'cancelled':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'on_hold':
        return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
      default:
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
    }
  };

  // Quick action handlers
  const handleQuickAction = (action: string) => {
    if (onChatAction) {
      onChatAction(action, {
        projectId: project.id,
        projectName: project.name,
        department: project.department,
        budget: project.budget
      });
    }
  };

  // Show simplified insights view when in sidebar during chat
  if (simplified) {
    // Calculate insights
    const budgetUtilization = project.budgetBreakdown && project.budgetBreakdown.utilized ? 
      Math.round((parseInt(project.budgetBreakdown.utilized) / parseInt(project.budget)) * 100) : 
      0;
    
    const daysRemaining = project.endDate ? 
      Math.ceil((new Date(project.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 
      0;
    
    const completedMilestones = project.milestones?.filter((m: any) => m.status === 'completed').length || 0;
    const totalMilestones = project.milestones?.length || 0;
    const milestoneProgress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
    
    // Risk score calculation
    const calculateRiskScore = () => {
      let score = 0;
      if (project.progress < 30 && daysRemaining < 60) score += 30;
      if (budgetUtilization > project.progress + 20) score += 25;
      if (project.stagePendingDays > 7) score += 20;
      if (project.crossDepartments?.length > 2) score += 15;
      if (milestoneProgress < project.progress - 10) score += 10;
      return score;
    };
    
    const riskScore = calculateRiskScore();
    const riskLevel = riskScore > 60 ? 'high' : riskScore > 30 ? 'medium' : 'low';

    return (
      <div className="p-4 space-y-4">
        {/* Project Header - Minimal */}
        <div className="pb-2 border-b">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold">{project.id}: {project.name}</h3>
            <Badge className={`${getStatusColor(project.status)} text-xs`}>
              {project.status}
            </Badge>
          </div>
          {project.description && (
            <p className="text-xs text-muted-foreground mt-1">{project.description}</p>
          )}
          <div className="flex gap-3 mt-2 text-xs">
            <span className="text-muted-foreground">
              <strong>Department:</strong> {project.department}
            </span>
            <span className="text-muted-foreground">
              <strong>Budget:</strong> {project.budget}
            </span>
          </div>
          {(project.type || project.nature || project.priority) && (
            <div className="flex gap-3 mt-1 text-xs">
              {project.type && (
                <span className="text-muted-foreground">
                  <strong>Type:</strong> {project.type}
                </span>
              )}
              {project.nature && (
                <span className="text-muted-foreground">
                  <strong>Nature:</strong> {project.nature}
                </span>
              )}
              {project.priority && (
                <Badge className="text-xs" variant={
                  project.priority === 'high' ? 'destructive' :
                  project.priority === 'medium' ? 'default' :
                  'secondary'
                }>
                  {project.priority} priority
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Performance Metrics */}
        <Card className="p-3">
          <h3 className="text-xs font-semibold mb-3 flex items-center gap-2">
            <BarChart3 className="h-3 w-3" />
            Performance Analysis
          </h3>
          <div className="space-y-2">
            {project.progress !== undefined && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-muted-foreground">Schedule Performance</span>
                  <span className="text-xs font-medium">
                    {project.progress >= milestoneProgress ? '✅ On Track' : '⚠️ Behind'}
                  </span>
                </div>
                <Progress value={project.progress || 0} className="h-1.5" />
              </div>
            )}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-muted-foreground">Budget Performance</span>
                <span className="text-xs font-medium">
                  {budgetUtilization <= project.progress + 10 ? '✅ Healthy' : '⚠️ Over-budget'}
                </span>
              </div>
              <Progress value={budgetUtilization} className="h-1.5" />
            </div>
            {totalMilestones > 0 && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-muted-foreground">Milestone Completion</span>
                  <span className="text-xs font-medium">{completedMilestones}/{totalMilestones}</span>
                </div>
                <Progress value={milestoneProgress} className="h-1.5" />
              </div>
            )}
          </div>
        </Card>

        {/* Risk Assessment */}
        <Card className="p-3">
          <h3 className="text-xs font-semibold mb-2 flex items-center gap-2">
            <AlertCircle className="h-3 w-3" />
            Risk Assessment
          </h3>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">Overall Risk</span>
            <Badge className={`text-xs ${
              riskLevel === 'high' ? 'bg-red-100 text-red-700' :
              riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-700' :
              'bg-green-100 text-green-700'
            }`}>
              {riskLevel.toUpperCase()}
            </Badge>
          </div>
          <div className="space-y-1.5">
            {riskScore > 0 && (
              <>
                {project.progress < 30 && daysRemaining < 60 && (
                  <div className="text-xs text-red-600">• Low progress with tight deadline</div>
                )}
                {budgetUtilization > project.progress + 20 && (
                  <div className="text-xs text-yellow-600">• Budget burn rate exceeds progress</div>
                )}
                {project.stagePendingDays > 7 && (
                  <div className="text-xs text-yellow-600">• Approval delays detected</div>
                )}
                {project.crossDepartments?.length > 2 && (
                  <div className="text-xs text-blue-600">• Complex cross-team coordination</div>
                )}
              </>
            )}
            {riskScore === 0 && (
              <div className="text-xs text-green-600">✅ No significant risks identified</div>
            )}
          </div>
        </Card>

        {/* Timeline & Velocity */}
        <Card className="p-3">
          <h3 className="text-xs font-semibold mb-2 flex items-center gap-2">
            <Clock className="h-3 w-3" />
            Timeline Analysis
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Days Remaining</span>
              <span className={`font-medium ${
                daysRemaining < 30 ? 'text-red-600' :
                daysRemaining < 60 ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                {daysRemaining > 0 ? `${daysRemaining} days` : 'Completed'}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Expected Completion</span>
              <span className="font-medium">
                {new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Daily Velocity</span>
              <span className="font-medium">
                {daysRemaining > 0 ? `${((100 - project.progress) / daysRemaining).toFixed(1)}%/day needed` : 'N/A'}
              </span>
            </div>
          </div>
        </Card>

        {/* Budget Insights */}
        <Card className="p-3">
          <h3 className="text-xs font-semibold mb-2 flex items-center gap-2">
            <DollarSign className="h-3 w-3" />
            Budget Insights
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Burn Rate</span>
              <span className={`font-medium ${
                budgetUtilization > project.progress + 20 ? 'text-red-600' :
                budgetUtilization > project.progress + 10 ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                {budgetUtilization > project.progress ? 'Above target' : 'On target'}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Cost Efficiency</span>
              <span className="font-medium">
                {project.progress > 0 ? `${(budgetUtilization / project.progress).toFixed(2)}x` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Projected Final Cost</span>
              <span className="font-medium">
                ₹{Math.round(parseInt(project.budget) * (budgetUtilization / project.progress || 1))}L
              </span>
            </div>
          </div>
        </Card>

        {/* Key Recommendations */}
        <Card className="p-3 bg-blue-50 dark:bg-blue-950/30">
          <h3 className="text-xs font-semibold mb-2 flex items-center gap-2">
            <TrendingUp className="h-3 w-3 text-blue-600" />
            AI Recommendations
          </h3>
          <div className="space-y-1.5">
            {riskLevel === 'high' && (
              <div className="text-xs text-blue-700 dark:text-blue-400">
                • Consider escalating to senior management for intervention
              </div>
            )}
            {budgetUtilization > project.progress + 20 && (
              <div className="text-xs text-blue-700 dark:text-blue-400">
                • Review budget allocation and optimize resource usage
              </div>
            )}
            {project.progress < 30 && daysRemaining < 60 && (
              <div className="text-xs text-blue-700 dark:text-blue-400">
                • Accelerate execution or consider timeline extension
              </div>
            )}
            {milestoneProgress < project.progress - 10 && (
              <div className="text-xs text-blue-700 dark:text-blue-400">
                • Update milestone tracking to reflect actual progress
              </div>
            )}
            {riskLevel === 'low' && project.progress > 50 && (
              <div className="text-xs text-blue-700 dark:text-blue-400">
                • Project performing well - maintain current momentum
              </div>
            )}
          </div>
        </Card>

        {/* Comparison with Similar Projects */}
        <Card className="p-3">
          <h3 className="text-xs font-semibold mb-2">Comparative Analysis</h3>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">vs. Dept Average</span>
              <span className={`font-medium ${
                project.progress > 47 ? 'text-green-600' : 'text-red-600'
              }`}>
                {project.progress > 47 ? '+' : ''}{(project.progress - 47).toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">vs. Similar Budget</span>
              <span className="font-medium text-blue-600">
                Rank 2 of 5
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Efficiency Score</span>
              <span className="font-medium">
                {project.progress > 0 ? Math.min(100, Math.round((project.progress / budgetUtilization) * 100)) : 0}%
              </span>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // Original detailed view with quick actions
  return (
    <div className="p-4 space-y-4">
      {/* Simplified Header */}
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold">{project.id}</h2>
              <Badge className={`${getStatusColor(project.status)} text-xs`}>
                {project.status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{project.name}</p>
          </div>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose} className="h-6 w-6 p-0">
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Key Metrics - Simplified */}
      <div className="grid grid-cols-2 gap-2">
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <DollarSign className="h-3 w-3 text-purple-600" />
            <div>
              <div className="text-xs text-muted-foreground">Budget</div>
              <div className="text-sm font-semibold">{project.budget}</div>
            </div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-3 w-3 text-blue-600" />
            <div>
              <div className="text-xs text-muted-foreground">Progress</div>
              <div className="text-sm font-semibold">{project.progress}%</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Progress Bar */}
      <div>
        <Progress value={project.progress} className="h-2" />
      </div>

      {/* Essential Info Only */}
      <Card className="p-3">
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Department</span>
            <span className="font-medium">{project.department}</span>
          </div>
          {project.crossDepartments && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cross-Teams</span>
              <span className="font-medium">{project.crossDepartments.join(', ')}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Timeline</span>
            <span className="font-medium">
              {new Date(project.startDate).toLocaleDateString('en-US', { month: 'short' })} - 
              {new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Owner</span>
            <span className="font-medium">{project.owner}</span>
          </div>
        </div>
      </Card>

      {/* Quick Actions - Primary Focus */}
      <div className="space-y-3">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Quick Actions
        </div>
        
        {/* Chat Actions */}
        <div className="grid grid-cols-2 gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="justify-start"
            onClick={() => handleQuickAction('budget_breakdown')}
          >
            <DollarSign className="h-3 w-3 mr-2" />
            Budget Details
          </Button>
          
          <Button 
            variant="outline" 
            size="sm" 
            className="justify-start"
            onClick={() => handleQuickAction('timeline')}
          >
            <Calendar className="h-3 w-3 mr-2" />
            Timeline
          </Button>
          
          <Button 
            variant="outline" 
            size="sm" 
            className="justify-start"
            onClick={() => handleQuickAction('milestones')}
          >
            <Clock className="h-3 w-3 mr-2" />
            Milestones
          </Button>
          
          <Button 
            variant="outline" 
            size="sm" 
            className="justify-start"
            onClick={() => handleQuickAction('dependencies')}
          >
            <AlertCircle className="h-3 w-3 mr-2" />
            Dependencies
          </Button>
        </div>

        {/* Primary Chat Button */}
        <Button 
          className="w-full"
          onClick={() => handleQuickAction('chat_with_project')}
        >
          <MessageSquare className="h-4 w-4 mr-2" />
          Chat about this project
        </Button>
      </div>

      {/* Quick Insights */}
      {project.crossDepartments && project.crossDepartments.length > 0 && (
        <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded text-xs">
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3 text-blue-600" />
            <span className="text-blue-700 dark:text-blue-400">
              Cross-department collaboration with {project.crossDepartments.length} teams
            </span>
          </div>
        </div>
      )}

      {/* More Options */}
      <div className="pt-2 border-t">
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" className="flex-1 text-xs">
            <Eye className="h-3 w-3 mr-1" />
            Full View
          </Button>
          <Button variant="ghost" size="sm" className="flex-1 text-xs">
            <BarChart3 className="h-3 w-3 mr-1" />
            Analytics
          </Button>
          <Button variant="ghost" size="sm" className="flex-1 text-xs">
            <Download className="h-3 w-3 mr-1" />
            Export
          </Button>
        </div>
      </div>
    </div>
  );
};