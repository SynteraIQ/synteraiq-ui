'use client';

import React, { createContext, useContext, useMemo } from 'react';

export type DynamicFetchClient = (endpoint: string, options?: unknown) => Promise<Response>;

export interface DynamicEnvironmentContextValue {
  fetchClient?: DynamicFetchClient;
}

const DynamicEnvironmentContext = createContext<DynamicEnvironmentContextValue>({});

interface DynamicEnvironmentProviderProps {
  children: React.ReactNode;
  fetchClient?: DynamicFetchClient;
}

export function DynamicEnvironmentProvider({ children, fetchClient }: DynamicEnvironmentProviderProps) {
  const value = useMemo<DynamicEnvironmentContextValue>(() => ({ fetchClient }), [fetchClient]);

  return (
    <DynamicEnvironmentContext.Provider value={value}>
      {children}
    </DynamicEnvironmentContext.Provider>
  );
}

export function useDynamicEnvironment(): DynamicEnvironmentContextValue {
  return useContext(DynamicEnvironmentContext);
}



