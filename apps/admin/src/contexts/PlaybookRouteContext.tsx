/**
 * PlaybookRouteContext
 *
 * Provides playbook context from path-based routing to child components.
 *
 * This replaces the old query parameter-based approach with a cleaner
 * context API that gets playbook data from the URL path.
 *
 * Usage:
 * ```tsx
 * const { playbook, isLoading } = usePlaybookRoute();
 * ```
 */

'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { usePlaybookFromRoute, Playbook } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';

interface PlaybookRouteContextValue {
  playbook: Playbook | null;
  playbookSlug: string | null;
  isLoading: boolean;
  error: Error | null;
  isError: boolean;
}

const PlaybookRouteContext = createContext<PlaybookRouteContextValue | undefined>(undefined);

interface PlaybookRouteProviderProps {
  children: ReactNode;
}

/**
 * Provider component that wraps pages using playbook routing
 *
 * This is optional - pages can use usePlaybookFromRoute directly
 * or use this provider if they want to share the same query result
 */
export function PlaybookRouteProvider({ children }: PlaybookRouteProviderProps) {
  const playbookData = usePlaybookFromRoute();

  return (
    <PlaybookRouteContext.Provider value={playbookData}>
      {children}
    </PlaybookRouteContext.Provider>
  );
}

/**
 * Hook to access playbook context from path-based routing
 *
 * Must be used within a PlaybookRouteProvider or in a page under
 * /playbooks/[playbookSlug]/ route
 */
export function usePlaybookRoute(): PlaybookRouteContextValue {
  const context = useContext(PlaybookRouteContext);

  // If no provider, fall back to direct hook usage
  if (context === undefined) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return usePlaybookFromRoute();
  }

  return context;
}
