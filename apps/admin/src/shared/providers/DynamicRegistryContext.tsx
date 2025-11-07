'use client';

import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { useDynamicRegistry } from '@/src/features/shared/dynamic-dashboards/providers/DynamicRegistryProvider';
import { DynamicRegistryStatusProvider as DesignSystemRegistryStatusProvider } from '@synteraiq/design-system';
import type { DynamicFetchClient } from '@synteraiq/design-system';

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
        <DesignSystemRegistryStatusProvider value={{ isReady, isInitializing, error }}>
            <DynamicRegistryStatusContext.Provider value={value}>
                {children}
            </DynamicRegistryStatusContext.Provider>
        </DesignSystemRegistryStatusProvider>
    );
};

export const useDynamicRegistryStatus = (): DynamicRegistryStatusContextValue => {
    const context = useContext(DynamicRegistryStatusContext);

    if (!context) {
        throw new Error('useDynamicRegistryStatus must be used within a DynamicRegistryStatusProvider');
    }

    return context;
};


