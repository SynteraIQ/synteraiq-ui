'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useFetchProjects } from '@/src/features/capex/projects/api/useFetchProjects';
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
    isLoadingMore: boolean;
    hasMore: boolean;
    searchQuery: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    setSearchQuery: (query: string) => void;
    handleProjectClick: (project: AopProject) => void;
    handleDetailsTabClick: () => void;
    handlePageChange: (page: number) => void;
    handlePageSizeChange: (pageSize: number) => void;
    handleSort: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
    loadMoreProjects: () => Promise<void>;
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
    const [pageSize, setPageSize] = useState(100); // Max allowed by backend for client-side filtering (Linear-style)
    const [sortBy, setSortBy] = useState('created_at');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [accumulatedProjects, setAccumulatedProjects] = useState<AopProject[]>([]);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    // Debounce search query
    const debouncedSearch = useDebounce(searchQuery, 300);

    // Fetch projects with search, pagination, and sorting
    const { data: projectsResponse, isLoading, refetch, isFetching } = useFetchProjects({
        playbookSlug,
        workspaceSlug,
        page: currentPage,
        page_size: pageSize,
        search: debouncedSearch,
        sort_by: sortBy,
        sort_order: sortOrder
    });

    // Ensure projects is always an array
    const items = projectsResponse?.items;
    const currentPageProjects = Array.isArray(items) ? items : [];
    const totalPages = projectsResponse?.total_pages ?? 1;
    const totalCount = projectsResponse?.total ?? 0;

    // Accumulate projects across pages
    React.useEffect(() => {
        if (currentPage === 1) {
            // Reset accumulated projects when starting fresh (search/sort changed)
            setAccumulatedProjects(currentPageProjects);
        } else if (currentPageProjects.length > 0) {
            // Append new page to accumulated projects
            setAccumulatedProjects(prev => {
                // Avoid duplicates by checking IDs
                const existingIds = new Set(prev.map(p => p.id));
                const newProjects = currentPageProjects.filter(p => !existingIds.has(p.id));
                return [...prev, ...newProjects];
            });
        }
    }, [currentPageProjects, currentPage]);

    // Reset accumulated projects when search, sort, or filters change
    React.useEffect(() => {
        setAccumulatedProjects([]);
        setCurrentPage(1);
    }, [debouncedSearch, sortBy, sortOrder]);

    const projects = accumulatedProjects.length > 0 ? accumulatedProjects : currentPageProjects;
    const hasMore = currentPage < totalPages;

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
    
    // Handler to update filtered projects (legacy for old filter components)
    // Since we do backend search now, this is mostly a no-op
    const handleSetFilteredProjects = useCallback((newFilteredProjects: AopProject[]) => {
        // Legacy compatibility - do nothing since backend handles filtering
    }, []);
    
    // Load more projects (fetch next page)
    const loadMoreProjects = useCallback(async () => {
        if (hasMore && !isLoadingMore && !isLoading && !isFetching) {
            setIsLoadingMore(true);
            setCurrentPage(prev => prev + 1);
            // isLoadingMore will be set to false when the query completes (via useEffect)
        }
    }, [hasMore, isLoadingMore, isLoading, isFetching]);

    // Reset isLoadingMore when fetch completes
    React.useEffect(() => {
        if (!isFetching && isLoadingMore) {
            setIsLoadingMore(false);
        }
    }, [isFetching, isLoadingMore]);

    // Refresh projects
    const refreshProjects = useCallback(() => {
        setAccumulatedProjects([]);
        setCurrentPage(1);
        refetch();
    }, [refetch]);

    // Memoize the context value to prevent unnecessary re-renders
    const value: ProjectIQContextType = useMemo(() => ({
        projects: projects, // All accumulated projects across pages
        filteredProjects: projects, // Same as projects since backend filters
        paginatedProjects: projects, // All accumulated projects
        selectedProject: iqState.selectedItem,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        isLoading: iqState.isLoading,
        isLoadingMore,
        hasMore,
        searchQuery,
        sortBy,
        sortOrder,
        setSearchQuery: handleSearchChange,
        handleProjectClick: iqState.handleItemClick,
        handleDetailsTabClick: iqState.handleDetailsTabClick,
        handlePageChange,
        handlePageSizeChange,
        handleSort,
        loadMoreProjects,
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
        isLoadingMore,
        hasMore,
        searchQuery,
        sortBy,
        sortOrder,
        handleSearchChange,
        handlePageChange,
        handlePageSizeChange,
        handleSort,
        loadMoreProjects,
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