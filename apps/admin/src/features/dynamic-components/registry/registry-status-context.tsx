'use client';

import React, { createContext, useContext, useMemo } from 'react';

export interface DynamicRegistryStatusValue {
  isReady: boolean;
  isInitializing: boolean;
  error: Error | null;
}

const defaultStatus: DynamicRegistryStatusValue = {
  isReady: true,
  isInitializing: false,
  error: null,
};

const DynamicRegistryStatusContext = createContext<DynamicRegistryStatusValue>(defaultStatus);

interface DynamicRegistryStatusProviderProps {
  value: DynamicRegistryStatusValue;
  children: React.ReactNode;
}

export const DynamicRegistryStatusProvider = ({ value, children }: DynamicRegistryStatusProviderProps) => {
  const memoizedValue = useMemo(() => ({ ...value }), [value.isReady, value.isInitializing, value.error]);

  return (
    <DynamicRegistryStatusContext.Provider value={memoizedValue}>
      {children}
    </DynamicRegistryStatusContext.Provider>
  );
};

export const useDynamicRegistryStatus = (): DynamicRegistryStatusValue => {
  return useContext(DynamicRegistryStatusContext);
};


