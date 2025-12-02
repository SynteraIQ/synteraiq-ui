/**
 * usePlaybookFromRoute Hook
 *
 * Fetches playbook data by slug extracted from URL route parameters.
 *
 * This hook is part of the new path-based routing architecture where
 * playbook context comes from the URL path instead of query parameters.
 *
 * Usage:
 * ```tsx
 * const { playbook, isLoading, error } = usePlaybookFromRoute();
 * ```
 *
 * URL Structure:
 * - /{slug}/playbooks/{playbookSlug}/...
 * - Example: /beezops/playbooks/capex/proposals
 */

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export interface Playbook {
  id: string;
  account_id: string;
  workspace_id?: string | null;
  name: string;
  code: string;
  slug: string;
  version: string;
  domain: string | null;
  description?: string | null;
  is_custom: boolean;
  status: string;
  manifest: Record<string, any>;
  current_fiscal_year: number;  // Current fiscal year from backend (e.g., 2026)
  current_fiscal_year_display: string;  // Formatted fiscal year (e.g., "FY2026")
  fiscal_years: number[];  // List of fiscal years (e.g., [2024, 2025, 2026, 2027, 2028])
  created_at: string;
  updated_at: string;
}

interface UsePlaybookFromRouteOptions {
  enabled?: boolean;
}

interface UsePlaybookFromRouteResult {
  playbook: Playbook | null;
  playbookSlug: string | null;
  isLoading: boolean;
  error: Error | null;
  isError: boolean;
}

export const usePlaybookFromRoute = (
  options: UsePlaybookFromRouteOptions = {}
): UsePlaybookFromRouteResult => {
  const { enabled = true } = options;
  const params = useParams();
  const playbookSlug = params?.playbookSlug as string | undefined;

  const { data, isLoading, error, isError } = useQuery({
    queryKey: ['playbook-by-slug', playbookSlug],
    queryFn: async () => {
      if (!playbookSlug) {
        throw new Error('No playbook slug found in route');
      }

      console.log('[usePlaybookFromRoute] Fetching playbook:', playbookSlug);
      const response = await fetchClient(`/core/playbooks/by-slug/${playbookSlug}`);

      if (!response.ok) {
        console.error('[usePlaybookFromRoute] Failed to fetch:', response.status, response.statusText);
        throw new Error(`Failed to fetch playbook with slug: ${playbookSlug}`);
      }

      const result: { success: boolean; data: Playbook } = await response.json();
      console.log('[usePlaybookFromRoute] API Response:', result);

      if (!result.success || !result.data) {
        throw new Error(`Playbook not found: ${playbookSlug}`);
      }

      console.log('[usePlaybookFromRoute] Playbook loaded:', result.data.code, result.data.slug);
      return result.data;
    },
    enabled: enabled && !!playbookSlug,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    // Keep previous data during navigation to prevent flash of missing content
    placeholderData: (previousData) => previousData,
  });

  return {
    playbook: data || null,
    playbookSlug: playbookSlug || null,
    isLoading,
    error: error as Error | null,
    isError,
  };
};
