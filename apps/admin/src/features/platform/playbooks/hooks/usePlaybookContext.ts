/**
 * usePlaybookContext Hook
 * 
 * Manages playbook context for playbook pages
 * Ensures all entities created include the correct playbook_id
 */

'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

interface PlaybookContext {
  playbookId: string | null;
  playbookVersion: string | null;
  
  /**
   * Helper to include playbook context in API payloads
   * Usage: const payload = withPlaybook({ title: "...", amount: 100 });
   * Result: { title: "...", amount: 100, playbook_id: "uuid", playbook_version: "2.0.0" }
   */
  withPlaybook: <T extends object>(data: T) => T & { playbook_id: string; playbook_version?: string };
  
  /**
   * Check if playbook context is available
   */
  hasPlaybook: boolean;
}

/**
 * Hook to get and use playbook context from URL parameters
 * 
 * @example
 * ```tsx
 * const { playbookId, withPlaybook } = usePlaybookContext();
 * 
 * const handleSubmit = async (formData) => {
 *   const payload = withPlaybook(formData);  // Auto-adds playbook_id
 *   await createProposal(payload);
 * };
 * ```
 */
export const usePlaybookContext = (): PlaybookContext => {
  const searchParams = useSearchParams();
  
  const playbookId = searchParams?.get('playbook_id') || null;
  const playbookVersion = searchParams?.get('playbook_version') || null;

  const hasPlaybook = useMemo(() => !!playbookId, [playbookId]);

  const withPlaybook = useMemo(
    () =>
      <T extends object>(data: T): T & { playbook_id: string; playbook_version?: string } => {
        if (!playbookId) {
          console.warn('[usePlaybookContext] No playbook_id in context - entity may fail validation');
          return data as T & { playbook_id: string; playbook_version?: string };
        }

        return {
          ...data,
          playbook_id: playbookId,
          ...(playbookVersion && { playbook_version: playbookVersion }),
        };
      },
    [playbookId, playbookVersion]
  );

  return {
    playbookId,
    playbookVersion,
    withPlaybook,
    hasPlaybook,
  };
};

/**
 * Hook for components that REQUIRE playbook context
 * Throws error if playbook_id is not in URL
 */
export const useRequiredPlaybookContext = (): Required<Omit<PlaybookContext, 'hasPlaybook'>> & { hasPlaybook: true } => {
  const context = usePlaybookContext();
  
  if (!context.playbookId) {
    throw new Error(
      'useRequiredPlaybookContext: playbook_id is required but not found in URL. ' +
      'Ensure the URL includes ?playbook_id=... parameter.'
    );
  }

  return {
    ...context,
    playbookId: context.playbookId,
    playbookVersion: context.playbookVersion,
    hasPlaybook: true as const,
  };
};

