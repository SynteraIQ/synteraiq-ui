'use client';

import React, { createContext, useContext } from 'react';

/**
 * Registry status interface
 * Since the registry is now statically initialized, it's always ready
 */
export interface DynamicRegistryStatusValue {
  isReady: boolean;
  isInitializing: boolean;
  error: Error | null;
}

/**
 * Default status - registry is always ready with static imports
 */
const defaultStatus: DynamicRegistryStatusValue = {
  isReady: true,
  isInitializing: false,
  error: null,
};

const DynamicRegistryStatusContext = createContext<DynamicRegistryStatusValue>(defaultStatus);

interface DynamicRegistryStatusProviderProps {
  value?: DynamicRegistryStatusValue;
  children: React.ReactNode;
}

/**
 * Registry status provider
 * Note: With static imports, the registry is always ready
 * This provider is maintained for backward compatibility
 */
export const DynamicRegistryStatusProvider = ({ value = defaultStatus, children }: DynamicRegistryStatusProviderProps) => {
  return (
    <DynamicRegistryStatusContext.Provider value={value}>
      {children}
    </DynamicRegistryStatusContext.Provider>
  );
};

/**
 * Hook to access registry status
 * Always returns ready status since registry is statically initialized
 */
export const useDynamicRegistryStatus = (): DynamicRegistryStatusValue => {
  return useContext(DynamicRegistryStatusContext);
};


