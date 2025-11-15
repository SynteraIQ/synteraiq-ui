import { AopProject } from '@/src/features/capex/projects/model/types';
import { Badge, getStatusBadgeVariant, type SemanticStatus, linearTokens, LinearTable, LinearTableColumn } from "@synteraiq/design-system";
import { FolderOpen } from 'lucide-react';
import React from 'react';
import { useCurrencySymbol } from '@/src/shared/hooks/useAccountSettings';

interface ProjectListProps {
    project?: AopProject[];
    selectedProject: AopProject | null;
    onSelectProject: (project: AopProject) => void;
    additionalActions?: React.ReactNode;
}

export function ProjectList({
    project = [],
    selectedProject,
    onSelectProject,
    additionalActions,
}: ProjectListProps) {
  // Ensure project is always an array
  const safeProjects = Array.isArray(project) ? project : [];
  const currencySymbol = useCurrencySymbol();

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
      key: 'total_planned',
      label: 'Planned',
      render: (project: AopProject) => (
        <span className="text-sm font-medium text-foreground">
          {project.total_budget_display || project.budgetDisplay || `${currencySymbol}0`}
        </span>
      )
    },
    {
      key: 'total_allocated',
      label: 'Allocated',
      render: (project: AopProject) => (
        <span className="text-sm font-medium text-orange-600">
          {project.total_allocated_display || `${currencySymbol}0`}
        </span>
      )
    },
    {
      key: 'total_available',
      label: 'Available',
      render: (project: AopProject) => (
        <span className="text-sm font-medium text-green-600">
          {project.total_available_display || `${currencySymbol}0`}
        </span>
      )
    },
    {
      key: 'total_reserved',
      label: 'Reserved',
      render: (project: AopProject) => (
        <span className="text-sm font-medium text-blue-600">
          {project.total_reserved_display || `${currencySymbol}0`}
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

  // Empty state check
  if (safeProjects.length === 0) {
    return (
      <div className="flex flex-col h-full">
        {/* Header with actions - always show upload button */}
        {additionalActions && (
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h2 className="text-sm font-medium text-foreground">Projects</h2>
            <div className="flex items-center gap-2">
              {additionalActions}
            </div>
          </div>
        )}
        {/* Empty state content */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <FolderOpen className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className={`${linearTokens.text.body.primary} mb-2`}>
              No projects yet
            </h3>
            <p className={linearTokens.text.body.secondary}>
              Upload your first AOP to get started
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <LinearTable
      data={safeProjects}
      columns={columns}
      itemName="projects"
      onRowClick={onSelectProject}
      selectedItem={selectedProject}
      getItemId={(item) => item.id}
      headerActions={additionalActions}
    />
  );
}