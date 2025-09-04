import { AopProject } from '@/src/features/projects/model/types';
import { Card, Badge, formatCurrency, StatusIcon, getStatusBadgeVariant, getStatusContainerClasses, type SemanticStatus } from '@synteraiq/design-system';
import { cn } from '@synteraiq/design-system';
import { TrendingUp, Calendar, User } from 'lucide-react';

interface ProjectCardProps {
  project: AopProject;
  isSelected?: boolean;
  onClick?: (project: AopProject) => void;
}

export function ProjectCard({ project, isSelected = false, onClick }: ProjectCardProps) {
  // Backend should provide statusSemantic and statusLabel directly
  const semantic: SemanticStatus = project.statusSemantic || 'neutral';
  const statusLabel = project.statusLabel || project.status || 'Unknown';

  return (
    <Card 
      className={cn(
        "p-4 cursor-pointer transition-all hover:shadow-md border",
        getStatusContainerClasses(semantic),
        isSelected ? "ring-2 ring-primary border-primary" : "hover:border-primary/50"
      )}
      onClick={() => onClick?.(project)}
    >
      <div className="flex flex-col space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm text-foreground truncate">
              {project.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {project.project_no}
            </p>
          </div>
          <Badge variant={getStatusBadgeVariant(semantic)}>
            {statusLabel}
          </Badge>
        </div>

        {/* Description */}
        {project.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {project.description}
          </p>
        )}

        {/* Metadata */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <User className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">Dept:</span>
            <span className="font-medium truncate">
              {project.department_name || project.department || 'N/A'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" className="text-xs px-1.5 py-0.5">
              {project.type}
            </Badge>
          </div>
        </div>

        {/* Financial Info - Backend should provide formatted currency display */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-muted-foreground">Planned</div>
            <div className="text-sm font-semibold text-foreground">
              {project.plannedDisplay || formatCurrency(project.planned || 0)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Actuals</div>
            <div className="text-sm font-semibold text-foreground">
              {project.actualsDisplay || formatCurrency(project.total_actuals || 0)}
            </div>
          </div>
        </div>

        {/* Progress indicator - Backend should provide progressPercentage */}
        {project.progressPercentage !== undefined && (
          <div className="pt-2">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">
                {project.progressPercentage}%
              </span>
            </div>
            <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full transition-all"
                style={{
                  width: `${Math.min(project.progressPercentage, 100)}%`
                }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs px-1.5 py-0.5">
              {project.nature}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <StatusIcon semantic={semantic} className="h-3 w-3" />
            <span className="text-xs text-muted-foreground">
              v{project.version}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}