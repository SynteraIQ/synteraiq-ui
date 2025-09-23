'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { PERMISSIONS, Role, DeleteRoleDialog } from '@synteraiq/compliance-iq';
import { useIQContext } from '@/src/hooks/useIQContext';
import { useIqPanel } from '@synteraiq/design-system';
import { useDebounce } from '@/src/hooks/useDebounce';
import { useMutateDeleteRole } from '@/src/features/compliance/api/useMutateDeleteRole';
import { toast } from 'sonner';
import { usePermissions } from '../features/compliance/hooks/use-permissions';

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
}

const RolesIQContext = createContext<RolesIQContextType | undefined>(undefined);

interface RolesIQProviderProps {
    children: React.ReactNode;
}

export function RolesIQProvider({ children }: RolesIQProviderProps) {
    const { setIsSidebarOpen, setActiveSidebarTabById, updateActiveView } = useIqPanel();
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(15);
    const { hasPermissions } = usePermissions();

    // Delete dialog state
    const [deleteDialogState, setDeleteDialogState] = useState<{
        isOpen: boolean;
        role: Role | null;
        isDeleting: boolean;
    }>({
        isOpen: false,
        role: null,
        isDeleting: false
    });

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

    // Action handlers for role operations
    const handleEditRole = useCallback((role: Role) => {
        updateActiveView('create-role', { roleId: role.id });
    }, [updateActiveView]);

    const handleDuplicateRole = useCallback((role: Role) => {
        console.log('Duplicate role:', role);
        // Navigate to create-role view with the role data to duplicate
        updateActiveView('create-role', { duplicateFrom: role });
    }, [updateActiveView]);

    const handleDeleteRole = useCallback((role: Role) => {
        // Check permissions first
        if (!hasPermissions(PERMISSIONS.ROLE.DELETE) || role.is_system_role) {
            toast.error('You cannot delete this role');
            return;
        }

        // Open the delete dialog
        setDeleteDialogState({
            isOpen: true,
            role: role,
            isDeleting: false
        });
    }, [hasPermissions]);

    // Handle the actual deletion when confirmed in the dialog
    const handleConfirmDelete = useCallback(async () => {
        const role = deleteDialogState.role;
        if (!role) return;

        setDeleteDialogState(prev => ({ ...prev, isDeleting: true }));

        try {
            await deleteRoleMutation.mutateAsync(role.id);
            toast.success(`Role "${role.name}" deleted successfully`);
            refreshRoles();
            // Close the dialog
            setDeleteDialogState({
                isOpen: false,
                role: null,
                isDeleting: false
            });
        } catch (error: any) {
            console.error('Failed to delete role:', error);

            // Handle detailed error messages from API
            if (error?.detail?.message) {
                const detail = error.detail;
                let errorMessage = detail.message;

                // Add metadata info if role is in use
                if (detail.code === 'ROLE_IN_USE' && detail.metadata?.assigned_users_count) {
                    errorMessage = `${errorMessage} (${detail.metadata.assigned_users_count} user${detail.metadata.assigned_users_count > 1 ? 's' : ''})`;
                }

                // Show the detailed error message
                toast.error(errorMessage);
            } else if (error?.message) {
                toast.error(error.message);
            } else {
                toast.error('Failed to delete role. Please try again.');
            }

            // Reset deleting state but keep dialog open
            setDeleteDialogState(prev => ({ ...prev, isDeleting: false }));
        }
    }, [deleteDialogState.role, deleteRoleMutation, refreshRoles]);

    // Handle closing the delete dialog
    const handleCloseDeleteDialog = useCallback(() => {
        setDeleteDialogState({
            isOpen: false,
            role: null,
            isDeleting: false
        });
    }, []);

    const handleAddRole = useCallback(() => {
        if (!hasPermissions(PERMISSIONS.ROLE.CREATE)) return;
        updateActiveView('create-role');
    }, [updateActiveView]);

    const canEdit = useCallback((role?: Role | null): boolean => {
        // Use selectedRole from state if no role is passed
        const roleToCheck = role !== undefined ? role : iqState.selectedItem;
        return !!(hasPermissions(PERMISSIONS.ROLE.UPDATE) && roleToCheck && !roleToCheck.is_system_role);
    }, [hasPermissions, iqState.selectedItem]);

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
    ]);

    return (
        <RolesIQContext.Provider value={value}>
            {children}
            {deleteDialogState.role && (
                <DeleteRoleDialog
                    isOpen={deleteDialogState.isOpen}
                    onClose={handleCloseDeleteDialog}
                    onDelete={handleConfirmDelete}
                    roleName={deleteDialogState.role.name}
                    isDeleting={deleteDialogState.isDeleting}
                />
            )}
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