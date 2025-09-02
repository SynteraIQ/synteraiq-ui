import { AopProject } from '@/src/features/projects/model/types';
import { Column, DataTable, formatCurrency, StatusBadge, ViewMode } from "@synteraiq/design-system";
import { useState, useEffect, useCallback } from "react";
import { ProjectListFilter } from "@/src/features/projects/ui/ProjectListFilter";
import { ProjectListFilterDynamic } from "@/src/features/projects/ui/ProjectListFilterDynamic";
import { ProjectCard } from "@/src/features/projects/ui/ProjectCard";
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";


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
    // Force table view until card design is finalized
    const viewMode: ViewMode = 'table';
    // const [viewMode, setViewMode] = useState<ViewMode>('table');

    // Use paginated data if provided, otherwise use full project list
    const displayData = paginatedProjects || project;

    // Feature flag to use dynamic filters from API
    // Set to true to use API-driven filters, false to use static/hardcoded filters
    const USE_DYNAMIC_FILTERS = true; // Change this to false to use old filters

    const onFilterProject = useCallback((filteredProject: AopProject[]) => {
        // Call the parent's filter handler directly
        onFilteredProjectsChange?.(filteredProject);
    }, [onFilteredProjectsChange]);

    const columns: Column<AopProject>[] = [
        {
            key: 'project_no',
            label: 'Project No',
            render: (project) => project.project_no
        },
        {
            key: 'project_name',
            label: 'Project Name',
            render: (project) => project.name
        },
        {
            key: 'department',
            label: 'Department',
            render: (project) => project.department_name || project.department || 'N/A'
        },
        {
            key: 'type',
            label: 'Type',
            render: (project) => project.type
        },
        {
            key: 'project_status',
            label: 'Status',
            render: (project) => <StatusBadge status={project.status as Status} />
        },
        {
            key: 'priority',
            label: 'Priority',
            render: (project) => project.priority
        },
        {
            key: 'total_budget',
            label: 'Total Budget (in Cr)',
            render: (project) => formatCurrency(project.total_budget || 0)
        },
    ];

    return (
        <>
            {USE_DYNAMIC_FILTERS ? (
                <ProjectListFilterDynamic
                    project={project}
                    onFilterProjects={onFilterProject}
                />
            ) : (
                <ProjectListFilter
                    project={project}
                    onFilterProjects={onFilterProject}
                />
            )}

            {/* Results count indicator and view switcher */}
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
                    {/* View switcher temporarily hidden until card design is finalized */}
                    {/* <ViewSwitcher 
                        currentView={viewMode} 
                        onViewChange={setViewMode}
                    /> */}
                </div>
            )}

            {/* Render based on view mode */}
            {viewMode === 'table' ? (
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
            ) : (
                <div className="space-y-4">
                    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                        {displayData.map((project) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                isSelected={selectedProject?.id === project.id}
                                onClick={onSelectProject}
                            />
                        ))}
                    </div>
                    
                    {/* Pagination for card view */}
                    {totalPages && totalPages > 1 && (
                        <div className="flex justify-center mt-4">
                            {/* Add pagination component here if needed */}
                        </div>
                    )}
                    
                    {displayData.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                            No projects found
                        </div>
                    )}
                </div>
            )}
        </>
    );
}