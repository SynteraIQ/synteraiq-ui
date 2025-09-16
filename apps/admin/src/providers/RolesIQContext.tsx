'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { Role } from '@synteraiq/compliance-iq';
import { useIQContext } from '@/src/hooks/useIQContext';
import { useIqPanel } from '@synteraiq/design-system';
import { useDebounce } from '@/src/hooks/useDebounce';
import { useAuth } from '@/src/providers/AuthContext';
import { useMutateDeleteRole } from '@/src/features/compliance/api/useMutateDeleteRole';
import { toast } from 'sonner';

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
    // Action handlers
    handleEditRole: (role: Role) => void;
    handleDuplicateRole: (role: Role) => void;
    handleDeleteRole: (role: Role) => void;
    handleAddRole: () => void;
    // Permission helpers
    isAdmin: () => boolean;
    canEdit: (role?: Role | null) => boolean;
}

const RolesIQContext = createContext<RolesIQContextType | undefined>(undefined);

interface RolesIQProviderProps {
    children: React.ReactNode;
}

export function RolesIQProvider({ children }: RolesIQProviderProps) {
    const { setIsSidebarOpen, setActiveSidebarTabById, activeSidebarTab, updateActiveView } = useIqPanel();
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Delete role mutation
    const deleteRoleMutation = useMutateDeleteRole();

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

    // Memoize the onItemSelect callback to show details tab when role is selected
    const handleItemSelect = useCallback((role: Role) => {
        setIsSidebarOpen(true);
        // Always switch to details tab when a role is selected
        setTimeout(() => {
            setActiveSidebarTabById('details');
        }, 0);
        return 'details';
    }, [setIsSidebarOpen, setActiveSidebarTabById]);

    // Use the reusable IQ context hook
    const iqState = useIQContext(paginatedRoles, isLoading, {
        defaultSidebarTab: 'insights',  // Default to insights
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

    // Permission helper functions (moved up to be used by other handlers)
    const isAdmin = useCallback(() => {
        const userRole = (user?.roles?.[0] as 'operator' | 'sme' | 'admin') || 'operator';
        return userRole === 'admin';
    }, [user]);

    // Action handlers for role operations
    const handleEditRole = useCallback((role: Role) => {
        updateActiveView('create-role', { roleId: role.id });
    }, [updateActiveView]);

    const handleDuplicateRole = useCallback((role: Role) => {
        console.log('Duplicate role:', role);
        // Navigate to create-role view with the role data to duplicate
        updateActiveView('create-role', { duplicateFrom: role });
    }, [updateActiveView]);

    const handleDeleteRole = useCallback(async (role: Role) => {
        // Check permissions first
        if (!isAdmin() || role.is_system_role) {
            toast.error('You cannot delete this role');
            return;
        }

        // Show confirmation dialog
        const confirmed = window.confirm(
            `Are you sure you want to delete the role "${role.name}"? This action cannot be undone.`
        );

        if (!confirmed) {
            return;
        }

        try {
            await deleteRoleMutation.mutateAsync(role.id);
            toast.success(`Role "${role.name}" deleted successfully`);
            refreshRoles();
        } catch (error) {
            console.error('Failed to delete role:', error);
            toast.error('Failed to delete role. Please try again.');
        }
    }, [deleteRoleMutation, refreshRoles, isAdmin]);

    const handleAddRole = useCallback(() => {
        if (!isAdmin()) return;
        updateActiveView('create-role');
    }, [updateActiveView, isAdmin]);

    const canEdit = useCallback((role?: Role | null): boolean => {
        // Use selectedRole from state if no role is passed
        const roleToCheck = role !== undefined ? role : iqState.selectedItem;
        return !!(isAdmin() && roleToCheck && !roleToCheck.is_system_role);
    }, [isAdmin, iqState.selectedItem]);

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
        handleEditRole,
        handleDuplicateRole,
        handleDeleteRole,
        handleAddRole,
        isAdmin,
        canEdit,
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
        handleEditRole,
        handleDuplicateRole,
        handleDeleteRole,
        handleAddRole,
        isAdmin,
        canEdit,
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