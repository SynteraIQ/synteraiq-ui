"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { componentRegistry, DynamicEnvironmentProvider, type DynamicFetchClient } from "@synteraiq/design-system";
import { fetchClient as appFetchClient } from "@/src/shared/utils/api-client";
import { useFetchComponentRegistry } from "@/src/features/shared/dynamic-dashboards/api/use-fetch-component-registry";

interface DynamicRegistryContextValue {
    isReady: boolean;
    isInitializing: boolean;
    error: Error | null;
    fetchClient: DynamicFetchClient;
}

const DynamicRegistryContext = createContext<DynamicRegistryContextValue | undefined>(undefined);

interface DynamicRegistryProviderProps {
    children: React.ReactNode;
}

export function DynamicRegistryProvider({ children }: DynamicRegistryProviderProps) {
    const { data, isLoading, isError, error } = useFetchComponentRegistry();
    const [isInitialized, setIsInitialized] = useState(false);
    const [initializationError, setInitializationError] = useState<Error | null>(null);
    const initializationPromise = useRef<Promise<void> | null>(null);

    useEffect(() => {
        componentRegistry.setComponentLoader(async (fileName: string) => {
            const componentModule = await import(`@/src/features/dynamic-components/${fileName}`);
            if (componentModule.default) {
                return componentModule.default as React.ComponentType<unknown>;
            }

            const namedExports = componentModule as Record<string, React.ComponentType<unknown>>;
            const component = namedExports[fileName];

            if (!component) {
                throw new Error(`Component "${fileName}" not found in dynamic components module.`);
            }

            return component;
        });
    }, []);

    useEffect(() => {
        if (!data || isInitialized || initializationPromise.current) {
            return;
        }

        initializationPromise.current = componentRegistry
            .initializeFromBackend(data.components)
            .then(() => {
                setIsInitialized(true);
                setInitializationError(null);
            })
            .catch((initializationError) => {
                console.error("Failed to initialize dynamic component registry:", initializationError);
                setInitializationError(initializationError instanceof Error ? initializationError : new Error("Failed to initialize dynamic component registry"));
            })
            .finally(() => {
                initializationPromise.current = null;
            });
    }, [data, isInitialized]);

    const registryFetchClient = useCallback<DynamicFetchClient>((endpoint, options) => {
        return appFetchClient(endpoint, options as Parameters<typeof appFetchClient>[1]);
    }, []);

    const value = useMemo<DynamicRegistryContextValue>(() => ({
        isReady: isInitialized,
        isInitializing: isLoading || (!isInitialized && !!data && !initializationError),
        error: (isError ? (error instanceof Error ? error : new Error("Failed to fetch component registry")) : null) ?? initializationError,
        fetchClient: registryFetchClient,
    }), [data, error, initializationError, isError, isInitialized, isLoading, registryFetchClient]);

    return (
        <DynamicEnvironmentProvider fetchClient={registryFetchClient}>
            <DynamicRegistryContext.Provider value={value}>
                {children}
            </DynamicRegistryContext.Provider>
        </DynamicEnvironmentProvider>
    );
}

export function useDynamicRegistry(): DynamicRegistryContextValue {
    const context = useContext(DynamicRegistryContext);

    if (!context) {
        throw new Error("useDynamicRegistry must be used within a DynamicRegistryProvider");
    }

    return context;
}


