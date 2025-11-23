'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useWorkspaces, type Workspace } from '@/src/features/platform/workspace/hooks/useWorkspaces';
import { useIQContext } from '@/src/features/platform/common/hooks/useIQContext';
import { useDebounce } from '@/src/features/platform/common/hooks/useDebounce';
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
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Debounce search query
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  
  // Fetch workspaces with pagination and search
  const { data, isLoading, refetch: refetchWorkspaces } = useWorkspaces({
    page: currentPage,
    page_size: pageSize,
    search: debouncedSearchQuery || undefined
  });

  const workspaces = data?.items || [];
  const hasWorkspaces = (data?.total || 0) > 0;
  const workspaceCount = data?.total || 0;
  const totalPages = data?.total_pages || 1;
  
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

  // Memoize callback functions to prevent infinite re-renders
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
  }, []);
  
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page when searching
  }, []);
  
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
    currentPage,
    totalPages,
    pageSize,
    totalCount: workspaceCount,
    isLoading: iqState.isLoading,
    hasWorkspaces,
    workspaceCount,
    searchQuery,
    setSearchQuery: handleSearchChange,
    handleWorkspaceClick: iqState.handleItemClick,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    handlePageChange,
    handlePageSizeChange,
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
    currentPage,
    totalPages,
    pageSize,
    workspaceCount,
    hasWorkspaces,
    handlePageChange,
    handlePageSizeChange,
    refetchWorkspaces,
    searchQuery,
    handleSearchChange,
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