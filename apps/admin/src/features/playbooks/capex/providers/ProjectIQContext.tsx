'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useFetchProjects } from '@/src/features/playbooks/capex/projects/api/useFetchProjects';
import { AopProject } from '@/src/features/playbooks/capex/projects/model/types';
import { useIQContext } from '@/src/features/platform/common/hooks/useIQContext';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useSearchWithDebounce } from '@/src/features/platform/common/hooks/useSearchWithDebounce';
import { useAccessibleDepartments } from '@/src/features/platform/auth/hooks/useAccessibleDepartments';
import { useIqPanel } from '@synteraiq/design-system';

interface ProjectIQContextType {
    projects: AopProject[];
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
    setSearchQuery: (query: string) => void;
    handleProjectClick: (project: AopProject) => void;
    handleDetailsTabClick: () => void;
    handlePageChange: (page: number) => void;
    handlePageSizeChange: (pageSize: number) => void;
    handleSort: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
    setSelectedProject: (project: AopProject | null) => void;
    /** Reset to page 1 and refetch (e.g. after creating a project). */
    refreshProjects: () => void;
    /** Refetch current page without changing pagination (e.g. after editing a project). */
    refetchProjectsInPlace: () => void;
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
    const { departmentIds, isAdmin, isLoading: deptLoading } = useAccessibleDepartments();

    // Single-dept users: pass department_id as defense-in-depth (backend also auto-scopes).
    // Multi-dept / admin: omit so the backend's resolve_department_access handles it.
    const deptParam = useMemo(() => {
        if (deptLoading || isAdmin || departmentIds.length !== 1) return undefined;
        return departmentIds[0];
    }, [deptLoading, isAdmin, departmentIds]);

    // Use common pagination hook (aligned with backend default of 20)
    const pagination = usePagination({ initialPageSize: 20 });

    // Use common search hook with debounce
    const search = useSearchWithDebounce({
        debounceMs: 300,
        onSearchChange: () => pagination.resetToFirstPage(),
    });

    const [sortBy, setSortBy] = useState('created_at');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    // Fetch projects with search, pagination, and sorting (backend-driven)
    const { data: projectsResponse, isLoading, refetch, isFetching } = useFetchProjects({
        playbookSlug,
        workspaceSlug,
        page: pagination.currentPage,
        page_size: pagination.pageSize,
        search: search.debouncedSearchQuery,
        sort_by: sortBy,
        sort_order: sortOrder,
        department_id: deptParam,
    });

    // Ensure projects is always an array - memoize to prevent infinite loops
    const items = projectsResponse?.items;
    const currentPageProjects = React.useMemo(() => {
        return Array.isArray(items) ? items : [];
    }, [items]);
    const totalPages = projectsResponse?.total_pages ?? 1;
    const totalCount = projectsResponse?.total ?? 0;

    // Reset to page 1 when sort changes
    React.useEffect(() => {
        pagination.resetToFirstPage();
    }, [sortBy, sortOrder]);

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

    // Refresh projects (new items often appear on page 1)
    const refreshProjects = useCallback(() => {
        pagination.resetToFirstPage();
        refetch();
    }, [refetch, pagination]);

    const refetchProjectsInPlace = useCallback(() => {
        void refetch();
    }, [refetch]);

    // Memoize the context value to prevent unnecessary re-renders
    const value: ProjectIQContextType = useMemo(() => ({
        projects: projects,
        paginatedProjects: projects,
        selectedProject: iqState.selectedItem,
        currentPage: pagination.currentPage,
        totalPages,
        pageSize: pagination.pageSize,
        totalCount,
        isLoading: iqState.isLoading,
        searchQuery: search.searchQuery,
        sortBy,
        sortOrder,
        setSearchQuery: search.setSearchQuery,
        handleProjectClick: iqState.handleItemClick,
        handleDetailsTabClick: iqState.handleDetailsTabClick,
        handlePageChange: pagination.handlePageChange,
        handlePageSizeChange: pagination.handlePageSizeChange,
        handleSort,
        setSelectedProject: iqState.setSelectedItem,
        refreshProjects,
        refetchProjectsInPlace,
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
        handleSort,
        refreshProjects,
        refetchProjectsInPlace,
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