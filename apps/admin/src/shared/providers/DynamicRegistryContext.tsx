'use client';

import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { useDynamicRegistry } from '@/src/features/shared/dynamic-dashboards/providers/DynamicRegistryProvider';
import { DynamicRegistryStatusProvider as FeatureRegistryStatusProvider, type DynamicFetchClient } from '@/src/features/dynamic-components';

interface DynamicRegistryStatusContextValue {
    isReady: boolean;
    isInitializing: boolean;
    error: Error | null;
    fetchClient: DynamicFetchClient;
}

const DynamicRegistryStatusContext = createContext<DynamicRegistryStatusContextValue | undefined>(undefined);

interface DynamicRegistryStatusProviderProps {
    children: React.ReactNode;
}

export const DynamicRegistryStatusProvider = ({ children }: DynamicRegistryStatusProviderProps) => {
    const { isReady, isInitializing, error, fetchClient } = useDynamicRegistry();

    useEffect(() => {
        if (error) {
            console.error('Dynamic component registry failed to initialize:', error);
        }
    }, [error]);

    const value = useMemo<DynamicRegistryStatusContextValue>(
        () => ({
            isReady,
            isInitializing,
            error,
            fetchClient,
        }),
        [isReady, isInitializing, error, fetchClient]
    );

    return (
        <FeatureRegistryStatusProvider value={{ isReady, isInitializing, error }}>
            <DynamicRegistryStatusContext.Provider value={value}>
                {children}
            </DynamicRegistryStatusContext.Provider>
        </FeatureRegistryStatusProvider>
    );
};

export const useDynamicRegistryStatus = (): DynamicRegistryStatusContextValue => {
    const context = useContext(DynamicRegistryStatusContext);

    if (!context) {
        throw new Error('useDynamicRegistryStatus must be used within a DynamicRegistryStatusProvider');
    }

    return context;
};


