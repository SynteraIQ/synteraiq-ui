'use client';

import React, { createContext, useContext, useState } from 'react';
import { useFetchAOPUploadHistory } from '@/src/features/aop/api/useFetchAOPUploadHistory';
import { useIqPanel } from '@synteraiq/design-system';
import { AopUploadHistory } from '@/src/features/aop/model/types';

interface AopIQContextType {
  uploadHistory: AopUploadHistory[];
  selectedUpload: AopUploadHistory | null;
  isUploading: boolean;
  uploadProgress: number;
  handleUploadClick: (upload: AopUploadHistory) => void;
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
  const { data: historyData, refetch } = useFetchAOPUploadHistory();
  const [selectedUpload, setSelectedUpload] = useState<AopUploadHistory | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadHistory = historyData || [];

  const handleUploadClick = (upload: AopUploadHistory) => {
    setSelectedUpload(upload);
    setIsSidebarOpen(true);
    setActiveSidebarTabById("details");
  };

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

  const value: AopIQContextType = {
    uploadHistory,
    selectedUpload,
    isUploading,
    uploadProgress,
    handleUploadClick,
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