import { AopProject } from '@/src/features/capex/projects/model/types';
import { Badge, getStatusBadgeVariant, type SemanticStatus, linearTokens, LinearTable, LinearTableColumn, Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@synteraiq/design-system";
import type { RowChatContext } from '@synteraiq/design-system';
import { FolderOpen, MoreVertical, FileText, Calendar, Edit2 } from 'lucide-react';
import React from 'react';
import { useCurrencySymbol } from '@/src/shared/hooks/useAccountSettings';
import { useRouter, useParams } from 'next/navigation';

interface ProjectListProps {
    project?: AopProject[];
    selectedProject: AopProject | null;
    onSelectProject: (project: AopProject) => void;
    additionalActions?: React.ReactNode;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    onSort?: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
}

export function ProjectList({
    project = [],
    selectedProject,
    onSelectProject,
    additionalActions,
    sortBy = 'created_at',
    sortOrder = 'asc',
    onSort,
}: ProjectListProps) {
  // Ensure project is always an array
  const safeProjects = Array.isArray(project) ? project : [];
  const currencySymbol = useCurrencySymbol();
  const router = useRouter();
  const params = useParams();
  
  // Extract route params
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string || 'capex';
  const buildProjectRowChatContext = (project: AopProject): RowChatContext | null => {
    const contextId = project.id || project.project_no;
    if (!contextId) {
      return null;
    }

    const statusLabel = project.statusLabel || project.status;
    const subtitle = [project.department_name || project.department, statusLabel].filter(Boolean).join(' • ') || undefined;

    return {
      contextType: 'project',
      contextId: String(contextId),
      title: project.name || project.project_no || 'Project',
      subtitle,
      metadata: {
        project_id: project.id,
        project_no: project.project_no,
        status: statusLabel,
        type: project.type,
        department: project.department_name || project.department,
        planned: project.total_budget_display || project.budgetDisplay,
        allocated: project.total_allocated_display,
        reserved: project.total_reserved_display,
        available: project.total_available_display,
      },
    };
  };

  const columns: LinearTableColumn<AopProject>[] = [
    {
      key: 'project',
      label: 'Project',
      sortable: true,
      sortKey: 'name',
      render: (project: AopProject) => {
        // Truncate project name to 15 chars with ellipsis
        const truncatedName = project.name && project.name.length > 15 
          ? `${project.name.substring(0, 15)}...` 
          : project.name;
        
        return (
          <div className={linearTokens.table.column.iconText.textContainer}>
            <p className={linearTokens.table.column.iconText.primary} title={project.name}>
              {truncatedName}
            </p>
            <p className={linearTokens.table.column.iconText.secondary}>
              {project.project_no || 'No ID'} • {project.department_name || project.department || 'No Dept'}
            </p>
          </div>
        );
      }
    },
    {
      key: 'total_planned',
      label: 'Planned',
      sortable: true,
      sortKey: 'total_budget',
      render: (project: AopProject) => (
        <span className="text-sm font-medium text-foreground">
          {project.total_budget_display || project.budgetDisplay || `${currencySymbol}0`}
        </span>
      )
    },
    {
      key: 'project_cost',
      label: 'Cost (Ref)',
      render: (project: AopProject) => {
        const projectCostDisplay = (project as any).project_cost_display;
        if (!projectCostDisplay) {
          return <span className="text-sm text-muted-foreground">—</span>;
        }
        return (
          <span className="text-sm font-medium text-muted-foreground italic" title="Original cost from Excel in Lakhs (reference only)">
            {projectCostDisplay}
          </span>
        );
      }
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
      sortable: true,
      sortKey: 'status',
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
      sortable: true,
      sortKey: 'type',
      render: (project: AopProject) => (
        <span className={linearTokens.table.column.text.primary}>
          {project.type || '—'}
        </span>
      )
    },
  ];

  // Render actions menu for each project
  const renderRowActions = (project: AopProject) => {
    const handleViewProposals = (e: React.MouseEvent) => {
      e.stopPropagation();
      // Navigate to proposals with project filter
      // Using project_no or project name as search filter
      const searchParam = project.project_no || project.name || '';
      router.push(`/${slug}/playbooks/${playbookSlug}/proposals?search=${encodeURIComponent(searchParam)}`);
    };

    const handleViewProjectYears = (e: React.MouseEvent) => {
      e.stopPropagation();
      // Navigate to project details sidebar with years tab
      onSelectProject(project);
      // TODO: Open a specific tab for project years if we add tabs
    };

    const handleEdit = (e: React.MouseEvent) => {
      e.stopPropagation();
      // Disabled for now
    };

    return (
      <div className={linearTokens.table.actions.containerVisible}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => e.stopPropagation()}
              title="More actions"
              className={linearTokens.table.actions.button}
            >
              <MoreVertical className={linearTokens.table.actions.icon} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={handleViewProposals}
            >
              <FileText className="h-4 w-4 mr-2" />
              View Proposals
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleViewProjectYears}
            >
              <Calendar className="h-4 w-4 mr-2" />
              View AOP Project Years
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleEdit}
              disabled={true}
              className="opacity-50 cursor-not-allowed"
            >
              <Edit2 className="h-4 w-4 mr-2" />
              Edit
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  };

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
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSort={onSort}
      renderRowActions={renderRowActions}
      rowChat={{
        title: 'Chat about this project',
        getContext: (project) => buildProjectRowChatContext(project),
      }}
    />
  );
}