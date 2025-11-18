'use client';

import React, { useMemo, useState, useCallback } from 'react';
import { useQueries } from '@tanstack/react-query';
import { AopProject } from '@/src/features/capex/projects/model/types';
import { Badge, getStatusBadgeVariant, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Button } from '@synteraiq/design-system';
import { CheckCircle, XCircle, Search, X } from 'lucide-react';
import { type AOPProjectYear } from '@/src/features/capex/finance/aop/api/useFetchAOPProjectDetail';
import { useParams } from 'next/navigation';
import { fetchClient } from '@/src/shared/utils/api-client';
import { parseErrorResponse } from '@/src/shared/utils/error-handler';

interface ProjectsSpreadsheetViewProps {
  projects: AopProject[];
  selectedProject: AopProject | null;
  onSelectProject: (project: AopProject) => void;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  totalCount?: number;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => Promise<void>;
}

// Extended type to match API response structure
interface ProjectYearResponse {
  fiscal_year: number;
  planned: number;
  actuals_till_date: number;
  likely: number;
  approved: number;
  balance: number;
  upload_unit: string;
  available_budget: number;
  allocated_amount: number;
  reserved: number;
  // Display fields (backend formatted)
  planned_display?: string;
  actuals_till_date_display?: string;
  likely_display?: string;
  approved_display?: string;
  available_budget_display?: string;
  reserved_display?: string;
  allocated_display?: string;
}

// Flattened project data with year allocations as columns
interface ProjectSpreadsheetRow extends AopProject {
  // Year allocations as columns (dynamically added)
  [key: string]: any;
}

