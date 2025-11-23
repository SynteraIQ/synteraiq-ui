'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useFetchProjects } from '@/src/features/playbooks/capex/projects/api/useFetchProjects';
import { useFetchAOPProjectMetadata } from '@/src/features/playbooks/capex/projects/api/useFetchAOPProjectMetadata';
import { useFetchDepartments } from '@/src/features/platform/departments/api/useFetchDepartments';
import { AopProject } from '@/src/features/playbooks/capex/projects/model/types';
import { useIQContext } from '@/src/features/platform/common/hooks/useIQContext';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useSearchWithDebounce } from '@/src/features/platform/common/hooks/useSearchWithDebounce';
import { useIqPanel } from '@synteraiq/design-system';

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

    // Use common pagination hook
    const pagination = usePagination({ initialPageSize: 10 });

    // Use common search hook with debounce
    const search = useSearchWithDebounce({
        debounceMs: 300,
        onSearchChange: () => pagination.resetToFirstPage(),
    });

    const [sortBy, setSortBy] = useState('created_at');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    // Filter state (only departments and priorities - removed statuses and types per UI requirements)
    const [filterValues, setFilterValues] = useState<Record<string, string>>({
        departments: 'all',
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
        const priority = filterValues.priorities !== 'all' ? filterValues.priorities : undefined;
        const department_id = departmentId || undefined;

        return {
            priority,
            department_id,
        };
    }, [filterValues.priorities, departmentId, filterValues]);

    // Fetch projects with search, pagination, sorting, and filters (backend-driven)
    const { data: projectsResponse, isLoading, refetch, isFetching } = useFetchProjects({
        playbookSlug,
        workspaceSlug,
        page: pagination.currentPage,
        page_size: pagination.pageSize,
        search: search.debouncedSearchQuery,
        sort_by: sortBy,
        sort_order: sortOrder,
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

    // Reset to page 1 when sort or filters change
    React.useEffect(() => {
        pagination.resetToFirstPage();
    }, [sortBy, sortOrder, filterValues]);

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
    
    const handleSort = useCallback((newSortBy: string, newSortOrder: 'asc' | 'desc') => {
        setSortBy(newSortBy);
        setSortOrder(newSortOrder);
        // pagination reset handled by useEffect
    }, []);

    // Handle filter changes
    const handleFilterChange = useCallback((key: string, value: string) => {
        setFilterValues(prev => ({
            ...prev,
            [key]: value,
        }));
        // pagination reset handled by useEffect
    }, []);
    
    // Handler to update filtered projects (legacy for old filter components)
    // Since we do backend search now, this is mostly a no-op
    const handleSetFilteredProjects = useCallback((newFilteredProjects: AopProject[]) => {
        // Legacy compatibility - do nothing since backend handles filtering
    }, []);

    // Refresh projects
    const refreshProjects = useCallback(() => {
        pagination.resetToFirstPage();
        refetch();
    }, [refetch, pagination]);

    // Memoize the context value to prevent unnecessary re-renders
    const value: ProjectIQContextType = useMemo(() => ({
        projects: projects, // Current page projects (pagination)
        filteredProjects: projects, // Same as projects since backend filters
        paginatedProjects: projects, // Current page projects (pagination)
        selectedProject: iqState.selectedItem,
        currentPage: pagination.currentPage,
        totalPages,
        pageSize: pagination.pageSize,
        totalCount,
        isLoading: iqState.isLoading,
        searchQuery: search.searchQuery,
        sortBy,
        sortOrder,
        filterValues,
        setSearchQuery: search.setSearchQuery,
        handleFilterChange,
        handleProjectClick: iqState.handleItemClick,
        handleDetailsTabClick: iqState.handleDetailsTabClick,
        handlePageChange: pagination.handlePageChange,
        handlePageSizeChange: pagination.handlePageSizeChange,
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
        pagination.currentPage,
        pagination.pageSize,
        pagination.handlePageChange,
        pagination.handlePageSizeChange,
        totalPages,
        totalCount,
        search.searchQuery,
        search.setSearchQuery,
        sortBy,
        sortOrder,
        filterValues,
        handleFilterChange,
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