/**
 * usePlaybookMigrationRedirect Hook
 *
 * Handles backward compatibility for old query-param based playbook URLs.
 * Detects ?playbook_id=<uuid> and redirects to new path-based routing.
 *
 * Migration Path:
 * OLD: /{slug}/finance/capex/proposals?playbook_id=<uuid>
 * NEW: /{slug}/playbooks/{playbookSlug}/proposals
 *
 * This hook provides a graceful transition period where both URL patterns work.
 */

import { useEffect } from 'react';
import { useRouter, useSearchParams, useParams, usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type { Playbook } from './usePlaybookFromRoute';

interface UsePlaybookMigrationRedirectResult {
  isRedirecting: boolean;
  redirectError: Error | null;
}

/**
 * Check if we need to redirect from old query-param URL to new path-based URL
 */
export const usePlaybookMigrationRedirect = (): UsePlaybookMigrationRedirectResult => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const pathname = usePathname();

  const playbookIdFromQuery = searchParams?.get('playbook_id');
  const playbookSlugFromPath = params?.playbookSlug as string | undefined;
  const slug = params?.slug as string;

  // Only attempt redirect if:
  // 1. We have playbook_id in query params
  // 2. We DON'T have playbookSlug in path (not already on new route)
  const shouldRedirect = !!playbookIdFromQuery && !playbookSlugFromPath;

  // Fetch playbook by ID to get its slug
  const { data: playbook, isLoading, error } = useQuery({
    queryKey: ['playbook-for-redirect', playbookIdFromQuery],
    queryFn: async () => {
      if (!playbookIdFromQuery) return null;

      console.log('[Migration] Fetching playbook by ID for redirect:', playbookIdFromQuery);

      const response = await fetchClient(`/core/playbooks/${playbookIdFromQuery}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error('[Migration] Failed to fetch playbook:', response.status);
        throw new Error(`Failed to fetch playbook with ID: ${playbookIdFromQuery}`);
      }

      const result: { success: boolean; data: Playbook } = await response.json();

      if (!result.success || !result.data) {
        throw new Error(`Playbook not found: ${playbookIdFromQuery}`);
      }

      console.log('[Migration] Playbook found:', result.data.slug);
      return result.data;
    },
    enabled: shouldRedirect,
    staleTime: Infinity, // Cache indefinitely for redirects
    retry: 1, // Only retry once for redirects
  });

  // Perform redirect when playbook data is available
  useEffect(() => {
    if (!shouldRedirect || !playbook || isLoading) return;

    // Extract the page/section from current pathname
    // e.g., /beezops/finance/capex/proposals -> /proposals
    const pathParts = pathname.split('/');
    const pageSection = pathParts[pathParts.length - 1] || '';

    // Build new path-based URL
    const newPath = `/${slug}/playbooks/${playbook.slug}${pageSection ? `/${pageSection}` : ''}`;

    console.log('[Migration] Redirecting from query-param URL to path-based URL:');
    console.log('[Migration] Old:', pathname + '?playbook_id=' + playbookIdFromQuery);
    console.log('[Migration] New:', newPath);

    // Perform redirect
    router.replace(newPath);
  }, [shouldRedirect, playbook, isLoading, pathname, slug, playbookIdFromQuery, router]);

  return {
    isRedirecting: shouldRedirect && isLoading,
    redirectError: error as Error | null,
  };
};
