'use client';

import React, { createContext, useContext, useCallback, useMemo, useEffect } from 'react';
import { useWorkspaces, type Workspace } from '@/src/features/platform/workspace/hooks/useWorkspaces';
import { useIQContext } from '@/src/features/platform/common/hooks/useIQContext';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useSearchWithDebounce } from '@/src/features/platform/common/hooks/useSearchWithDebounce';
import type { Workspace as SdkWorkspace } from '@synteraiq/compliance-iq';

interface WorkspaceIQContextType {
  workspaces: SdkWorkspace[];
  paginatedWorkspaces: SdkWorkspace[];
  selectedWorkspace: SdkWorkspace | null;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  isLoading: boolean;
  hasWorkspaces: boolean;
  workspaceCount: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleWorkspaceClick: (workspace: SdkWorkspace) => void;
  handleDetailsTabClick: () => void;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
  setSelectedWorkspace: (workspace: SdkWorkspace | null) => void;
  refetchWorkspaces: () => void;
  handleEditWorkspace: (workspace: SdkWorkspace) => void;
}

const WorkspaceIQContext = createContext<WorkspaceIQContextType | undefined>(undefined);

interface WorkspaceIQProviderProps {
  children: React.ReactNode;
}

export function WorkspaceIQProvider({ children }: WorkspaceIQProviderProps) {
  // Use common pagination hook
  const pagination = usePagination({ initialPageSize: 15 });

  // Use common search hook with debounce
  const search = useSearchWithDebounce({
    debounceMs: 300,
    onSearchChange: () => pagination.resetToFirstPage(),
  });

  // Fetch workspaces with pagination and search
  const { data, isLoading, refetch: refetchWorkspaces } = useWorkspaces({
    page: pagination.currentPage,
    page_size: pagination.pageSize,
    search: search.debouncedSearchQuery || undefined
  });

  // Update pagination totals from API response
  useEffect(() => {
    if (data) {
      pagination.setTotalPages(data.total_pages || 1);
      pagination.setTotalCount(data.total || 0);
    }
  }, [data, pagination]);

  const workspaces = data?.items || [];
  const hasWorkspaces = (data?.total || 0) > 0;
  const workspaceCount = data?.total || 0;

  // Data is already paginated from the backend
  const paginatedWorkspaces = workspaces;

  // Use the reusable IQ context hook
  const iqState = useIQContext<SdkWorkspace>(workspaces as SdkWorkspace[], isLoading, {
    defaultSidebarTab: 'details',
    /**
     * Auto-open appropriate sidebar tab based on workspace status
     * 
     * When a workspace is selected, automatically determines which sidebar tab to open:
     * - SETTINGS TAB: For workspaces that need configuration
     * - DETAILS TAB: For active workspaces to show information
     * - PERMISSIONS TAB: For workspaces with user management needs
     */
    onItemSelect: (workspace) => {
      if (!workspace.is_active) {
        return 'settings';
      }
      
      // Check member count if needed
      if (workspace.member_count && workspace.member_count >= 100) {
        return 'permissions'; // Alert about high user count
      }
      
      return 'details';
    }
  });

  const handleEditWorkspace = useCallback((workspace: SdkWorkspace) => {
    // Set selected workspace and open edit view/sidebar
    iqState.setSelectedItem(workspace);
    // You can add additional edit logic here
    console.log('Edit workspace:', workspace);
  }, [iqState]);

  // Memoize the context value to prevent unnecessary re-renders
  const value: WorkspaceIQContextType = useMemo(() => ({
    workspaces: workspaces as SdkWorkspace[],
    paginatedWorkspaces: paginatedWorkspaces as SdkWorkspace[],
    selectedWorkspace: iqState.selectedItem,
    currentPage: pagination.currentPage,
    totalPages: pagination.totalPages,
    pageSize: pagination.pageSize,
    totalCount: workspaceCount,
    isLoading: iqState.isLoading,
    hasWorkspaces,
    workspaceCount,
    searchQuery: search.searchQuery,
    setSearchQuery: search.setSearchQuery,
    handleWorkspaceClick: iqState.handleItemClick,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    handlePageChange: pagination.handlePageChange,
    handlePageSizeChange: pagination.handlePageSizeChange,
    setSelectedWorkspace: iqState.setSelectedItem,
    refetchWorkspaces,
    handleEditWorkspace,
  }), [
    workspaces,
    paginatedWorkspaces,
    iqState.selectedItem,
    iqState.isLoading,
    iqState.handleItemClick,
    iqState.handleDetailsTabClick,
    iqState.setSelectedItem,
    pagination.currentPage,
    pagination.totalPages,
    pagination.pageSize,
    pagination.handlePageChange,
    pagination.handlePageSizeChange,
    workspaceCount,
    hasWorkspaces,
    refetchWorkspaces,
    search.searchQuery,
    search.setSearchQuery,
    handleEditWorkspace,
  ]);

  return (
    <WorkspaceIQContext.Provider value={value}>
      {children}
    </WorkspaceIQContext.Provider>
  );
}

export function useWorkspaceIQ() {
  const context = useContext(WorkspaceIQContext);

  if (context === undefined) {
    throw new Error('useWorkspaceIQ must be used within a WorkspaceIQProvider');
  }

  return context;
}