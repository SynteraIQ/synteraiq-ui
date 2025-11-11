"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { componentRegistry, dynamicComponentRegistry, DynamicEnvironmentProvider, type DynamicFetchClient } from "@/src/features/dynamic-components";
import { fetchClient as appFetchClient } from "@/src/shared/utils/api-client";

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
    const [isInitialized, setIsInitialized] = useState(false);
    const [isInitializing, setIsInitializing] = useState(false);
    const [initializationError, setInitializationError] = useState<Error | null>(null);

    useEffect(() => {
        componentRegistry.setComponentLoader(async (fileName: string) => {
            const candidateImports = [
                () => import(`@/src/features/dynamic-components/components/${fileName}`),
                () => import(`@/src/features/dynamic-components/components/${fileName}/${fileName}`),
            ];

            for (const importCandidate of candidateImports) {
                try {
                    const componentModule = await importCandidate();
                    if (componentModule.default) {
                        return componentModule.default as React.ComponentType<unknown>;
                    }

                    const namedExports = componentModule as Record<string, React.ComponentType<unknown>>;
                    const component = namedExports[fileName];

                    if (component) {
                        return component;
                    }
                } catch (error) {
                    // Try next candidate
                    continue;
                }
            }

            throw new Error(`Component "${fileName}" not found in dynamic components module.`);
        });
    }, []);

    useEffect(() => {
        let isMounted = true;

        const initializeRegistry = async () => {
            try {
                setIsInitializing(true);
                await componentRegistry.initializeFromBackend(dynamicComponentRegistry);
                if (!isMounted) {
                    return;
                }
                setIsInitialized(true);
                setInitializationError(null);
            } catch (initializationError) {
                if (!isMounted) {
                    return;
                }
                console.error("Failed to initialize dynamic component registry:", initializationError);
                setInitializationError(initializationError instanceof Error ? initializationError : new Error("Failed to initialize dynamic component registry"));
            } finally {
                if (isMounted) {
                    setIsInitializing(false);
                }
            }
        };

        initializeRegistry();

        return () => {
            isMounted = false;
        };
    }, []);

    const registryFetchClient = useCallback<DynamicFetchClient>((endpoint, options) => {
        return appFetchClient(endpoint, options as Parameters<typeof appFetchClient>[1]);
    }, []);

    const value = useMemo<DynamicRegistryContextValue>(() => ({
        isReady: isInitialized,
        isInitializing,
        error: initializationError,
        fetchClient: registryFetchClient,
    }), [initializationError, isInitialized, isInitializing, registryFetchClient]);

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


