'use client';

import { Button, StatusBadge, DataTable, Column } from "@synteraiq/design-system";
import { formatCurrency, scrollToElement, isMobile } from "@synteraiq/design-system";
import { Eye } from 'lucide-react';
import { GetProjectItem } from '@/types/projects/get-projects';
import { useEffect } from 'react';
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";

interface ProjectsListProps {
  projects: GetProjectItem[];
  selectedProject: GetProjectItem | null;
  onSelectProject: (project: GetProjectItem) => void;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function ProjectsList({ 
  projects, 
  selectedProject, 
  onSelectProject, 
  currentPage, 
  totalPages, 
  pageSize, 
  totalCount,
  onPageChange,
  onPageSizeChange
}: ProjectsListProps) {
  useEffect(() => {
    if (selectedProject && isMobile()) {
      scrollToElement('.project-details', {
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, [selectedProject]);

  const columns: Column<GetProjectItem>[] = [
    {
      key: 'project_no',
      label: 'Project No.',
      render: (project) => (
        <p className="font-semibold text-gray-900">{project.project_no}</p>
      )
    },
    {
      key: 'name',
      label: 'Project Name',
      render: (project) => (
        <div>
          <p className="font-medium text-gray-900">{project.name}</p>
          <p className="text-sm text-gray-500">{project.description}</p>
        </div>
      )
    },
    {
      key: 'department',
      label: 'Department',
      render: (project) => (
        <p className="text-gray-700">{project.department}</p>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (project) => (
        <StatusBadge status={project.status as Status} />
      )
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (project) => {
        const priorityColors = {
          high: 'bg-red-100 text-red-800',
          medium: 'bg-yellow-100 text-yellow-800',
          low: 'bg-green-100 text-green-800'
        };
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[project.priority.toLowerCase() as keyof typeof priorityColors] || 'bg-gray-100 text-gray-800'}`}>
            {project.priority}
          </span>
        );
      }
    },
    {
      key: 'budget',
      label: 'Total Budget',
      render: (project) => (
        <p className="font-semibold text-gray-900">{formatCurrency(project.total_budget)}</p>
      )
    }
  ];

  return (
    <DataTable
      data={projects}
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
  );
}