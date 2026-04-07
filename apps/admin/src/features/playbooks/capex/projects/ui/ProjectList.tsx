import { AopProject, AopProjectYear } from '@/src/features/playbooks/capex/projects/model/types';

import { Badge, linearTokens, LinearTable, LinearTableColumn, Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@synteraiq/design-system";
import { FolderOpen, MoreVertical, FileText, Edit2 } from 'lucide-react';
import React, { useState, useCallback, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ProjectSpreadsheetView } from './ProjectSpreadsheetView';
import { UpdateProjectDialog } from './UpdateProjectDialog/UpdateProjectDialog';
import { useProjectIQ } from '@/src/features/playbooks/capex/providers/ProjectIQContext';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useAccessibleDepartments } from '@/src/features/platform/auth/hooks/useAccessibleDepartments';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { formatInrCrL } from '@/src/features/playbooks/capex/projects/utils/inrCrLFormat';

function projectYearForFy(project: AopProject, fy: number): AopProjectYear | undefined {
  const years = project.years;
  if (!Array.isArray(years)) return undefined;
  return years.find((y) => y.fiscal_year === fy);
}

function yearAmountDisplay(
  y: AopProjectYear | undefined,
  kind: 'planned' | 'allocated' | 'reserved' | 'available'
): string {
  if (!y) return '—';
  if (kind === 'planned') {
    const d = y.planned_display?.trim();
    if (d) return d;
    if (y.planned != null && Number.isFinite(Number(y.planned))) return formatInrCrL(Number(y.planned));
    return '—';
  }
  if (kind === 'allocated') {
    const d = y.allocated_display?.trim();
    if (d) return d;
    if (y.allocated != null && Number.isFinite(Number(y.allocated))) return formatInrCrL(Number(y.allocated));
    return '—';
  }
  if (kind === 'reserved') {
    const d = y.reserved_display?.trim();
    if (d) return d;
    if (y.reserved != null && Number.isFinite(Number(y.reserved))) return formatInrCrL(Number(y.reserved));
    return '—';
  }
  const d = y.available_budget_display?.trim();
  if (d) return d;
  if (y.available_budget != null && Number.isFinite(Number(y.available_budget))) {
    return formatInrCrL(Number(y.available_budget));
  }
  return '—';
}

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
    /** Highlighted FY for per-year columns (matches Budget list). */
    highlightFiscalYear: number;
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
    highlightFiscalYear,
    playbookSlug: playbookSlugProp,
    workspaceSlug: workspaceSlugProp,
}: ProjectListProps) {
  // Ensure project is always an array
  const safeProjects = Array.isArray(project) ? project : [];
  const router = useRouter();
  const params = useParams();
  const { hasNoDepartmentAccess } = useAccessibleDepartments();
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

  const columns: LinearTableColumn<AopProject>[] = useMemo(() => {
    const fy = highlightFiscalYear;
    return [
      {
        key: 'project_no',
        label: 'Number',
        sortable: true,
        sortKey: 'project_no',
        width: '120px',
        render: (row: AopProject) => (
          <span className={linearTokens.table.column.text.primary}>
            {row.project_no || '—'}
          </span>
        ),
      },
      {
        key: 'name',
        label: 'Name',
        sortable: true,
        sortKey: 'name',
        width: '280px',
        getTooltip: (row: AopProject) => row.name || undefined,
        render: (row: AopProject) => {
          const truncatedName =
            row.name && row.name.length > 30 ? `${row.name.substring(0, 30)}...` : row.name;
          return (
            <span className={linearTokens.table.column.text.primary}>{truncatedName}</span>
          );
        },
      },
      {
        key: 'department',
        label: 'Department',
        sortable: true,
        sortKey: 'department_code',
        width: '180px',
        render: (row: AopProject) => (
          <div className="flex flex-col">
            <span className={linearTokens.table.column.text.primary}>
              {row.department_code || '—'}
            </span>
            {row.department_name && (
              <span
                className="text-[10px] text-muted-foreground truncate"
                title={row.department_name}
              >
                {row.department_name}
              </span>
            )}
          </div>
        ),
      },
      {
        key: 'budget_type',
        label: 'Budget type',
        width: '100px',
        render: (row: AopProject) => {
          const bt = (row.budget_type || 'budgeted').toLowerCase();
          return (
            <Badge
              variant={bt === 'unbudgeted' ? 'outline' : 'secondary'}
              className="text-xs font-normal"
            >
              {bt === 'unbudgeted' ? 'Unbudgeted' : 'Budgeted'}
            </Badge>
          );
        },
      },
      {
        key: 'total_budget',
        label: 'Total Budget',
        headerHelp:
          'Sum of planned amounts across all fiscal years for this AOP project. FY columns use year rows from the same AOP data.',
        width: '140px',
        align: 'right',
        render: (row: AopProject) => {
          const isZeroish = (s?: string) =>
            !s?.trim() || s.trim() === '₹0' || s.trim() === '₹0.00';
          const tb = row.total_budget_display;
          const tp = row.total_planned_display;
          const fyd = row.fiscal_year_planned_display;
          const text =
            !isZeroish(tb)
              ? tb!
              : !isZeroish(tp)
                ? tp!
                : !isZeroish(fyd)
                  ? fyd!
                  : tb || '₹0';
          return (
            <div className="text-right">
              <span className={`${linearTokens.table.column.text.primary} font-semibold text-blue-600 tabular-nums`}>
                {text}
              </span>
            </div>
          );
        },
      },
      {
        key: 'total_allocated',
        label: 'Total Allocated',
        width: '140px',
        align: 'right',
        render: (row: AopProject) => (
          <div className="text-right">
            <span className="text-green-600 font-medium tabular-nums">
              {row.total_allocated_display || '₹0'}
            </span>
          </div>
        ),
      },
      {
        key: 'total_reserved',
        label: 'Total Reserved',
        width: '140px',
        align: 'right',
        render: (row: AopProject) => {
          const hasReserved = (row.total_reserved || 0) > 0;
          return (
            <div className="text-right">
              <span
                className={`font-medium tabular-nums ${
                  hasReserved ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'
                }`}
              >
                {row.total_reserved_display || '₹0'}
              </span>
            </div>
          );
        },
      },
      {
        key: 'total_available',
        label: 'Total Available',
        width: '140px',
        align: 'right',
        render: (row: AopProject) => {
          const hasAvailable = (row.total_available || 0) > 0;
          return (
            <div className="text-right">
              <span
                className={`font-medium tabular-nums ${
                  hasAvailable ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'
                }`}
              >
                {row.total_available_display || '₹0'}
              </span>
            </div>
          );
        },
      },
      {
        key: `fy_${fy}_budget`,
        label: `FY${fy} Budget`,
        width: '130px',
        align: 'right',
        sortable: false,
        render: (row: AopProject) => {
          const y = projectYearForFy(row, fy);
          return (
            <div className="font-medium text-right text-amber-600 tabular-nums">
              {yearAmountDisplay(y, 'planned')}
            </div>
          );
        },
      },
      {
        key: `fy_${fy}_allocated`,
        label: `FY${fy} Allocated`,
        width: '130px',
        align: 'right',
        sortable: false,
        render: (row: AopProject) => {
          const y = projectYearForFy(row, fy);
          return (
            <div className="text-green-600 font-medium text-right tabular-nums">
              {yearAmountDisplay(y, 'allocated')}
            </div>
          );
        },
      },
      {
        key: `fy_${fy}_reserved`,
        label: `FY${fy} Reserved`,
        width: '130px',
        align: 'right',
        sortable: false,
        render: (row: AopProject) => {
          const y = projectYearForFy(row, fy);
          return (
            <div className="text-amber-600 font-medium text-right tabular-nums">
              {yearAmountDisplay(y, 'reserved')}
            </div>
          );
        },
      },
      {
        key: `fy_${fy}_available`,
        label: `FY${fy} Available`,
        width: '130px',
        align: 'right',
        sortable: false,
        render: (row: AopProject) => {
          const y = projectYearForFy(row, fy);
          return (
            <div className="font-medium text-right tabular-nums">
              {yearAmountDisplay(y, 'available')}
            </div>
          );
        },
      },
    ];
  }, [highlightFiscalYear]);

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
              {hasNoDepartmentAccess ? 'No department access' : 'No projects yet'}
            </h3>
            <p className={linearTokens.text.body.secondary}>
              {hasNoDepartmentAccess
                ? 'You are not assigned to a department. Contact an administrator to be added to a department to see projects here.'
                : 'Upload your first AOP to get started'}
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