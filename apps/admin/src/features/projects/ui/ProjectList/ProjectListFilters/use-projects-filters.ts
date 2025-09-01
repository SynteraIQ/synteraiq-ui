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
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Extract unique departments from project
  const departments = useMemo(() => {
    // AopProject now has department_name field, fallback to department
    return Array.from(new Set(project.map(p => p.department_name || p.department).filter(Boolean))).sort();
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
        a?.department_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a?.status?.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter - case insensitive comparison
      const matchesStatus = statusFilter === 'all' ||
        a.status?.toLowerCase() === statusFilter.toLowerCase();

      // Department filter - check both department and department_name
      const matchesDepartment = departmentFilter === 'all' || 
        a.department === departmentFilter ||
        a.department_name === departmentFilter;

      // Type filter - case insensitive comparison
      const matchesType = typeFilter === 'all' ||
        a.type?.toLowerCase() === typeFilter.toLowerCase();

      // Priority filter - case insensitive comparison
      const matchesPriority = priorityFilter === 'all' ||
        a.priority?.toLowerCase() === priorityFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesDepartment && matchesType && matchesPriority;
    });
  }, [project, searchQuery, statusFilter, departmentFilter, typeFilter, priorityFilter]);

  useEffect(() => {
    onFilterProjects(filteredProjects);
  }, [filteredProjects]); // Remove onFilterProjects from deps to prevent infinite loop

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
    setTypeFilter('all');
    setPriorityFilter('all');
  };

  return {
    // Filter states
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    departmentFilter,
    setDepartmentFilter,
    typeFilter,
    setTypeFilter,
    priorityFilter,
    setPriorityFilter,

    // Derived data
    departments,
    filteredProjects,
    statusCounts,

    // Actions
    clearFilters,
  };
}