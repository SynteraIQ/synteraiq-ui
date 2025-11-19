'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useFetchProjects } from '@/src/features/capex/projects/api/useFetchProjects';
import { useFetchAOPProjectMetadata } from '@/src/features/capex/projects/api/useFetchAOPProjectMetadata';
import { useFetchDepartments } from '@/src/features/shared/departments/api/useFetchDepartments';
import { AopProject } from '@/src/features/capex/projects/model/types';
import { useIQContext } from '@/src/shared/hooks/useIQContext';
import { useIqPanel } from '@synteraiq/design-system';
import { useDebounce } from '@/src/shared/hooks/useDebounce';

interface ProjectIQContextType {
    projects: AopProject[];
    filteredProjects: AopProject[];
    paginatedProjects: AopProject[];
    selectedProject: AopProject | null;
    currentPage: number;
    totalPages: number;
    pageSize: number;
    totalCount: number;
    isLoading: boolean;
    searchQuery: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    // Filter state
    filterValues: Record<string, string>;
    setSearchQuery: (query: string) => void;
    handleFilterChange: (key: string, value: string) => void;
    handleProjectClick: (project: AopProject) => void;
    handleDetailsTabClick: () => void;
    handlePageChange: (page: number) => void;
    handlePageSizeChange: (pageSize: number) => void;
    handleSort: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
    setSelectedProject: (project: AopProject | null) => void;
    setFilteredProjects: (projects: AopProject[]) => void;
    refreshProjects: () => void;
}

const ProjectIQContext = createContext<ProjectIQContextType | undefined>(undefined);

interface ProjectIQProviderProps {
    children: React.ReactNode;
}