export function ProjectsSpreadsheetView({
  projects,
  selectedProject,
  onSelectProject,
  sortBy,
  sortOrder,
  onSort,
  totalCount,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
}: ProjectsSpreadsheetViewProps) {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = params?.workspaceSlug as string | undefined;

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [natureFilter, setNatureFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Fetch details for all projects to get year allocations using useQueries
  const projectDetailsQueries = useQueries({
    queries: projects.map(project => ({
      queryKey: ['aop-project', project.id, playbookSlug, workspaceSlug, { includeBudgetSummary: false, includeLinkedProposals: false }],
      enabled: !!project.id,
      queryFn: async () => {
        const params = new URLSearchParams({
          include_budget_summary: 'false',
          include_linked_proposals: 'false'
        });

        if (workspaceSlug) {
          params.append('workspace_slug', workspaceSlug);
        }

        const response = await fetchClient(
          `/playbooks/${playbookSlug}/aop/projects/${project.id}?${params.toString()}`
        );

        if (!response.ok) {
          const error = await parseErrorResponse(
            response,
            'Failed to fetch AOP project details'
          );
          throw error;
        }

        const result = await response.json();
        return result.data;
      },
      staleTime: 30000,
    })),
  });

  // Extract unique filter values from projects
  const filterOptions = useMemo(() => {
    const departments = new Set<string>();
    const statuses = new Set<string>();
    const types = new Set<string>();
    const natures = new Set<string>();
    const priorities = new Set<string>();

    projects.forEach(project => {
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
  }, [projects]);

  // Filter projects based on filter state
  const filteredProjects = useMemo(() => {
    return projects.filter(project => {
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
  }, [projects, searchQuery, departmentFilter, statusFilter, typeFilter, natureFilter, priorityFilter]);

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

  // Build columns: project fields + dynamic year allocation columns
  const { columns, rowsData } = useMemo(() => {
    if (projects.length === 0) {
      return { columns: [], rowsData: [] };
    }

    // Collect all unique fiscal years from filtered projects
    const allFiscalYears = new Set<number>();
    const projectYearsMap = new Map<string, ProjectYearResponse[]>();

    projectDetailsQueries.forEach((query, idx) => {
      if (query.data?.years && projects[idx]) {
        // Only include years for projects that are in the filtered list
        const projectId = projects[idx].id;
        const isInFiltered = filteredProjects.some(p => p.id === projectId);
        if (isInFiltered) {
          const years = query.data.years as ProjectYearResponse[];
          projectYearsMap.set(projectId, years);
          years.forEach(y => allFiscalYears.add(y.fiscal_year));
        }
      }
    });

    const fiscalYears = Array.from(allFiscalYears).sort();
    
    // Build base project columns (matching Excel order)
    const baseColumns = [
      {
        key: 'project_no',
        label: 'Project No',
        className: 'w-32',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm font-medium text-foreground py-1">{row.project_no || '—'}</div>
        ),
      },
      {
        key: 'name',
        label: 'Project Name',
        className: 'w-48',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.name || '—'}</div>
        ),
      },
      {
        key: 'department',
        label: 'Department',
        className: 'w-32',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.department_name || row.department || '—'}</div>
        ),
      },
      {
        key: 'type',
        label: 'Type',
        className: 'w-24',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.type || '—'}</div>
        ),
      },
      {
        key: 'nature',
        label: 'Nature',
        className: 'w-24',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{row.nature || '—'}</div>
        ),
      },
      {
        key: 'priority',
        label: 'Priority',
        className: 'w-24',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="py-1">
            <Badge variant="outline" className="text-xs">
              {row.priority || 'Medium'}
            </Badge>
          </div>
        ),
      },
      {
        key: 'status',
        label: 'Status',
        className: 'w-28',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => {
          const semantic = row.statusSemantic || 'neutral';
          return (
            <div className="py-1">
              <Badge variant={getStatusBadgeVariant(semantic)} className="text-xs">
                {row.statusLabel || row.status || '—'}
              </Badge>
            </div>
          );
        },
      },
      {
        key: 'category',
        label: 'Category',
        className: 'w-32',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{(row as any).category || '—'}</div>
        ),
      },
      {
        key: 'description',
        label: 'Description',
        className: 'w-64',
        sortable: false,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-muted-foreground py-1" title={row.description || ''}>
            <div className="line-clamp-2">{row.description || '—'}</div>
          </div>
        ),
      },
      {
        key: 'location',
        label: 'Location',
        className: 'w-32',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{(row as any).location || '—'}</div>
        ),
      },
      {
        key: 'wbs_number',
        label: 'WBS Number',
        className: 'w-32',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="text-sm text-foreground py-1">{(row as any).wbs_number || '—'}</div>
        ),
      },
      {
        key: 'io_wbs_issued',
        label: 'IO/WBS Issued',
        className: 'w-28',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="py-1">
            <div className="flex items-center gap-1.5">
              {(row as any).io_wbs_issued ? (
                <>
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-foreground">Yes</span>
                </>
              ) : (
                <>
                  <XCircle className="h-3 w-3 text-gray-400" />
                  <span className="text-xs text-muted-foreground">No</span>
                </>
              )}
            </div>
          </div>
        ),
      },
      {
        key: 'covered_in_mytp',
        label: 'Covered in MYTP',
        className: 'w-32',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => (
          <div className="py-1">
            <div className="flex items-center gap-1.5">
              {(row as any).covered_in_mytp ? (
                <>
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span className="text-xs text-foreground">Yes</span>
                </>
              ) : (
                <>
                  <XCircle className="h-3 w-3 text-gray-400" />
                  <span className="text-xs text-muted-foreground">No</span>
                </>
              )}
            </div>
          </div>
        ),
      },
    ];

    // Add dynamic year allocation columns
    const yearColumns: any[] = [];
    
    fiscalYears.forEach((fy) => {
      // Planned
      yearColumns.push({
        key: `fy${fy}_planned`,
        label: `FY${fy} Planned`,
        className: 'w-32 text-right',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => {
          const years = projectYearsMap.get(row.id) || [];
          const yearInfo = years.find(y => y.fiscal_year === fy);
          if (!yearInfo) return <div className="text-sm text-muted-foreground py-1 text-right">—</div>;
          return (
            <div className="text-sm text-foreground py-1 text-right">
              {yearInfo.planned_display || `₹${Number(yearInfo.planned || 0).toLocaleString('en-IN')}`}
            </div>
          );
        },
      });

      // Approved
      yearColumns.push({
        key: `fy${fy}_approved`,
        label: `FY${fy} Approved`,
        className: 'w-32 text-right',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => {
          const years = projectYearsMap.get(row.id) || [];
          const yearInfo = years.find(y => y.fiscal_year === fy);
          if (!yearInfo) return <div className="text-sm text-muted-foreground py-1 text-right">—</div>;
          return (
            <div className="text-sm font-medium text-orange-600 py-1 text-right">
              {yearInfo.approved_display || `₹${Number(yearInfo.approved || 0).toLocaleString('en-IN')}`}
            </div>
          );
        },
      });

      // Actuals
      yearColumns.push({
        key: `fy${fy}_actuals`,
        label: `FY${fy} Actuals`,
        className: 'w-32 text-right',
        sortable: true,
        render: (row: ProjectSpreadsheetRow) => {
          const years = projectYearsMap.get(row.id) || [];
          const yearInfo = years.find(y => y.fiscal_year === fy);
          if (!yearInfo) return <div className="text-sm text-muted-foreground py-1 text-right">—</div>;
          return (
            <div className="text-sm text-foreground py-1 text-right">
              {yearInfo.actuals_till_date_display || `₹${Number(yearInfo.actuals_till_date || 0).toLocaleString('en-IN')}`}
            </div>
          );
        },
      });
    });

    // Add separator column between base and year columns if we have year columns
    const separatorColumn = yearColumns.length > 0 ? {
      key: '_separator',
      label: '',
      className: 'w-1 bg-border/60',
      sortable: false,
      render: () => <div className="w-full h-full bg-border/60" />,
    } : null;

    // Combine all columns
    const allColumns = separatorColumn 
      ? [...baseColumns, separatorColumn, ...yearColumns]
      : [...baseColumns, ...yearColumns];

    // Build rows data (filtered projects as rows)
    const rows: ProjectSpreadsheetRow[] = filteredProjects.map(project => ({
      ...project,
    }));

    return { columns: allColumns, rowsData: rows };
  }, [filteredProjects, projectDetailsQueries]);

  // Handle column header click for sorting
  const handleColumnSort = (columnKey: string) => {
    if (!onSort) return;
    const newSortOrder = sortBy === columnKey && sortOrder === 'asc' ? 'desc' : 'asc';
    onSort(columnKey, newSortOrder);
  };

  // Check if any queries are still loading
  const isLoading = projectDetailsQueries.some(query => query.isLoading);

  if (projects.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-sm text-muted-foreground">No projects available</div>
      </div>
    );
  }

  if (isLoading && projectDetailsQueries.length > 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-sm text-muted-foreground">Loading project details...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 p-4 bg-muted/30 rounded-lg border border-border/40">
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
            {filteredProjects.length} of {totalCount !== undefined ? totalCount : projects.length} projects
          </div>
      </div>

      {/* Spreadsheet Table */}
      {filteredProjects.length > 0 && (
        <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-300px)] border border-border/40 rounded-lg bg-background" style={{ scrollbarWidth: 'thin' }}>
          {/* Excel-like table with grid lines */}
      <div className="inline-block min-w-full">
        <table className="w-full border-collapse min-w-max">
          <thead className="sticky top-0 z-10 bg-muted/60 border-b-2 border-border shadow-sm">
            <tr>
              {columns.map((column, idx) => {
                const isSeparator = column.key === '_separator';
                const isFirstColumn = idx === 0;
                const isLastColumn = idx === columns.length - 1;
                const isYearColumn = column.key.startsWith('fy');
                const isSorted = sortBy === column.key;
                const isAsc = sortOrder === 'asc';
                
                return (
                  <th
                    key={column.key}
                    className={`
                      ${isSeparator ? 'bg-border/60 p-0' : 'border-r border-border/60 bg-muted/60'}
                      ${!isSeparator ? 'px-3 py-2.5 text-left text-xs font-semibold text-foreground' : ''}
                      ${column.className || ''}
                      ${isFirstColumn ? 'border-l-0' : ''}
                      ${isLastColumn ? 'border-r-0' : ''}
                      ${isYearColumn ? 'bg-muted/40' : ''}
                      ${column.sortable && !isSeparator ? 'cursor-pointer hover:bg-muted/70 select-none' : ''}
                    `}
                    style={{ 
                      minWidth: isSeparator ? '1px' : (column.className?.includes('w-') ? undefined : '120px'),
                      whiteSpace: isSeparator ? 'nowrap' : 'nowrap',
                      position: 'sticky',
                      top: 0,
                      zIndex: 10
                    }}
                    onClick={() => column.sortable && !isSeparator && handleColumnSort(column.key)}
                    title={column.sortable && !isSeparator ? `Sort by ${column.label}` : undefined}
                  >
                    {!isSeparator && (
                      <div className="flex items-center gap-1.5">
                        <span className={isYearColumn ? 'text-orange-600/80' : ''}>{column.label}</span>
                        {isSorted && (
                          <span className="text-foreground">
                            {isAsc ? '↑' : '↓'}
                          </span>
                        )}
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rowsData.map((row, rowIdx) => {
              const isSelected = selectedProject?.id === row.id;
              
              return (
                <tr
                  key={row.id}
                  onClick={() => onSelectProject(row)}
                  className={`
                    bg-background hover:bg-muted/10 transition-colors border-b border-border/40
                    ${isSelected ? 'bg-muted/20 ring-1 ring-primary/20' : ''}
                    cursor-pointer
                  `}
                >
                  {columns.map((column, colIdx) => {
                    const isSeparator = column.key === '_separator';
                    const isFirstColumn = colIdx === 0;
                    const isLastColumn = colIdx === columns.length - 1;
                    const isYearColumn = column.key.startsWith('fy');
                    
                    return (
                      <td
                        key={column.key}
                        className={`
                          ${isSeparator ? 'bg-border/60 p-0' : 'border-r border-border/40'}
                          ${!isSeparator ? 'px-3 py-2.5' : ''}
                          ${column.className || ''}
                          ${isFirstColumn ? 'border-l-0' : ''}
                          ${isLastColumn ? 'border-r-0' : ''}
                          ${isYearColumn ? 'bg-muted/5' : ''}
                        `}
                      >
                        {column.render(row)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
      )}

      {/* Load More Button */}
      {hasMore && onLoadMore && filteredProjects.length > 0 && (
        <div className="flex justify-center py-4">
          <Button
            variant="outline"
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className="h-9 text-sm"
          >
            {isLoadingMore ? 'Loading...' : `Load more (${totalCount !== undefined ? totalCount - projects.length : 'more'} remaining)`}
          </Button>
        </div>
      )}

      {/* Empty State */}
      {filteredProjects.length === 0 && projects.length > 0 && (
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
    </div>
  );
}

