'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { Role } from '@synteraiq/compliance-iq';
import { useIQContext } from '@/src/hooks/useIQContext';
import { useIqPanel } from '@synteraiq/design-system';
import { useDebounce } from '@/src/hooks/useDebounce';

interface RolesIQContextType {
    roles: Role[];
    filteredRoles: Role[];
    paginatedRoles: Role[];
    selectedRole: Role | null;
    currentPage: number;
    totalPages: number;
    pageSize: number;
    totalCount: number;
    isLoading: boolean;
    searchQuery: string;
    typeFilter: string;
    setSearchQuery: (query: string) => void;
    setTypeFilter: (filter: string) => void;
    handleRoleClick: (role: Role) => void;
    handleDetailsTabClick: () => void;
    handlePageChange: (page: number) => void;
    handlePageSizeChange: (pageSize: number) => void;
    setSelectedRole: (role: Role | null) => void;
    setFilteredRoles: (roles: Role[]) => void;
    refreshRoles: () => void;
}

const RolesIQContext = createContext<RolesIQContextType | undefined>(undefined);

interface RolesIQProviderProps {
    children: React.ReactNode;
}

export function RolesIQProvider({ children }: RolesIQProviderProps) {
    const { setIsSidebarOpen, setActiveSidebarTabById } = useIqPanel();
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Debounce search query
    const debouncedSearch = useDebounce(searchQuery, 300);

    // Fetch roles - simplified for now, can add pagination params later
    const { data: rolesResponse, isLoading, refetch } = useFetchRoles();

    const allRoles = rolesResponse?.data ?? [];

    // Apply local filtering since API doesn't support search/filter params yet
    const filteredRoles = useMemo(() => {
        let filtered = allRoles;

        // Apply search filter
        if (debouncedSearch) {
            filtered = filtered.filter(r =>
                r.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                r.slug?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                r.description?.toLowerCase().includes(debouncedSearch.toLowerCase())
            );
        }

        // Apply type filter
        if (typeFilter !== 'all') {
            if (typeFilter === 'system') {
                filtered = filtered.filter(r => r.is_system_role);
            } else if (typeFilter === 'custom') {
                filtered = filtered.filter(r => !r.is_system_role);
            }
        }

        return filtered;
    }, [allRoles, debouncedSearch, typeFilter]);

    // Apply pagination locally
    const paginatedRoles = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        return filteredRoles.slice(startIndex, endIndex);
    }, [filteredRoles, currentPage, pageSize]);

    const totalPages = Math.ceil(filteredRoles.length / pageSize);
    const totalCount = filteredRoles.length;

    // Memoize the onItemSelect callback to show insights tab when role is selected
    const handleItemSelect = useCallback((role: Role) => {
        setIsSidebarOpen(true);
        setActiveSidebarTabById('insights');
        return 'insights';
    }, [setIsSidebarOpen, setActiveSidebarTabById]);

    // Use the reusable IQ context hook
    const iqState = useIQContext(paginatedRoles, isLoading, {
        defaultSidebarTab: 'insights',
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

    const handleTypeFilterChange = useCallback((filter: string) => {
        setTypeFilter(filter);
        setCurrentPage(1); // Reset to first page when changing filter
    }, []);

    // Handler to update filtered roles (for compatibility)
    const handleSetFilteredRoles = useCallback((newFilteredRoles: Role[]) => {
        console.log('Legacy filter component used, roles count:', newFilteredRoles.length);
    }, []);

    // Refresh roles
    const refreshRoles = useCallback(() => {
        refetch();
    }, [refetch]);

    // Memoize the context value to prevent unnecessary re-renders
    const value: RolesIQContextType = useMemo(() => ({
        roles: allRoles, // All roles from API
        filteredRoles: filteredRoles, // Filtered based on search and type
        paginatedRoles: paginatedRoles, // Current page of filtered roles
        selectedRole: iqState.selectedItem,
        currentPage,
        totalPages,
        pageSize,
        totalCount,
        isLoading: iqState.isLoading,
        searchQuery,
        typeFilter,
        setSearchQuery: handleSearchChange,
        setTypeFilter: handleTypeFilterChange,
        handleRoleClick: iqState.handleItemClick,
        handleDetailsTabClick: iqState.handleDetailsTabClick,
        handlePageChange,
        handlePageSizeChange,
        setSelectedRole: iqState.setSelectedItem,
        setFilteredRoles: handleSetFilteredRoles,
        refreshRoles,
    }), [
        allRoles,
        filteredRoles,
        paginatedRoles,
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
        typeFilter,
        handleSearchChange,
        handleTypeFilterChange,
        handlePageChange,
        handlePageSizeChange,
        handleSetFilteredRoles,
        refreshRoles,
    ]);

    return (
        <RolesIQContext.Provider value={value}>
            {children}
        </RolesIQContext.Provider>
    );
}

export function useRolesIQ() {
    const context = useContext(RolesIQContext);

    if (context === undefined) {
        throw new Error('useRolesIQ must be used within a RolesIQProvider');
    }

    return context;
}