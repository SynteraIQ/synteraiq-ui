import { AopProject } from '@/src/features/projects/model/types';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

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
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce the search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Extract unique departments from project
  const departments = useMemo(() => {
    // AopProject now has department_name field, fallback to department
    return Array.from(new Set(project.map(p => p.department_name || p.department).filter(Boolean))).sort();
  }, [project]);

  // Fetch filtered results from search endpoint when filters change
  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['projects-search', debouncedQuery, statusFilter, typeFilter, priorityFilter],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      // Add search query if present
      if (debouncedQuery) {
        searchParams.set('search', debouncedQuery);
      }
      
      // Add filters (skip 'all' values)
      if (statusFilter !== 'all') {
        searchParams.set('status', statusFilter);
      }
      if (typeFilter !== 'all') {
        searchParams.set('type', typeFilter);
      }
      if (priorityFilter !== 'all') {
        searchParams.set('priority', priorityFilter);
      }
      
      // Add pagination (get more for filtering)
      searchParams.set('page', '1');
      searchParams.set('page_size', '100');
      searchParams.set('sort_by', 'created_at');
      searchParams.set('sort_order', 'desc');
      
      const response = await fetchClient(`/finance/capex/aop/projects/search?${searchParams.toString()}`, {
        timeout: 10000,
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.status}`);
      }

      const data = await response.json();
      return data.data || [];
    },
    enabled: !!(debouncedQuery || statusFilter !== 'all' || typeFilter !== 'all' || priorityFilter !== 'all'),
    staleTime: 30000,
  });

  // Use search results when available, otherwise use provided projects
  const filteredProjects = useMemo(() => {
    // If we have active filters and search results, use those
    if ((debouncedQuery || statusFilter !== 'all' || typeFilter !== 'all' || priorityFilter !== 'all') && searchResults) {
      // Apply department filter locally since it's not in the API
      if (departmentFilter !== 'all') {
        return searchResults.filter((p: AopProject) => 
          p.department === departmentFilter || p.department_name === departmentFilter
        );
      }
      return searchResults;
    }
    
    // Otherwise use provided projects with local department filter
    if (departmentFilter !== 'all') {
      return project.filter(p => 
        p.department === departmentFilter || p.department_name === departmentFilter
      );
    }
    
    return project;
  }, [project, debouncedQuery, statusFilter, typeFilter, priorityFilter, departmentFilter, searchResults]);

  // Use ref to track previous filtered projects to avoid unnecessary calls
  const prevFilteredProjectsRef = useRef<AopProject[]>([]);
  
  useEffect(() => {
    // Only call onFilterProjects if the filtered results actually changed
    const hasChanged = filteredProjects.length !== prevFilteredProjectsRef.current.length ||
      filteredProjects.some((p, i) => p.id !== prevFilteredProjectsRef.current[i]?.id);
    
    if (hasChanged) {
      prevFilteredProjectsRef.current = filteredProjects;
      onFilterProjects(filteredProjects);
    }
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
    isSearching: isLoading,

    // Derived data
    departments,
    filteredProjects,
    statusCounts,

    // Actions
    clearFilters,
  };
}