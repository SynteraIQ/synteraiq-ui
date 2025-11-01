import { AopProject } from '@/src/features/capex/projects/model/types';
import { Badge, Button, formatCurrency, getStatusBadgeVariant, type SemanticStatus, linearTokens, LinearTableColumn } from "@synteraiq/design-system";
import { FolderOpen, Info } from 'lucide-react';
import React, { useState, useMemo } from 'react';

interface ProjectListProps {
    project?: AopProject[];
    selectedProject: AopProject | null;
    onSelectProject: (project: AopProject) => void;
}

export function ProjectList({
    project = [],
    selectedProject,
    onSelectProject,
}: ProjectListProps) {
  // Ensure project is always an array
  const safeProjects = Array.isArray(project) ? project : [];

  // Infinite scroll state (Linear-style)
  const [itemsToShow, setItemsToShow] = useState<number>(50);

  // Infinite scroll
  const displayedProjects = useMemo(() => {
    return safeProjects.slice(0, itemsToShow);
  }, [safeProjects, itemsToShow]);

  const hasMore = displayedProjects.length < safeProjects.length;
  const totalCount = safeProjects.length;

  const columns: LinearTableColumn<AopProject>[] = [
    {
      key: 'project',
      label: 'Project',
      render: (project: AopProject) => (
        <div className={linearTokens.table.column.iconText.textContainer}>
          <p className={linearTokens.table.column.iconText.primary}>{project.name}</p>
          <p className={linearTokens.table.column.iconText.secondary}>
            {project.project_no || 'No ID'} • {project.department_name || project.department || 'No Dept'}
          </p>
        </div>
      )
    },
    {
      key: 'total_budget',
      label: 'Budget',
      render: (project: AopProject) => (
        <span className="text-sm font-medium text-foreground">
          {project.total_budget_display || project.budgetDisplay || formatCurrency(project.total_budget || 0)}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (project: AopProject) => {
        const semantic: SemanticStatus = project.statusSemantic || 'neutral';
        const statusLabel = project.statusLabel || project.status || 'Unknown';
        return (
          <Badge variant={getStatusBadgeVariant(semantic)}>
            {statusLabel}
          </Badge>
        );
      }
    },
    {
      key: 'type',
      label: 'Type',
      render: (project: AopProject) => (
        <span className={linearTokens.table.column.text.primary}>
          {project.type || '—'}
        </span>
      )
    },
  ];

  return (
    <div className="space-y-3">
      {/* Top Filter Bar (Linear-style) */}
      <div className="flex items-center justify-between gap-3">
        {/* Left: Info + count */}
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
          <p className={linearTokens.text.body.small}>
            {totalCount} projects
          </p>
        </div>
      </div>

      {/* Projects Table */}
      {safeProjects.length === 0 ? (
        <div className="p-16 text-center">
          <FolderOpen className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className={`${linearTokens.text.body.primary} mb-2`}>
            No projects yet
          </h3>
          <p className={linearTokens.text.body.secondary}>
            Projects will appear here when uploaded
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Table */}
          <div className="border border-border/40 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border/40">
                <tr>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Project</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Budget</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Type</th>
                </tr>
              </thead>
              <tbody>
                {displayedProjects.map((proj) => (
                  <tr 
                    key={proj.id}
                    onClick={() => onSelectProject(proj)}
                    className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors ${
                      selectedProject?.id === proj.id ? 'bg-muted/50' : ''
                    }`}
                  >
                    <td className="px-0 py-2">{columns[0]?.render?.(proj)}</td>
                    <td className="px-0 py-2">{columns[1]?.render?.(proj)}</td>
                    <td className="px-0 py-2">{columns[2]?.render?.(proj)}</td>
                    <td className="px-0 py-2">{columns[3]?.render?.(proj)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center py-4">
              <Button
                variant="outline"
                onClick={() => setItemsToShow(prev => prev + 50)}
                className="h-9 text-sm"
              >
                Load more ({safeProjects.length - displayedProjects.length} remaining)
              </Button>
            </div>
          )}
          
          {/* Summary */}
          <div className="flex justify-center">
            <span className={linearTokens.text.body.small}>
              Showing {displayedProjects.length} of {totalCount} projects
            </span>
          </div>
        </div>
      )}
    </div>
  );
}