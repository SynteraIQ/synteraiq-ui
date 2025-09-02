'use client';

import React, { createContext, useContext, useState } from 'react';
import { useFetchAOPUploadHistory } from '@/src/features/aop/api/useFetchAOPUploadHistory';
import { useIqPanel } from '@synteraiq/design-system';
import { AopUploadHistory } from '@/src/features/aop/model/types';
import { useIQContext } from '@/src/hooks/useIQContext';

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
  handleUploadClick: (upload: AopUploadHistory) => void;
  handleDetailsTabClick: () => void;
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
  const { setActiveSidebarTabById, setIsSidebarOpen } = useIqPanel();
  const { data: historyData, refetch, isLoading } = useFetchAOPUploadHistory();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadHistory = historyData?.items || [];

  // Use the reusable IQ context hook with pagination
  const iqState = useIQContext(uploadHistory, isLoading || false, {
    defaultSidebarTab: 'details',
    paginationOptions: {
      initialPageSize: 5,
      persistState: true,
      storageKey: 'aop-iq-pagination'
    },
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
    uploadHistory: iqState.items,
    paginatedUploads: iqState.paginatedItems || [],
    selectedUpload: iqState.selectedItem,
    currentPage: iqState.currentPage || 1,
    totalPages: iqState.totalPages || 1,
    pageSize: iqState.pageSize || 5,
    totalCount: iqState.totalCount || 0,
    isLoading: iqState.isLoading,
    isUploading,
    uploadProgress,
    handleUploadClick: iqState.handleItemClick,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    handlePageChange: iqState.handlePageChange || (() => {}),
    handlePageSizeChange: iqState.handlePageSizeChange || (() => {}),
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