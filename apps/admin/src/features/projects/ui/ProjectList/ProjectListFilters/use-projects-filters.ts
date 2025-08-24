import { AopProject } from '@/src/features/projects/model/types';
import { useState, useMemo, useEffect } from 'react';

export type ProjectStatus = 'all' | 'ADDITION' | 'WORK IN PROGRESS' | 'provisional' | 'delayed' | 'PROJECT FOR FY26';

export interface ProjectFilters {
  searchQuery: string;
  status: ProjectStatus;
  department: string;
}

export function useProjectFilters(project: AopProject[], onFilterProjects: (filteredProjects: AopProject[]) => void) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');

  // Extract unique departments from project
  const departments = useMemo(() => {
    // AopProject now has department field
    return Array.from(new Set(project.map(p => p.department).filter(Boolean))).sort();
  }, [project]);

  // Filter project based on all criteria
  const filteredProjects = useMemo(() => {
    return project.filter(a => {
      // Search filter
      const matchesSearch = !searchQuery ||
        a?.project_no?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a?.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a?.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a?.status?.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter - case insensitive comparison
      const matchesStatus = statusFilter === 'all' ||
        a.status?.toLowerCase() === statusFilter.toLowerCase();

      // Department filter
      const matchesDepartment = departmentFilter === 'all' || a.department === departmentFilter;

      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [project, searchQuery, statusFilter, departmentFilter]);

  useEffect(() => {
    onFilterProjects(filteredProjects);
  }, [filteredProjects, onFilterProjects]);

  // Count project by status for summary
  const statusCounts = useMemo(() => {
    return {
      all: project.length,
      addition: project.filter(a => a.status?.toLowerCase() === 'addition').length,
      work_in_progress: project.filter(a => a.status?.toLowerCase() === 'work in progress').length,
      provisional: project.filter(a => a.status?.toLowerCase() === 'provisional').length,
      delayed: project.filter(a => a.status?.toLowerCase() === 'delayed').length,
      project_for_fy26: project.filter(a => a.status?.toLowerCase() === 'project for fy26').length,
    };
  }, [project]);

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setDepartmentFilter('all');
  };

  return {
    // Filter states
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    departmentFilter,
    setDepartmentFilter,

    // Derived data
    departments,
    filteredProjects,
    statusCounts,

    // Actions
    clearFilters,
  };
}