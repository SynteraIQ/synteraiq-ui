'use client';

import React, { createContext, useContext, useState } from 'react';
import { useParams } from 'next/navigation';
import { useFetchAOPUploadHistory } from '@/src/features/playbooks/capex/aop/api/useFetchAOPUploadHistory';
import { useIqPanel } from '@synteraiq/design-system';
import { AopUploadHistory } from '@/src/features/playbooks/capex/aop/model/types';
import { useIQContext } from '@/src/features/platform/common/hooks/useIQContext';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useSearchWithDebounce } from '@/src/features/platform/common/hooks/useSearchWithDebounce';

interface AopIQContextType {
  uploadHistory: AopUploadHistory[];
  paginatedUploads: AopUploadHistory[];
  selectedUpload: AopUploadHistory | null;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  isLoading: boolean;
  isUploading: boolean;
  uploadProgress: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleUploadClick: (upload: AopUploadHistory) => void;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
  setSelectedUpload: (upload: AopUploadHistory | null) => void;
  handleUploadStart: () => void;
  handleUploadComplete: () => void;
  setUploadProgress: (progress: number) => void;
  refreshHistory: () => void;
}

const AopIQContext = createContext<AopIQContextType | undefined>(undefined);

interface AopIQProviderProps {
  children: React.ReactNode;
}

export function AopIQProvider({ children }: AopIQProviderProps) {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex'; // Fallback to 'capex' for legacy routes
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

  const { setActiveSidebarTabById, setIsSidebarOpen } = useIqPanel();

  // Use common pagination hook
  const pagination = usePagination({ initialPageSize: 10 });

  // Use common search hook with debounce
  const search = useSearchWithDebounce({
    debounceMs: 300,
    onSearchChange: () => pagination.resetToFirstPage(),
  });

  // Pass search parameter and playbook slug to the fetch hook
  const { data: historyData, refetch, isLoading } = useFetchAOPUploadHistory({
    playbookSlug,
    workspaceSlug,
    page: pagination.currentPage,
    page_size: pagination.pageSize,
    search: search.debouncedSearchQuery
  });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Ensure uploadHistory is always an array
  const items = historyData?.items;
  const uploadHistory = Array.isArray(items) ? items : [];
  const totalPages = historyData?.total_pages ?? 1;
  const totalCount = historyData?.total ?? 0;

  // Use the IQ context
  const iqState = useIQContext(uploadHistory, isLoading, {
    defaultSidebarTab: 'details',
    onItemSelect: (upload) => {
      // Always open details tab for uploads
      setIsSidebarOpen(true);
      return 'details';
    }
  });

  const handleUploadStart = () => {
    setIsUploading(true);
    setUploadProgress(0);
  };

  const handleUploadComplete = () => {
    setIsUploading(false);
    setUploadProgress(100);
    // Refresh the upload history
    refetch();
    // Show the history tab
    setActiveSidebarTabById("history");
  };

  const refreshHistory = () => {
    refetch();
  };

  // Map the generic state to our specific type
  const value: AopIQContextType = {
    uploadHistory: uploadHistory,
    paginatedUploads: uploadHistory, // Already paginated from backend
    selectedUpload: iqState.selectedItem,
    currentPage: pagination.currentPage,
    totalPages,
    pageSize: pagination.pageSize,
    totalCount,
    isLoading: iqState.isLoading,
    isUploading,
    uploadProgress,
    searchQuery: search.searchQuery,
    setSearchQuery: search.setSearchQuery,
    handleUploadClick: iqState.handleItemClick,
    handlePageChange: pagination.handlePageChange,
    handlePageSizeChange: pagination.handlePageSizeChange,
    setSelectedUpload: iqState.setSelectedItem,
    handleUploadStart,
    handleUploadComplete,
    setUploadProgress,
    refreshHistory,
  };

  return (
    <AopIQContext.Provider value={value}>
      {children}
    </AopIQContext.Provider>
  );
}

export function useAopIQ() {
  const context = useContext(AopIQContext);

  if (context === undefined) {
    throw new Error('useAopIQ must be used within a AopIQProvider');
  }

  return context;
}