export function ProjectIQProvider({ children }: ProjectIQProviderProps) {
    const params = useParams();
    const playbookSlug = (params?.playbookSlug as string) || 'capex'; // Fallback to 'capex' for legacy routes
    const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

    const { setIsSidebarOpen } = useIqPanel();
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10); // Set to 10 to ensure all projects fit on one page
    const [sortBy, setSortBy] = useState('created_at');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    // Filter state (keys must match useMetadataFilters: departments, statuses, types, priorities)
    const [filterValues, setFilterValues] = useState<Record<string, string>>({
        departments: 'all',
        statuses: 'all',
        types: 'all',
        priorities: 'all',
    });
    // Removed accumulatedProjects and isLoadingMore - using pagination instead of infinite scroll

    // Fetch metadata for filter options
    const { data: metadata } = useFetchAOPProjectMetadata({
        playbookSlug,
        workspaceSlug,
    });

    // Fetch departments to map names to IDs
    const { data: departmentsResponse } = useFetchDepartments({ page_size: 100 });
    const departments = departmentsResponse?.items || [];

    // Debounce search query
    const debouncedSearch = useDebounce(searchQuery, 300);

    // Map filter values to API parameters
    // Department: convert name to ID using departments API
    const departmentId = useMemo(() => {
        if (filterValues.departments === 'all' || !departments.length) {
            return undefined;
        }
        // Find department by name
        const dept = departments.find((d: any) => {
            const name = d.name || (d as any).department_name;
            return name === filterValues.departments;
        });
        return dept?.id || undefined;
    }, [filterValues.departments, departments]);

    // Extract API filter values (exclude 'all' values) - use useMemo to ensure stable references
    const apiFilters = useMemo(() => {
        const status = filterValues.statuses !== 'all' ? filterValues.statuses : undefined;
        const type = filterValues.types !== 'all' ? filterValues.types : undefined;
        const priority = filterValues.priorities !== 'all' ? filterValues.priorities : undefined;
        const department_id = departmentId || undefined;
        
        return {
            status,
            type,
            priority,
            department_id,
        };
    }, [filterValues.statuses, filterValues.types, filterValues.priorities, departmentId, filterValues]);

    // Fetch projects with search, pagination, sorting, and ALL filters (backend-driven)
    const { data: projectsResponse, isLoading, refetch, isFetching } = useFetchProjects({
        playbookSlug,
        workspaceSlug,
        page: currentPage,
        page_size: pageSize,
        search: debouncedSearch,
        sort_by: sortBy,
        sort_order: sortOrder,
        status: apiFilters.status,
        type: apiFilters.type,
        priority: apiFilters.priority,
        department_id: apiFilters.department_id,
    });

    // Ensure projects is always an array - memoize to prevent infinite loops
    const items = projectsResponse?.items;
    const currentPageProjects = React.useMemo(() => {
        return Array.isArray(items) ? items : [];
    }, [items]);
    const totalPages = projectsResponse?.total_pages ?? 1;
    const totalCount = projectsResponse?.total ?? 0;

    // Reset to page 1 when search, sort, or filters change
    React.useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearch, sortBy, sortOrder, filterValues]);

    // Use current page projects directly (pagination, not infinite scroll)
    const projects = currentPageProjects;

    // Memoize the onItemSelect callback to prevent infinite re-renders
    const handleItemSelect = useCallback((project: AopProject) => {
        setIsSidebarOpen(true);
        return 'details';
    }, [setIsSidebarOpen]);

    // Use the reusable IQ context hook
    const iqState = useIQContext(projects, isLoading, {
        defaultSidebarTab: 'details',
        onItemSelect: handleItemSelect
    });
    
    // Memoize all callback functions to prevent infinite re-renders
    const handlePageChange = useCallback((page: number) => {
        setCurrentPage(page);
    }, []);
    
    const handlePageSizeChange = useCallback((size: number) => {
        setPageSize(size);
        setCurrentPage(1); // Reset to first page when changing page size
    }, []);
    
    const handleSearchChange = useCallback((query: string) => {
        setSearchQuery(query);
        setCurrentPage(1); // Reset to first page when searching
    }, []);
    
    const handleSort = useCallback((newSortBy: string, newSortOrder: 'asc' | 'desc') => {
        setSortBy(newSortBy);
        setSortOrder(newSortOrder);
        setCurrentPage(1); // Reset to first page when sorting
    }, []);

    // Handle filter changes
    const handleFilterChange = useCallback((key: string, value: string) => {
        setFilterValues(prev => ({
            ...prev,
            [key]: value,
        }));
        setCurrentPage(1); // Reset to first page when filters change
    }, []);
    
    // Handler to update filtered projects (legacy for old filter components)
    // Since we do backend search now, this is mostly a no-op
    const handleSetFilteredProjects = useCallback((newFilteredProjects: AopProject[]) => {
        // Legacy compatibility - do nothing since backend handles filtering
    }, []);

    // Refresh projects
    const refreshProjects = useCallback(() => {
        setCurrentPage(1);
        refetch();
    }, [refetch]);

    // Memoize the context value to prevent unnecessary re-renders
    const value: ProjectIQContextType = useMemo(() => ({
        projects: projects, // Current page projects (pagination)
        filteredProjects: projects, // Same as projects since backend filters
        paginatedProjects: projects, // Current page projects (pagination)
        selectedProject: iqState.selectedItem,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        isLoading: iqState.isLoading,
        searchQuery,
        sortBy,
        sortOrder,
        filterValues,
        setSearchQuery: handleSearchChange,
        handleFilterChange,
        handleProjectClick: iqState.handleItemClick,
        handleDetailsTabClick: iqState.handleDetailsTabClick,
        handlePageChange,
        handlePageSizeChange,
        handleSort,
        setSelectedProject: iqState.setSelectedItem,
        setFilteredProjects: handleSetFilteredProjects,
        refreshProjects,
    }), [
        projects,
        iqState.selectedItem,
        iqState.isLoading,
        iqState.handleItemClick,
        iqState.handleDetailsTabClick,
        iqState.setSelectedItem,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        searchQuery,
        sortBy,
        sortOrder,
        filterValues,
        handleSearchChange,
        handleFilterChange,
        handlePageChange,
        handlePageSizeChange,
        handleSort,
        handleSetFilteredProjects,
        refreshProjects,
    ]);

    return (
        <ProjectIQContext.Provider value={value}>
            {children}
        </ProjectIQContext.Provider>
    );
}

export function useProjectIQ() {
    const context = useContext(ProjectIQContext);

    if (context === undefined) {
        throw new Error('useProjectIQ must be used within a ProjectIQProvider');
    }

    return context;
}