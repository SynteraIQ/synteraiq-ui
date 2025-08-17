'use client';

import React from 'react';
import { 
  Card,
  Badge,
  Button,
  Progress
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
  BarChart3,
  AlertCircle,
  ChevronRight,
  FileText,
  CheckCircle
} from 'lucide-react';

interface ProjectsListPanelProps {
  projects: any[];
  selectedProject?: any;
  onProjectSelect?: (project: any) => void;
  onChatAction?: (action: string, context: any) => void;
}

export const ProjectsListPanel: React.FC<ProjectsListPanelProps> = ({ 
  projects, 
  selectedProject,
  onProjectSelect,
  onChatAction
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'planned':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'completed':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
      default:
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 75) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 25) return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  // Quick action handlers
  const handleQuickAction = (action: string, project: any) => {
    if (onChatAction) {
      onChatAction(action, {
        projectId: project.id,
        projectName: project.name,
        department: project.department,
        budget: project.budget
      });
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-sm">All Projects</h3>
            <p className="text-xs text-muted-foreground">
              {projects.length} projects from uploaded AOPs
            </p>
          </div>
          <Badge className="text-xs">
            {projects.filter(p => p.status === 'active').length} Active
          </Badge>
        </div>
      </div>

      {/* Quick Actions for Selected Project */}
      {selectedProject && (
        <div className="px-4 py-2 border-b bg-muted/30">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-medium">
              Quick Actions for {selectedProject.id}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button 
              size="sm" 
              variant="ghost" 
              className="text-xs h-7"
              onClick={() => handleQuickAction('budget_breakdown', selectedProject)}
            >
              <DollarSign className="h-3 w-3 mr-1" />
              Budget Details
            </Button>
            <Button 
              size="sm" 
              variant="ghost" 
              className="text-xs h-7"
              onClick={() => handleQuickAction('milestones', selectedProject)}
            >
              <Clock className="h-3 w-3 mr-1" />
              Milestones
            </Button>
            <Button 
              size="sm" 
              variant="ghost" 
              className="text-xs h-7"
              onClick={() => handleQuickAction('timeline', selectedProject)}
            >
              <Calendar className="h-3 w-3 mr-1" />
              Timeline
            </Button>
            <Button 
              size="sm" 
              variant="ghost" 
              className="text-xs h-7"
              onClick={() => handleQuickAction('dependencies', selectedProject)}
            >
              <AlertCircle className="h-3 w-3 mr-1" />
              Dependencies
            </Button>
          </div>
        </div>
      )}

      {/* Projects List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {projects.map((project) => (
            <div 
              key={project.id}
              className={`px-4 py-3 hover:bg-muted/30 cursor-pointer transition-all ${
                selectedProject?.id === project.id 
                  ? 'bg-muted/20 border-l-2 border-primary' 
                  : ''
              }`}
              onClick={() => onProjectSelect?.(project)}
            >
              {/* Project Header */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{project.id}</span>
                    <Badge className={`${getStatusColor(project.status)} text-xs`}>
                      {project.status}
                    </Badge>
                    {project.crossDepartments && (
                      <Badge variant="outline" className="text-xs">
                        <Users className="h-2 w-2 mr-1" />
                        Cross-Dept
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {project.name}
                  </p>
                </div>
                <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform ${
                  selectedProject?.id === project.id ? 'rotate-90' : ''
                }`} />
              </div>

              {/* Project Metrics */}
              <div className="grid grid-cols-3 gap-3 mb-2">
                <div>
                  <span className="text-xs text-muted-foreground">Budget</span>
                  <p className="text-xs font-medium">{project.budget}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Department</span>
                  <p className="text-xs font-medium">{project.department}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Owner</span>
                  <p className="text-xs font-medium">{project.owner}</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Progress</span>
                  <span className="text-xs font-medium">{project.progress}%</span>
                </div>
                <Progress 
                  value={project.progress} 
                  className="h-1.5"
                />
              </div>

              {/* Timeline */}
              <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(project.startDate).toLocaleDateString('en-US', { month: 'short' })} - 
                  {new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </span>
                {project.aopSource && (
                  <span className="flex items-center gap-1">
                    <FileText className="h-3 w-3" />
                    {project.aopSource}
                  </span>
                )}
              </div>

              {/* Expanded Details for Selected Project */}
              {selectedProject?.id === project.id && project.milestones && (
                <div className="mt-3 pt-3 border-t space-y-2">
                  <div className="text-xs font-medium text-muted-foreground">Milestones</div>
                  <div className="grid grid-cols-2 gap-2">
                    {project.milestones.map((milestone: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        <div className={`w-2 h-2 rounded-full ${
                          milestone.status === 'completed' ? 'bg-green-500' :
                          milestone.status === 'active' ? 'bg-blue-500' :
                          'bg-gray-300'
                        }`} />
                        <span className={
                          milestone.status === 'completed' ? 'line-through text-muted-foreground' : ''
                        }>
                          {milestone.name}
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  {project.budgetBreakdown && (
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <div className="text-xs">
                        <span className="text-muted-foreground">Utilized: </span>
                        <span className="font-medium text-green-600">{project.budgetBreakdown.utilized}</span>
                      </div>
                      <div className="text-xs">
                        <span className="text-muted-foreground">Available: </span>
                        <span className="font-medium text-blue-600">{project.budgetBreakdown.available}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Summary */}
      <div className="p-3 border-t bg-muted/30">
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="text-center">
            <div className="font-semibold text-green-600">
              {projects.filter(p => p.status === 'active').length}
            </div>
            <div className="text-muted-foreground">Active</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-blue-600">
              {projects.filter(p => p.status === 'planned').length}
            </div>
            <div className="text-muted-foreground">Planned</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-gray-600">
              {projects.filter(p => p.status === 'completed').length}
            </div>
            <div className="text-muted-foreground">Completed</div>
          </div>
        </div>
      </div>
    </div>
  );
};