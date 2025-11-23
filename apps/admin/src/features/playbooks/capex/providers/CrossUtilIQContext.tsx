'use client';

import React, { createContext, useContext, useState } from 'react';
import type { CrossUtilizationRequest } from '@/src/features/playbooks/capex/cross-utilization/model/types';

interface CrossUtilIQContextType {
  selectedRequest: CrossUtilizationRequest | null;
  setSelectedRequest: (request: CrossUtilizationRequest | null) => void;
}

const CrossUtilIQContext = createContext<CrossUtilIQContextType | undefined>(undefined);

export function CrossUtilIQProvider({ children }: { children: React.ReactNode }) {
  const [selectedRequest, setSelectedRequest] = useState<CrossUtilizationRequest | null>(null);

  return (
    <CrossUtilIQContext.Provider value={{ selectedRequest, setSelectedRequest }}>
      {children}
    </CrossUtilIQContext.Provider>
  );
}

export function useCrossUtilIQ() {
  const context = useContext(CrossUtilIQContext);
  if (!context) {
    throw new Error('useCrossUtilIQ must be used within CrossUtilIQProvider');
  }
  return context;
}

