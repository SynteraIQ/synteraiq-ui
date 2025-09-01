import { AopProject } from '@/src/features/projects/model/types';
import { Column, DataTable, formatCurrency, StatusBadge } from "@synteraiq/design-system";
import { useState, useEffect, useCallback } from "react";
import { ProjectListFilter } from "@/src/features/projects/ui/ProjectList/ProjectListFilters/ProjectListFilter";
import { ProjectListFilterDynamic } from "@/src/features/projects/ui/ProjectList/ProjectListFilters/ProjectListFilterDynamic";
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";


interface ProjectListProps {
    project: AopProject[];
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
    selectedProject,
    onSelectProject,
    onFilteredProjectsChange,
    currentPage,
    totalPages,
    page_size,
    totalCount,
    onPageChange,
    onPageSizeChange
}: ProjectListProps) {

    const [filteredProject, setFilteredProject] = useState(project);

    // Update filteredProject when project prop changes
    useEffect(() => {
        setFilteredProject(project);
        // Also update the context when projects change
        if (onFilteredProjectsChange) {
            onFilteredProjectsChange(project);
        }
    }, [project]); // Remove onFilteredProjectsChange from deps to prevent infinite loop

    // Feature flag to use dynamic filters from API
    // Set to true to use API-driven filters, false to use static/hardcoded filters
    const USE_DYNAMIC_FILTERS = true; // Change this to false to use old filters

    const onFilterProject = useCallback((filteredProject: AopProject[]) => {
        setFilteredProject(filteredProject);
        // Also update the context if callback is provided
        if (onFilteredProjectsChange) {
            onFilteredProjectsChange(filteredProject);
        }
    }, [onFilteredProjectsChange]); // Memoize to prevent unnecessary re-renders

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

            {/* Results count indicator */}
            {filteredProject.length > 0 && (
                <div className="flex justify-between items-center mb-2 px-1">
                    <span className="text-xs text-muted-foreground">
                        Showing {filteredProject.length} projects
                    </span>
                    {filteredProject.length !== project.length && (
                        <span className="text-xs text-muted-foreground">
                            ({project.length - filteredProject.length} filtered out)
                        </span>
                    )}
                </div>
            )}

            <DataTable
                data={filteredProject}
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
        </>
    );
}