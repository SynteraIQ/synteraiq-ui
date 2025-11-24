import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { Proposal } from '@/src/features/playbooks/capex/proposals/model/types';
import { parseListResponse, PaginatedListResponse } from '@/src/features/platform/common/utils/api-response-parser';
import { buildQueryParams } from '@/src/features/platform/common/utils/pagination-utils';
import { buildProposalEndpoint } from '@/src/features/platform/common/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

export interface FetchCapexProposalsParams {
  id?: string;
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
  search_term?: string; // Backend API uses search_term
  department?: string;
  department_id?: string; // Backend API uses department_id
  priority?: string;
  category?: string;
  cross_util_type?: string;
  type?: string;
  aop_project_id?: string; // Filter by linked AOP project
  playbookSlug?: string; // Optional override for playbook slug
  workspaceSlug?: string; // Optional workspace slug for filtering
  pauseRefresh?: boolean;
}

// Use standardized response type
export type FetchCapexProposalsResponse = PaginatedListResponse<Proposal>;



export const useFetchCapexProposals = (params: FetchCapexProposalsParams = {}) => {
  const {
    page = 1,
    page_size = 5,
    status,
    search,
    search_term,
    department,
    department_id,
    priority,
    category,
    cross_util_type,
    type,
    aop_project_id,
    playbookSlug: overridePlaybookSlug,
    workspaceSlug,
    pauseRefresh = false,
  } = params;

  // Get playbook context from route
  const { playbookSlug: contextPlaybookSlug } = usePlaybookRoute();

  // Use override if provided, otherwise use context
  const playbookSlug = overridePlaybookSlug || contextPlaybookSlug;

  return useQuery<FetchCapexProposalsResponse>({
    queryKey: ['capex-proposals', playbookSlug, workspaceSlug, page, page_size, status, search, search_term, department, department_id, priority, category, cross_util_type, type, aop_project_id],
    enabled: !!playbookSlug, // Only run query if we have a playbook slug
    queryFn: async () => {
      // Build slug-based endpoint
      const endpoint = buildProposalEndpoint(playbookSlug, 'search', workspaceSlug);

      // Use common utility to build query params
      const queryParams = buildQueryParams({
        page,
        page_size,
        status,
        search: search_term || search, // Prefer search_term for backend API
        department_id: department_id || department, // Prefer department_id for backend API
        priority,
        category,
        cross_util_type,
        type,
        aop_project_id,
        sort_by: 'created_at',
        sort_order: 'desc'
      });

      // Always use search endpoint for consistency
      const response = await fetchClient(`${endpoint}?${queryParams}`);

      if (!response.ok) {
        throw new Error('Failed to fetch CAPEX proposals');
      }

      const result = await response.json();

      // Use standardized parser
      return parseListResponse<Proposal>(result, page, page_size);
    },

    // Smart polling for active proposals
    refetchInterval: (query) => {
      if (pauseRefresh) {
        return false;
      }

      const data = query.state.data;

      // Check if any proposals are in active states
      const hasActiveProposals = data?.items?.some(proposal => {
        const status = proposal.status;
        return status === 'submitted' ||
               status === 'pending_approval' ||
               status === 'in_review' ||
               status === 'in_progress' ||
               status === 'on_hold';
      });

      // Poll every 15 seconds if active, otherwise stop
      return hasActiveProposals ? 15000 : false;
    },

    // Keep previous data while fetching to prevent flickering
    placeholderData: (previousData) => previousData,
  });
};