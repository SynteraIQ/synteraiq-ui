'use client';

import React, { useState } from 'react';
import { Card, Input, Button } from '@synteraiq/design-system';
import { 
  FolderOpen,
  ChevronRight,
  Clock,
  CheckCircle,
  Calendar,
  Users
} from 'lucide-react';

interface Project {
  id: string;
  name: string;
  department: string;
  budget: string;
  status: string;
  startDate: string;
  endDate: string;
  progress: number;
  owner: string;
  crossDepartments?: string[];
  aopSource?: string;
}

interface ProjectsListProps {
  projects: Project[];
  searchable?: boolean;
  onProjectClick: (id: string) => void;
  selectedProjectId?: string | null;
  onBackToDashboard?: () => void;
}

export function ProjectsList({ projects, searchable = true, onProjectClick, selectedProjectId }: ProjectsListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  const filteredProjects = projects.filter(p => {
    const matchesSearch = !searchQuery || 
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.owner?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'active': return <Clock className="h-3.5 w-3.5" />;
      case 'completed': return <CheckCircle className="h-3.5 w-3.5" />;
      case 'planned': return <Calendar className="h-3.5 w-3.5" />;
      default: return <FolderOpen className="h-3.5 w-3.5" />;
    }
  };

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

  return (
    <Card className="p-4 bg-card border-border/50">
      {/* Header with title and filters */}
      <div className="mb-3 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">All Projects from AOPs</h3>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={statusFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('all')}
              className="text-xs h-7"
            >
              All ({projects.length})
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'active' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('active')}
              className="text-xs h-7"
            >
              Active ({projects.filter(p => p.status === 'active').length})
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'planned' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('planned')}
              className="text-xs h-7"
            >
              Planned ({projects.filter(p => p.status === 'planned').length})
            </Button>
            <Button
              size="sm"
              variant={statusFilter === 'completed' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('completed')}
              className="text-xs h-7"
            >
              Completed ({projects.filter(p => p.status === 'completed').length})
            </Button>
          </div>
        </div>
        
        {searchable && (
          <div className="relative">
            <Input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs h-8 pl-3 pr-8 border-border/50 focus:border-primary/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
              >
                ✕
              </button>
            )}
          </div>
        )}
      </div>
      
      {/* Column Headers */}
      <div className="px-3 py-2 border-b border-border/50 mb-2">
        <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
          <span className="w-20 flex-shrink-0">Project ID</span>
          <span className="w-40 flex-shrink-0">Project Name</span>
          <span className="w-24 flex-shrink-0">Department</span>
          <span className="w-20 flex-shrink-0 text-right">Budget</span>
          <span className="w-24 flex-shrink-0 text-center">Progress</span>
          <span className="w-20 flex-shrink-0 text-center">Status</span>
          <span className="w-24 flex-shrink-0">Owner</span>
          <span className="w-32 flex-shrink-0">Timeline</span>
          <span className="w-4 flex-shrink-0"></span>
        </div>
      </div>
      
      <div className="space-y-1 max-h-[400px] overflow-y-auto">
        {filteredProjects.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FolderOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No projects found</p>
          </div>
        ) : (
          filteredProjects.map((project) => (
            <div
              key={project.id}
              onClick={() => onProjectClick(project.id)}
              onMouseEnter={() => setHoveredId(project.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`
                group cursor-pointer rounded-lg border transition-all relative
                ${selectedProjectId === project.id 
                  ? 'border-primary bg-primary/10 shadow-md' 
                  : hoveredId === project.id 
                    ? 'border-primary/30 bg-muted/50' 
                    : 'border-border hover:bg-muted/30'
                }
              `}
            >
              <div className="px-3 py-2.5">
                <div className="flex items-center gap-3">
                  {/* Fixed width columns for alignment */}
                  <span className="text-xs font-medium text-muted-foreground w-20 flex-shrink-0">
                    {project.id}
                  </span>
                  
                  <div className="w-40 flex-shrink-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {project.name}
                    </p>
                    {project.crossDepartments && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Users className="h-2.5 w-2.5" />
                        + {project.crossDepartments.join(', ')}
                      </p>
                    )}
                  </div>
                  
                  <span className="text-xs text-muted-foreground w-24 flex-shrink-0 truncate">
                    {project.department}
                  </span>
                  
                  <span className="text-sm font-semibold text-foreground w-20 flex-shrink-0 text-right">
                    {project.budget}
                  </span>
                  
                  {/* Progress indicator */}
                  <div className="w-24 flex-shrink-0 flex items-center justify-center">
                    <div className="flex items-center gap-1.5 w-full">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all ${
                            project.progress >= 75 ? 'bg-green-500' :
                            project.progress >= 50 ? 'bg-yellow-500' :
                            project.progress >= 25 ? 'bg-blue-500' :
                            'bg-gray-400'
                          }`}
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">{project.progress}%</span>
                    </div>
                  </div>
                  
                  <div className="w-20 flex-shrink-0 flex items-center justify-center">
                    <div className={`
                      flex items-center gap-1 px-2 py-0.5 rounded-full text-xs
                      ${getStatusColor(project.status)}
                    `}>
                      {getStatusIcon(project.status)}
                      <span className="capitalize">{project.status}</span>
                    </div>
                  </div>
                  
                  <span className="text-xs text-muted-foreground w-24 flex-shrink-0 truncate">
                    {project.owner}
                  </span>
                  
                  <span className="text-xs text-muted-foreground w-32 flex-shrink-0 flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(project.startDate).toLocaleDateString('en-US', { month: 'short' })} - 
                    {new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </span>
                  
                  <ChevronRight className={`
                    h-4 w-4 w-4 flex-shrink-0 transition-all
                    ${hoveredId === project.id 
                      ? 'text-primary' 
                      : 'text-muted-foreground/50'
                    }
                  `} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      
      {/* Summary footer */}
      {filteredProjects.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border/50 flex justify-between items-center text-xs text-muted-foreground">
          <span>{filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''}</span>
          <div className="flex gap-3">
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              {filteredProjects.filter(p => p.status === 'active').length} Active
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              {filteredProjects.filter(p => p.status === 'planned').length} Planned
            </span>
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-gray-500 rounded-full" />
              {filteredProjects.filter(p => p.status === 'completed').length} Completed
            </span>
            <span className="text-purple-600 font-medium">
              Total: {filteredProjects.reduce((sum, p) => {
                const amount = parseInt(p.budget.replace(/[₹L,]/g, '')) || 0;
                return sum + amount;
              }, 0)}L
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}