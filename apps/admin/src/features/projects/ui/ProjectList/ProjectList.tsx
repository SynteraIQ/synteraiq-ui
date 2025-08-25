import { AopProject } from '@/src/features/projects/model/types';
import { Button, cn, Column, DataTable, formatCurrency, StatusBadge, When } from "@synteraiq/design-system";
import { useState, useEffect, useMemo } from "react";
import { ProjectListFilter } from "@/src/features/projects/ui/ProjectList/ProjectListFilters/ProjectListFilter";
import { ProjectListFilterDynamic } from "@/src/features/projects/ui/ProjectList/ProjectListFilters/ProjectListFilterDynamic";
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";
import { Priority } from '@synteraiq/design-system/components/PriorityBadge/PriorityBadge';
import { ChevronDown, ChevronUp } from 'lucide-react';


interface ProjectListProps {
    project: AopProject[];
    selectedProject: AopProject | null;
    onSelectProject: (project: AopProject) => void;
    currentPage?: number;
    totalPages?: number;
    pageSize?: number;
    totalCount?: number;
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
}

export function ProjectList({
    project,
    selectedProject,
    onSelectProject,
    currentPage,
    totalPages,
    pageSize,
    totalCount,
    onPageChange,
    onPageSizeChange
}: ProjectListProps) {

    const [filteredProject, setFilteredProject] = useState(project);
    const [showAll, setShowAll] = useState(false);
    
    // Initial display limit
    const INITIAL_DISPLAY_COUNT = 5;

    // Update filteredProject when project prop changes
    useEffect(() => {
        setFilteredProject(project);
    }, [project]);

    // Feature flag to use dynamic filters from API
    // Set to true to use API-driven filters, false to use static/hardcoded filters
    const USE_DYNAMIC_FILTERS = true; // Change this to false to use old filters

    const onFilterProject = (filteredProject: AopProject[]) => {
        setFilteredProject(filteredProject);
        // Reset show all when filters change
        setShowAll(false);
    };

    // Calculate which projects to display
    const displayedProjects = useMemo(() => {
        if (showAll || filteredProject.length <= INITIAL_DISPLAY_COUNT) {
            return filteredProject;
        }
        return filteredProject.slice(0, INITIAL_DISPLAY_COUNT);
    }, [filteredProject, showAll]);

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
            key: 'total_balance',
            label: 'Total Balance',
            render: (project) => formatCurrency(project.total_balance || 0)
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
                        Showing {displayedProjects.length} of {filteredProject.length} projects
                    </span>
                    {filteredProject.length !== project.length && (
                        <span className="text-xs text-muted-foreground">
                            ({project.length - filteredProject.length} filtered out)
                        </span>
                    )}
                </div>
            )}
            
            <DataTable
                data={displayedProjects}
                columns={columns}
                selectedItem={selectedProject}
                onSelectItem={onSelectProject}
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={pageSize}
                totalCount={totalCount}
                onPageChange={onPageChange}
                onPageSizeChange={onPageSizeChange}
                emptyMessage="No projects found"
                getItemId={(project) => project.id}
            />
            
            {/* Show More/Less Button */}
            {filteredProject.length > INITIAL_DISPLAY_COUNT && (
                <div className="flex justify-center mt-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAll(!showAll)}
                        className="text-xs"
                    >
                        {showAll ? (
                            <>
                                <ChevronUp className="h-3 w-3 mr-1" />
                                Show Less
                            </>
                        ) : (
                            <>
                                <ChevronDown className="h-3 w-3 mr-1" />
                                Show More ({filteredProject.length - INITIAL_DISPLAY_COUNT} more)
                            </>
                        )}
                    </Button>
                </div>
            )}
        </>
    );
}