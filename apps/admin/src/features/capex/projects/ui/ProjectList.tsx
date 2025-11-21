import { AopProject } from '@/src/features/capex/projects/model/types';

import { Badge, getStatusBadgeVariant, type SemanticStatus, linearTokens, LinearTable, LinearTableColumn, Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Pagination } from "@synteraiq/design-system";
import type { RowChatContext } from '@synteraiq/design-system';
import { FolderOpen, MoreVertical, FileText, Edit2 } from 'lucide-react';
import React, { useState, useMemo, useCallback } from 'react';
import { useCurrencySymbol } from '@/src/shared/hooks/useAccountSettings';
import { useRouter, useParams } from 'next/navigation';
import { ProjectSpreadsheetView } from './ProjectSpreadsheetView';
import { useProjectIQ } from '@/src/capex/providers/ProjectIQContext';

interface ProjectListProps {
    project?: AopProject[];
    selectedProject: AopProject | null;
    onSelectProject: (project: AopProject) => void;
    additionalActions?: React.ReactNode;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    onSort?: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
    totalCount?: number;
    currentPage?: number;
    totalPages?: number;
    pageSize?: number;
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
}

export function ProjectList({
    project = [],
    selectedProject,
    onSelectProject,
    additionalActions,
    sortBy = 'created_at',
    sortOrder = 'asc',
    onSort,
    totalCount,
    currentPage = 1,
    totalPages = 1,
    pageSize = 25,
    onPageChange,
    onPageSizeChange,
}: ProjectListProps) {
  // Ensure project is always an array
  const safeProjects = Array.isArray(project) ? project : [];
  const currencySymbol = useCurrencySymbol();
  const router = useRouter();
  const params = useParams();
  
  // Extract route params
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string || 'capex';

  // State for project spreadsheet view dialog
  const [spreadsheetDialogOpen, setSpreadsheetDialogOpen] = useState(false);
  const [selectedProjectForSpreadsheet, setSelectedProjectForSpreadsheet] = useState<AopProject | null>(null);

  // Get filter state from context for clearFilters callback
  const { handleFilterChange, setSearchQuery } = useProjectIQ();

  // All filtering is backend-driven now, so use projects directly from props (already filtered)
  const filteredProjects = safeProjects;

  // Clear all filters (used in empty state)
  const clearFilters = useCallback(() => {
    setSearchQuery('');
    handleFilterChange('departments', 'all');
    handleFilterChange('priorities', 'all');
  }, [setSearchQuery, handleFilterChange]);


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
      key: 'project_no',
      label: 'Project No',
      sortable: true,
      sortKey: 'project_no',
      width: '120px',
      render: (project: AopProject) => (
        <span className={linearTokens.table.column.text.primary}>
          {project.project_no || '—'}
        </span>
      )
    },
    {
      key: 'name',
      label: 'Project Name',
      sortable: true,
      sortKey: 'name',
      width: '300px',
      render: (project: AopProject) => {
        // Truncate project name to 25 chars with ellipsis for more space
        const truncatedName = project.name && project.name.length > 25
          ? `${project.name.substring(0, 25)}...`
          : project.name;

        return (
          <span className={linearTokens.table.column.text.primary} title={project.name}>
            {truncatedName}
          </span>
        );
      }
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      sortKey: 'department_name',
      width: '150px',
      render: (project: AopProject) => (
        <span className={linearTokens.table.column.text.primary}>
          {project.department_name || project.department || '—'}
        </span>
      )
    },
    {
      key: 'total_budget',
      label: 'Total Budget',
      sortable: true,
      sortKey: 'total_budget',
      width: '140px',
      align: 'right',
      render: (project: AopProject) => (
        <div className="text-right">
          <span className={`${linearTokens.table.column.text.primary} font-medium`}>
            {project.total_budget_display || project.budgetDisplay || '₹0'}
          </span>
        </div>
      )
    },
    {
      key: 'total_available',
      label: 'Available',
      sortable: true,
      sortKey: 'total_available',
      width: '140px',
      align: 'right',
      render: (project: AopProject) => {
        const hasAvailable = (project.total_available || 0) > 0;
        return (
          <div className="text-right">
            <span className={`font-medium ${
              hasAvailable
                ? 'text-green-600 dark:text-green-400'
                : 'text-muted-foreground'
            }`}>
              {project.total_available_display || '₹0'}
            </span>
          </div>
        );
      }
    },
    {
      key: 'total_approved',
      label: 'Approved',
      sortable: true,
      sortKey: 'total_approved',
      width: '140px',
      align: 'right',
      render: (project: AopProject) => (
        <div className="text-right">
          <span className={`${linearTokens.table.column.text.primary} font-medium`}>
            {project.total_approved_display || '₹0'}
          </span>
        </div>
      )
    },
    {
      key: 'total_reserved',
      label: 'Reserved',
      sortable: true,
      sortKey: 'total_reserved',
      width: '140px',
      align: 'right',
      render: (project: AopProject) => {
        const hasReserved = (project.total_reserved || 0) > 0;
        return (
          <div className="text-right">
            <span className={`font-medium ${
              hasReserved
                ? 'text-orange-600 dark:text-orange-400'
                : 'text-muted-foreground'
            }`}>
              {project.total_reserved_display || '₹0'}
            </span>
          </div>
        );
      }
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

    const handleViewProject = (e: React.MouseEvent) => {
      e.stopPropagation();
      // Open project spreadsheet view dialog
      setSelectedProjectForSpreadsheet(project);
      setSpreadsheetDialogOpen(true);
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
              onClick={handleViewProject}
            >
              <FileText className="h-4 w-4 mr-2" />
              View Project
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
    <>

      {/* Empty State for Filtered Results */}
      {filteredProjects.length === 0 && safeProjects.length > 0 && (
        <div className="flex items-center justify-center py-12 border border-border/40 rounded-lg bg-background">
          <div className="text-center">
            <div className="text-sm font-medium text-foreground mb-1">No projects match your filters</div>
            <div className="text-xs text-muted-foreground mb-3">Try adjusting your search or filter criteria</div>
            <Button
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="h-7 text-xs"
            >
              Clear all filters
            </Button>
          </div>
        </div>
      )}

      {/* Projects Table */}
      {filteredProjects.length > 0 && (
        <>
          <LinearTable
            data={filteredProjects}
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

          {/* Pagination Controls */}
          {totalPages > 1 && onPageChange && onPageSizeChange && totalCount !== undefined && (
            <div className="mt-4 pt-4 border-t">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={pageSize}
                totalCount={totalCount}
                onPageChange={onPageChange}
                onPageSizeChange={onPageSizeChange}
                pageSizeOptions={[10, 25, 50, 100]}
                showPageSizeSelector={true}
                showResultsCount={true}
                maxPageButtons={7}
              />
            </div>
          )}
        </>
      )}
      
      {/* Project Spreadsheet View Dialog */}
      <ProjectSpreadsheetView
        open={spreadsheetDialogOpen}
        onOpenChange={setSpreadsheetDialogOpen}
        projectId={selectedProjectForSpreadsheet?.id || null}
        projectName={selectedProjectForSpreadsheet?.name}
      />
    </>
  );
}