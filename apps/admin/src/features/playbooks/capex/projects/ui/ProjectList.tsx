import { AopProject } from '@/src/features/playbooks/capex/projects/model/types';

import { Badge, getStatusBadgeVariant, type SemanticStatus, linearTokens, LinearTable, LinearTableColumn, Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@synteraiq/design-system";
import { FolderOpen, MoreVertical, FileText, Edit2, RefreshCw } from 'lucide-react';
import React, { useState, useCallback } from 'react';
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';
import { useRouter, useParams } from 'next/navigation';
import { ProjectSpreadsheetView } from './ProjectSpreadsheetView';
import { UpdateProjectDialog } from './UpdateProjectDialog/UpdateProjectDialog';
import { useProjectIQ } from '@/src/features/playbooks/capex/providers/ProjectIQContext';
import { useSyncBudgetFromAOP } from '../api/useSyncBudgetFromAOP';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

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
    /** Current fiscal year from backend metadata (single source of truth) */
    currentFiscalYear: number;
    /** Playbook slug for fetching project detail in Edit dialog (default: capex) */
    playbookSlug?: string;
    /** Workspace slug for scoped AOP metadata in Edit dialog */
    workspaceSlug?: string;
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
    currentFiscalYear,
    playbookSlug: playbookSlugProp,
    workspaceSlug: workspaceSlugProp,
}: ProjectListProps) {
  // Ensure project is always an array
  const safeProjects = Array.isArray(project) ? project : [];
  const currencySymbol = useCurrencySymbol();
  const router = useRouter();
  const params = useParams();
  const slug = (params?.slug as string) ?? '';
  const playbookSlug = playbookSlugProp ?? (params?.playbookSlug as string) ?? 'capex';
  const workspaceSlug =
    workspaceSlugProp ?? (params as { workspaceSlug?: string }).workspaceSlug;

  // State for project spreadsheet view dialog
  const [spreadsheetDialogOpen, setSpreadsheetDialogOpen] = useState(false);
  const [selectedProjectForSpreadsheet, setSelectedProjectForSpreadsheet] = useState<AopProject | null>(null);

  // State for update project dialog
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [projectToUpdate, setProjectToUpdate] = useState<AopProject | null>(null);

  // Get search state from context for clearFilters callback
  const { setSearchQuery, refetchProjectsInPlace } = useProjectIQ();

  const { hasPermissions } = usePermissions();
  const { isLoadingInitialAuth } = useAuth();
  const canUpdateProject = hasPermissions(PERMISSIONS.CAPEX_PROJECT.UPDATE);
  /** Sync mutates BudgetAllocation; allow project editors or budget allocators (matches typical role splits). */
  const canSyncBudgetFromAop = hasPermissions([
    PERMISSIONS.BUDGET.UPDATE,
    PERMISSIONS.CAPEX_PROJECT.UPDATE,
  ]);

  // Sync budget mutation hook
  const syncBudgetMutation = useSyncBudgetFromAOP();

  // Handler for syncing budget (memoized to prevent unnecessary re-renders); navigate to Budget tab on success
  const handleSyncBudget = useCallback((e: React.MouseEvent, project: AopProject) => {
    e.stopPropagation();
    const slug = params?.slug as string;
    const base = slug && playbookSlug ? `/${slug}/playbooks/${playbookSlug}` : '';
    syncBudgetMutation.mutate(
      {
        projectId: project.id,
        fiscalYear: currentFiscalYear,
        reason: `Manual sync from AOP projects list (FY${currentFiscalYear})`
      },
      {
        onSuccess: () => {
          if (base) {
            router.push(`${base}/budget`);
          }
        }
      }
    );
  }, [syncBudgetMutation, currentFiscalYear, params?.slug, playbookSlug, router]);

  // All filtering is backend-driven now, so use projects directly from props (already filtered)
  const filteredProjects = safeProjects;

  // Clear search (used in empty state)
  const clearFilters = useCallback(() => {
    setSearchQuery('');
  }, [setSearchQuery]);

  // Handle update success — refetch current page only (avoid jumping to page 1)
  const handleUpdateSuccess = useCallback(() => {
    refetchProjectsInPlace();
    setUpdateDialogOpen(false);
    setProjectToUpdate(null);
  }, [refetchProjectsInPlace]);

  const columns: LinearTableColumn<AopProject>[] = [
    {
      key: 'project_no',
      label: 'Number',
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
      label: 'Name',
      sortable: true,
      sortKey: 'name',
      width: '280px',
      getTooltip: (project: AopProject) => project.name || undefined,
      render: (project: AopProject) => {
        // Truncate project name to 30 chars with ellipsis; full name shown on hover via getTooltip
        const truncatedName = project.name && project.name.length > 30
          ? `${project.name.substring(0, 30)}...`
          : project.name;

        return (
          <span className={linearTokens.table.column.text.primary}>
            {truncatedName}
          </span>
        );
      }
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      sortKey: 'department_code',
      width: '180px',
      render: (project: AopProject) => (
        <div className="flex flex-col">
          <span className={linearTokens.table.column.text.primary}>
            {project.department_code || '—'}
          </span>
          {project.department_name && (
            <span className="text-[10px] text-muted-foreground truncate" title={project.department_name}>
              {project.department_name}
            </span>
          )}
        </div>
      )
    },
    {
      key: 'budget_type',
      label: 'Budget type',
      width: '100px',
      render: (project: AopProject) => {
        const bt = (project.budget_type || 'budgeted').toLowerCase();
        return (
          <Badge
            variant={bt === 'unbudgeted' ? 'outline' : 'secondary'}
            className="text-xs font-normal"
          >
            {bt === 'unbudgeted' ? 'Unbudgeted' : 'Budgeted'}
          </Badge>
        );
      }
    },
    {
      key: 'total_budget',
      label: 'Total Budget',
      width: '140px',
      align: 'right',
      render: (project: AopProject) => {
        const isZeroish = (s?: string) =>
          !s?.trim() || s.trim() === '₹0' || s.trim() === '₹0.00';
        const tb = project.total_budget_display;
        const tp = project.total_planned_display;
        const fy = project.fiscal_year_planned_display;
        const text =
          !isZeroish(tb)
            ? tb!
            : !isZeroish(tp)
              ? tp!
              : !isZeroish(fy)
                ? fy!
                : tb || '₹0';
        return (
          <div className="text-right">
            <span className={`${linearTokens.table.column.text.primary} font-medium`}>
              {text}
            </span>
          </div>
        );
      }
    },
    {
      key: 'total_available',
      label: 'Total Available',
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
      key: 'total_allocated',
      label: 'Total Allocated',
      width: '140px',
      align: 'right',
      render: (project: AopProject) => (
        <div className="text-right">
          <span className={`${linearTokens.table.column.text.primary} font-medium`}>
            {project.total_allocated_display || '₹0'}
          </span>
        </div>
      )
    },
    {
      key: 'total_reserved',
      label: 'Total Reserved',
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
      // Navigate to proposals filtered by this project
      router.push(`/${slug}/playbooks/${playbookSlug}/proposals?project_id=${project.id}`);
    };

    const handleViewProject = (e: React.MouseEvent) => {
      e.stopPropagation();
      // Open project spreadsheet view dialog
      setSelectedProjectForSpreadsheet(project);
      setSpreadsheetDialogOpen(true);
    };

    const handleEdit = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!canUpdateProject || isLoadingInitialAuth) return;
      setProjectToUpdate(project);
      setUpdateDialogOpen(true);
    };

    const actionsDisabled = isLoadingInitialAuth;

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
              disabled={actionsDisabled || !canUpdateProject}
              title={
                !canUpdateProject && !actionsDisabled
                  ? 'You need permission to edit projects (capex.project.update)'
                  : undefined
              }
            >
              <Edit2 className="h-4 w-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => handleSyncBudget(e, project)}
              disabled={
                syncBudgetMutation.isPending || actionsDisabled || !canSyncBudgetFromAop
              }
              title={
                !canSyncBudgetFromAop && !actionsDisabled
                  ? 'You need permission to sync budget (budget allocation update or project update)'
                  : undefined
              }
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${syncBudgetMutation.isPending ? 'animate-spin' : ''}`} />
              {syncBudgetMutation.isPending ? 'Syncing...' : 'Sync Budget'}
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
        <LinearTable
          data={filteredProjects}
          columns={columns}
          itemName="projects"
          onRowClick={onSelectProject}
          selectedItem={selectedProject}
          getItemId={(item) => String(item.id)}
          headerActions={additionalActions}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={onSort}
          renderRowActions={renderRowActions}
          // Built-in pagination
          pagination={onPageChange && onPageSizeChange && totalCount !== undefined ? {
            currentPage,
            totalPages,
            pageSize,
            totalCount,
            onPageChange,
            onPageSizeChange,
            pageSizeOptions: [10, 25, 50, 100],
          } : undefined}
        />
      )}
      
      {/* Project Spreadsheet View Dialog */}
      <ProjectSpreadsheetView
        open={spreadsheetDialogOpen}
        onOpenChange={setSpreadsheetDialogOpen}
        projectId={selectedProjectForSpreadsheet?.id || null}
        projectName={selectedProjectForSpreadsheet?.name}
      />

      {/* Update Project Dialog */}
      <UpdateProjectDialog
        isOpen={updateDialogOpen}
        onClose={() => {
          setUpdateDialogOpen(false);
          setProjectToUpdate(null);
        }}
        project={projectToUpdate}
        onSuccess={handleUpdateSuccess}
        currentFiscalYear={currentFiscalYear}
        playbookSlug={playbookSlug}
        workspaceSlug={workspaceSlug}
      />
    </>
  );
}