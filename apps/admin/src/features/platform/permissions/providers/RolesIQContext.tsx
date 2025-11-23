'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useFetchRoles } from '@/src/features/platform/auth/api/useFetchRoles';
import { PERMISSIONS, Role, DeleteRoleDialog } from '@synteraiq/compliance-iq';
import { useIQContext } from '@/src/features/platform/common/hooks/useIQContext';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useSearchWithDebounce } from '@/src/features/platform/common/hooks/useSearchWithDebounce';
import { useIqPanel } from '@synteraiq/design-system';
import { useMutateDeleteRole } from '@/src/features/platform/compliance/api/useMutateDeleteRole';
import { toast } from 'sonner';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';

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
    setSearchQuery: (query: string) => void;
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
    const { hasPermissions } = usePermissions();

    // Use common pagination hook
    const pagination = usePagination({ initialPageSize: 15 });

    // Use common search hook with debounce
    const search = useSearchWithDebounce({
        debounceMs: 300,
        onSearchChange: () => pagination.resetToFirstPage(),
    });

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

    // Fetch roles with pagination parameters
    // Roles are account-level only, no workspace filtering
    const roleQueryParams = useMemo(() => ({
        page: pagination.currentPage,
        page_size: pagination.pageSize,
        search: search.debouncedSearchQuery || undefined,
    }), [pagination.currentPage, pagination.pageSize, search.debouncedSearchQuery]);

    const { data: rolesResponse, isLoading, refetch } = useFetchRoles(roleQueryParams);

    const allRoles = rolesResponse?.items ?? [];

    // No local filtering needed - API handles search
    const filteredRoles = useMemo(() => {
        return allRoles;
    }, [allRoles]);

    // Apply pagination locally
    const paginatedRoles = useMemo(() => {
        const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
        const endIndex = startIndex + pagination.pageSize;
        return filteredRoles.slice(startIndex, endIndex);
    }, [filteredRoles, pagination.currentPage, pagination.pageSize]);

    const totalPages = Math.ceil(filteredRoles.length / pagination.pageSize);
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
        currentPage: pagination.currentPage,
        totalPages,
        pageSize: pagination.pageSize,
        totalCount,
        isLoading: iqState.isLoading,
        searchQuery: search.searchQuery,
        setSearchQuery: search.setSearchQuery,
        handleRoleClick: iqState.handleItemClick,
        handleDetailsTabClick: iqState.handleDetailsTabClick,
        handlePageChange: pagination.handlePageChange,
        handlePageSizeChange: pagination.handlePageSizeChange,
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
        pagination.currentPage,
        pagination.pageSize,
        pagination.handlePageChange,
        pagination.handlePageSizeChange,
        totalPages,
        totalCount,
        search.searchQuery,
        search.setSearchQuery,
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