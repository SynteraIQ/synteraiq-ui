import { AopProject } from '@/src/features/capex/projects/model/types';
import { Badge, getStatusBadgeVariant, type SemanticStatus, linearTokens, LinearTable, LinearTableColumn, Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@synteraiq/design-system";
import type { RowChatContext } from '@synteraiq/design-system';
import { FolderOpen, MoreVertical, FileText, Edit2, Search, X } from 'lucide-react';
import React, { useState, useMemo, useCallback } from 'react';
import { useCurrencySymbol } from '@/src/shared/hooks/useAccountSettings';
import { useRouter, useParams } from 'next/navigation';
import { ProjectSpreadsheetView } from './ProjectSpreadsheetView';

interface ProjectListProps {
    project?: AopProject[];
    selectedProject: AopProject | null;
    onSelectProject: (project: AopProject) => void;
    additionalActions?: React.ReactNode;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    onSort?: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
    totalCount?: number;
    hasMore?: boolean;
    isLoadingMore?: boolean;
    onLoadMore?: () => Promise<void>;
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
    hasMore = false,
    isLoadingMore = false,
    onLoadMore,
}: ProjectListProps) {
  // Ensure project is always an array
  const safeProjects = Array.isArray(project) ? project : [];
  const currencySymbol = useCurrencySymbol();
  const router = useRouter();
  const params = useParams();
  
  // Extract route params
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string || 'capex';
  
  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [natureFilter, setNatureFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  
  // State for project spreadsheet view dialog
  const [spreadsheetDialogOpen, setSpreadsheetDialogOpen] = useState(false);
  const [selectedProjectForSpreadsheet, setSelectedProjectForSpreadsheet] = useState<AopProject | null>(null);
  // Extract unique filter values from projects
  const filterOptions = useMemo(() => {
    const departments = new Set<string>();
    const statuses = new Set<string>();
    const types = new Set<string>();
    const natures = new Set<string>();
    const priorities = new Set<string>();

    safeProjects.forEach(project => {
      if (project.department_name || project.department) {
        departments.add(project.department_name || project.department || '');
      }
      if (project.statusLabel || project.status) {
        statuses.add(project.statusLabel || project.status || '');
      }
      if (project.type) {
        types.add(project.type);
      }
      if ((project as any).nature) {
        natures.add((project as any).nature);
      }
      if (project.priority) {
        priorities.add(project.priority);
      }
    });

    return {
      departments: Array.from(departments).sort(),
      statuses: Array.from(statuses).sort(),
      types: Array.from(types).sort(),
      natures: Array.from(natures).sort(),
      priorities: Array.from(priorities).sort(),
    };
  }, [safeProjects]);

  // Filter projects based on filter state
  const filteredProjects = useMemo(() => {
    return safeProjects.filter(project => {
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesSearch = 
          project.name?.toLowerCase().includes(query) ||
          project.project_no?.toLowerCase().includes(query) ||
          project.description?.toLowerCase().includes(query) ||
          (project.department_name || project.department)?.toLowerCase().includes(query) ||
          (project as any).location?.toLowerCase().includes(query) ||
          (project as any).wbs_number?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Department filter
      if (departmentFilter !== 'all') {
        const dept = project.department_name || project.department;
        if (dept !== departmentFilter) return false;
      }

      // Status filter
      if (statusFilter !== 'all') {
        const status = project.statusLabel || project.status;
        if (status !== statusFilter) return false;
      }

      // Type filter
      if (typeFilter !== 'all') {
        if (project.type !== typeFilter) return false;
      }

      // Nature filter
      if (natureFilter !== 'all') {
        if ((project as any).nature !== natureFilter) return false;
      }

      // Priority filter
      if (priorityFilter !== 'all') {
        if (project.priority !== priorityFilter) return false;
      }

      return true;
    });
  }, [safeProjects, searchQuery, departmentFilter, statusFilter, typeFilter, natureFilter, priorityFilter]);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setDepartmentFilter('all');
    setStatusFilter('all');
    setTypeFilter('all');
    setNatureFilter('all');
    setPriorityFilter('all');
  }, []);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return searchQuery.trim() !== '' ||
      departmentFilter !== 'all' ||
      statusFilter !== 'all' ||
      typeFilter !== 'all' ||
      natureFilter !== 'all' ||
      priorityFilter !== 'all';
  }, [searchQuery, departmentFilter, statusFilter, typeFilter, natureFilter, priorityFilter]);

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
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 p-4 bg-muted/30 rounded-lg border border-border/40 mb-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>

        {/* Department Filter */}
        <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
          <SelectTrigger className="w-[140px] h-8 text-sm">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {filterOptions.departments.map(dept => (
              <SelectItem key={dept} value={dept}>{dept}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status Filter */}
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px] h-8 text-sm">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {filterOptions.statuses.map(status => (
              <SelectItem key={status} value={status}>{status}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Type Filter */}
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[120px] h-8 text-sm">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {filterOptions.types.map(type => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Nature Filter */}
        {filterOptions.natures.length > 0 && (
          <Select value={natureFilter} onValueChange={setNatureFilter}>
            <SelectTrigger className="w-[120px] h-8 text-sm">
              <SelectValue placeholder="Nature" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Natures</SelectItem>
              {filterOptions.natures.map(nature => (
                <SelectItem key={nature} value={nature}>{nature}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Priority Filter */}
        {filterOptions.priorities.length > 0 && (
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[120px] h-8 text-sm">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              {filterOptions.priorities.map(priority => (
                <SelectItem key={priority} value={priority}>{priority}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-8 text-xs"
          >
            <X className="h-3.5 w-3.5 mr-1" />
            Clear
          </Button>
        )}

        {/* Results Count */}
        <div className="text-xs text-muted-foreground ml-auto">
          {filteredProjects.length} of {totalCount !== undefined ? totalCount : safeProjects.length} projects
        </div>
      </div>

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

          {/* Load More Button */}
          {hasMore && onLoadMore && (
            <div className="flex justify-center py-4">
              <Button
                variant="outline"
                onClick={onLoadMore}
                disabled={isLoadingMore}
                className="h-9 text-sm"
              >
                {isLoadingMore ? 'Loading...' : `Load more (${totalCount !== undefined ? totalCount - safeProjects.length : 'more'} remaining)`}
              </Button>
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