'use client';

import { Button, StatusBadge, DataTable, Column, PriorityBadge } from "@synteraiq/design-system";
import { formatCurrency, scrollToElement, isMobile } from "@synteraiq/design-system";
import { Eye } from 'lucide-react';
import { GetProjectItem } from '@/types/projects/get-projects';
import { useEffect } from 'react';
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";
import { Priority } from "@/types/priority";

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
      render: (project) => (
        <PriorityBadge priority={project.priority as Priority}  />
      )
    },
    {
      key: 'balance',
      label: 'Total Balance',
      render: (project) => (
        <p className="font-semibold text-gray-900">{formatCurrency(project.total_balance)}</p>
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