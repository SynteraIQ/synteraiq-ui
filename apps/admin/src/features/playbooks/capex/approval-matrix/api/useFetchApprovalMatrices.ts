/**
 * useFetchApprovalMatrices Hook
 *
 * React Query hook to fetch approval matrices with filters
 * Uses slug-based routing
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseListResponse, PaginatedListResponse } from '@/src/features/platform/common/utils/api-response-parser';
import type { ApprovalMatrix } from '../model/types';

interface FetchMatricesParams {
  playbookSlug: string;  // Required for path-based routing
  workspaceSlug?: string | null;  // Optional workspace scoping
  is_active?: boolean | null;
  search?: string;  // Search by name
  page?: number;
  page_size?: number;
}

export const useFetchApprovalMatrices = (params: FetchMatricesParams) => {
  const { playbookSlug, workspaceSlug, is_active, search, page = 1, page_size = 15 } = params;

  return useQuery<PaginatedListResponse<ApprovalMatrix>>({
    queryKey: ['approval-matrices', playbookSlug, workspaceSlug, is_active, search, page, page_size],
    queryFn: async () => {
      const searchParams = new URLSearchParams();

      // Add workspace_slug as query parameter if provided
      if (workspaceSlug) {
        searchParams.append('workspace_slug', workspaceSlug);
      }

      if (is_active !== undefined && is_active !== null) {
        searchParams.append('is_active', is_active.toString());
      }
      if (search) {
        searchParams.append('search', search);
      }
      searchParams.append('page', page.toString());
      searchParams.append('page_size', page_size.toString());

      // Build path-based URL: /playbooks/{playbook_slug}/approval-matrices
      const url = `/playbooks/${playbookSlug}/approval-matrices?${searchParams.toString()}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch approval matrices');
      }

      const result = await response.json();

      // Use standardized parser
      return parseListResponse<ApprovalMatrix>(result, page, page_size);
    },
  });
};

