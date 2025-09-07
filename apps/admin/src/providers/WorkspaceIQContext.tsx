'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useWorkspaces } from '@/src/features/workspace/hooks/useWorkspaces';
import { useIQContext } from '@/src/hooks/useIQContext';

export interface Workspace {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  domain_id: string;
  domain_name: string;
  environment?: string;
  max_users?: number;
  current_users?: number;
  created_at: string;
  updated_at?: string;
  is_active: boolean;
  settings?: {
    features?: {
      chat_enabled?: boolean;
      analytics_enabled?: boolean;
      api_access?: boolean;
    };
  };
}

interface WorkspaceIQContextType {
  workspaces: Workspace[];
  paginatedWorkspaces: Workspace[];
  selectedWorkspace: Workspace | null;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  isLoading: boolean;
  hasWorkspaces: boolean;
  workspaceCount: number;
  handleWorkspaceClick: (workspace: Workspace) => void;
  handleDetailsTabClick: () => void;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
  setSelectedWorkspace: (workspace: Workspace | null) => void;
  refetchWorkspaces: () => void;
}

const WorkspaceIQContext = createContext<WorkspaceIQContextType | undefined>(undefined);

interface WorkspaceIQProviderProps {
  children: React.ReactNode;
}

export function WorkspaceIQProvider({ children }: WorkspaceIQProviderProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  // Fetch workspaces
  const { data, isLoading, refetch: refetchWorkspaces } = useWorkspaces();
  
  const workspaces = data?.workspaces || [];
  const hasWorkspaces = data?.has_workspaces || false;
  const workspaceCount = data?.count || 0;
  
  // Calculate pagination
  const totalPages = Math.ceil(workspaceCount / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedWorkspaces = workspaces.slice(startIndex, endIndex);

  // Use the reusable IQ context hook
  const iqState = useIQContext<Workspace>(workspaces as Workspace[], isLoading, {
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
      
      if (workspace.current_users && workspace.max_users && 
          workspace.current_users >= workspace.max_users * 0.8) {
        return 'permissions'; // Alert about user limit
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

  // Memoize the context value to prevent unnecessary re-renders
  const value: WorkspaceIQContextType = useMemo(() => ({
    workspaces: workspaces,
    paginatedWorkspaces: paginatedWorkspaces,
    selectedWorkspace: iqState.selectedItem,
    currentPage,
    totalPages,
    pageSize,
    totalCount: workspaceCount,
    isLoading: iqState.isLoading,
    hasWorkspaces,
    workspaceCount,
    handleWorkspaceClick: iqState.handleItemClick,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    handlePageChange,
    handlePageSizeChange,
    setSelectedWorkspace: iqState.setSelectedItem,
    refetchWorkspaces,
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