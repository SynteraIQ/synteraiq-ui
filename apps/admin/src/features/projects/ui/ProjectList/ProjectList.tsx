import { AopProject } from '@/src/features/projects/model/types';
import { Button, cn, Column, DataTable, formatCurrency, StatusBadge, When } from "@synteraiq/design-system";
import { useState, useEffect } from "react";
import { ProjectListFilter } from "@/src/features/projects/ui/ProjectList/ProjectListFilters/ProjectListFilter";
import { ProjectListFilterDynamic } from "@/src/features/projects/ui/ProjectList/ProjectListFilters/ProjectListFilterDynamic";
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";
import { Priority } from '@synteraiq/design-system/components/PriorityBadge/PriorityBadge';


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

    // Update filteredProject when project prop changes
    useEffect(() => {
        setFilteredProject(project);
    }, [project]);

    // Feature flag to use dynamic filters from API
    // Set to true to use API-driven filters, false to use static/hardcoded filters
    const USE_DYNAMIC_FILTERS = true; // Change this to false to use old filters

    const onFilterProject = (filteredProject: AopProject[]) => {
        setFilteredProject(filteredProject);
    };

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
        //Department field not available in AopProject
        {
            key: 'department',
            label: 'Department',
            render: (project) => project.department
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
            <DataTable
                data={filteredProject}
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
        </>
    );
}