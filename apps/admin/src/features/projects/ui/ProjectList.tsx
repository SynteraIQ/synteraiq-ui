import { AopProject } from '@/src/features/projects/model/types';
import { ProjectListFilter } from "@/src/features/projects/ui/ProjectListFilter";
import { ProjectListFilterDynamic } from "@/src/features/projects/ui/ProjectListFilterDynamic";
import { Badge, Button, cn, Column, DataTable, formatCurrency, getStatusBadgeVariant, type SemanticStatus, linearTokens } from "@synteraiq/design-system";


interface ProjectListProps {
    project: AopProject[]; // Full list for filtering
    paginatedProjects?: AopProject[]; // Already paginated data for display
    selectedProject: AopProject | null;
    onSelectProject: (project: AopProject) => void;
    onFilteredProjectsChange?: (projects: AopProject[]) => void;
    currentPage?: number;
    totalPages?: number;
    page_size?: number;
    totalCount?: number;
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (page_size: number) => void;
}

export function ProjectList({
    project,
    paginatedProjects,
    selectedProject,
    onSelectProject,
    onFilteredProjectsChange,
    currentPage = 1,
    totalPages,
    page_size = 5,
    totalCount,
    onPageChange,
    onPageSizeChange
}: ProjectListProps) {
    // Use paginated data if provided, otherwise use full project list
    const displayData = paginatedProjects || project;

    // Feature flag to use dynamic filters from API
    // Set to true to use API-driven filters, false to use static/hardcoded filters
    const USE_DYNAMIC_FILTERS = true; // Change this to false to use old filters

    const columns: Column<AopProject>[] = [
        {
            key: 'project',
            label: 'Project',
            width: linearTokens.table.widths.primary,
            render: (project) => (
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
            width: linearTokens.table.widths.secondary,
            render: (project) => (
                <span className="text-sm font-medium text-foreground">
                    {project.budgetDisplay || formatCurrency(project.total_budget || 0)}
                </span>
            )
        },
        {
            key: 'status',
            label: 'Status',
            width: linearTokens.table.widths.small,
            render: (project) => {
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
            width: linearTokens.table.widths.small,
            render: (project) => (
                <span className={linearTokens.table.column.text.primary}>
                    {project.type || '—'}
                </span>
            )
        },
    ];

    return (
        <>
            {/* TODO: Update filters to use backend search API instead of client-side filtering */}
            {USE_DYNAMIC_FILTERS ? (
                <ProjectListFilterDynamic />
            ) : (
                <ProjectListFilter
                    searchQuery=""
                    onSearchChange={() => { }}
                    departmentFilter="all"
                    onDepartmentChange={() => { }}
                    departments={[]}
                    isSearching={false}
                />
            )}

            {/* Results count indicator */}
            {totalCount !== undefined && (
                <div className="flex justify-between items-center mb-3 px-1">
                    <div>
                        <span className="text-xs text-muted-foreground">
                            Showing {displayData.length} of {totalCount} projects
                        </span>
                        {totalCount !== project.length && (
                            <span className="text-xs text-muted-foreground ml-2">
                                ({project.length - totalCount} filtered out)
                            </span>
                        )}
                    </div>
                </div>
            )}

            {/* Mobile: Cards View */}
            <div className="block sm:hidden space-y-3">
                {displayData.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        No projects found
                    </div>
                ) : (
                    displayData.map((project) => (
                        <div
                            key={project.id}
                            className={cn(
                                "p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md",
                                selectedProject?.id === project.id
                                    ? "border-primary bg-primary/5 shadow-sm"
                                    : "border-border bg-card hover:border-border/60"
                            )}
                            onClick={() => onSelectProject(project)}
                        >
                            {/* Header: Project Name and Status */}
                            <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-medium text-sm leading-tight mb-1 truncate">
                                        {project.name}
                                    </h3>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <span>{project.project_no}</span>
                                        {project.department_name && (
                                            <>
                                                <span className="text-muted-foreground/50">•</span>
                                                <span>{project.department_name || project.department}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="flex-shrink-0">
                                    <Badge variant={getStatusBadgeVariant(project.statusSemantic || 'neutral')}>
                                        {project.statusLabel || project.status || 'Unknown'}
                                    </Badge>
                                </div>
                            </div>

                            {/* Content Grid */}
                            <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Budget</div>
                                    <div className="font-medium">
                                        {project.budgetDisplay || formatCurrency(project.total_budget || 0)}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Type</div>
                                    <div>{project.type}</div>
                                </div>
                                {project.planned && (
                                    <div>
                                        <div className="text-xs text-muted-foreground mb-1">Planned</div>
                                        <div className="text-xs font-medium">
                                            {project.plannedDisplay || formatCurrency(project.planned || 0)}
                                        </div>
                                    </div>
                                )}

                            </div>

                            {/* Footer with additional info */}
                            <div className="flex items-center justify-between pt-2 border-t text-xs">
                                <div className="flex items-center gap-2">
                                    {project.nature && (
                                        <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                                            {project.nature}
                                        </Badge>
                                    )}
                                </div>

                            </div>
                        </div>
                    ))
                )}

                {/* Mobile Pagination */}
                {totalPages && totalPages > 1 && (
                    <div className="flex items-center justify-between pt-4">
                        <div className="text-sm text-muted-foreground">
                            Page {currentPage} of {totalPages}
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === 1}
                                onClick={() => onPageChange?.(currentPage - 1)}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === totalPages}
                                onClick={() => onPageChange?.(currentPage + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Desktop: Table View */}
            <div className="hidden sm:block">
                <DataTable
                    data={displayData}
                    columns={columns}
                    selectedItem={selectedProject}
                    onSelectItem={onSelectProject}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    pageSize={page_size}
                    totalCount={totalCount}
                    onPageChange={onPageChange}
                    onPageSizeChange={onPageSizeChange}
                    emptyMessage="No projects found"
                    getItemId={(project) => project.id}
                />
            </div>
        </>
    );
}