import { AopProject } from '@/src/features/projects/model/types';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';


export interface ProjectFilters {
  searchQuery: string;
  department: string;
}

export function useProjectFilters(project: AopProject[], onFilterProjects: (filteredProjects: AopProject[]) => void) {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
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
    queryKey: ['projects-search', debouncedQuery],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      // Add search query if present
      if (debouncedQuery) {
        searchParams.set('search', debouncedQuery);
      }
      
      // Add filters (skip 'all' values)
      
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
    enabled: !!debouncedQuery,
    staleTime: 30000,
  });

  // Use search results when available, otherwise use provided projects
  const filteredProjects = useMemo(() => {
    // If we have active filters and search results, use those
    if (debouncedQuery && searchResults) {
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
  }, [project, debouncedQuery, departmentFilter, searchResults]);

  // Use ref to track previous filtered projects to avoid unnecessary calls
  const prevFilteredProjectsRef = useRef<AopProject[]>([]);
  
  useEffect(() => {
    // Only call onFilterProjects if the filtered results actually changed
    const hasChanged = filteredProjects.length !== prevFilteredProjectsRef.current.length ||
      filteredProjects.some((p: AopProject, i: number) => p.id !== prevFilteredProjectsRef.current[i]?.id);
    
    if (hasChanged) {
      prevFilteredProjectsRef.current = filteredProjects;
      onFilterProjects(filteredProjects);
    }
  }, [filteredProjects, onFilterProjects]);


  const clearFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('all');
  };

  return {
    // Filter states
    searchQuery,
    setSearchQuery,
    departmentFilter,
    setDepartmentFilter,
    isSearching: isLoading,

    // Derived data
    departments,
    filteredProjects,

    // Actions
    clearFilters,
  };
}