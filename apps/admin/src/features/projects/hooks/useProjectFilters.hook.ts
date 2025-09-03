import { AopProject } from '@/src/features/projects/model/types';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useProjectFilteredSearch } from '@/src/hooks/useFilteredSearch';


export interface ProjectFilters {
  searchQuery: string;
  department: string;
}

export function useProjectFilters(project: AopProject[], onFilterProjects: (filteredProjects: AopProject[]) => void) {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');

  // Extract unique departments from project
  const departments = useMemo(() => {
    // AopProject now has department_name field, fallback to department
    return Array.from(new Set(project.map(p => p.department_name || p.department).filter(Boolean))).sort();
  }, [project]);

  // Use common filtered search hook
  const {
    data: searchResults,
    isLoading,
    updateFilter,
    clearFilters: clearSearchFilters
  } = useProjectFilteredSearch({
    search: searchQuery,
    department: departmentFilter
  });

  // Use search results when available, otherwise use provided projects
  const filteredProjects = useMemo(() => {
    // If we have search query and results from API, use those
    if (searchQuery && searchResults.length > 0) {
      return searchResults;
    }
    
    // Otherwise use provided projects with local department filter
    if (departmentFilter !== 'all') {
      return project.filter(p => 
        p.department === departmentFilter || p.department_name === departmentFilter
      );
    }
    
    return project;
  }, [project, searchQuery, departmentFilter, searchResults]);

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
  }, [filteredProjects]); // eslint-disable-line react-hooks/exhaustive-deps
  // We intentionally exclude onFilterProjects to avoid infinite loops


  const clearFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('all');
    clearSearchFilters();
  };

  return {
    // Filter states
    searchQuery,
    setSearchQuery: (value: string) => {
      setSearchQuery(value);
      updateFilter('search', value);
    },
    departmentFilter,
    setDepartmentFilter: (value: string) => {
      setDepartmentFilter(value);
      updateFilter('department', value);
    },
    isSearching: isLoading,

    // Derived data
    departments,
    filteredProjects,

    // Actions
    clearFilters,
  };
}