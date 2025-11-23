import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useQuery } from '@tanstack/react-query';

/**
 * Workflow run item returned from the list API
 */
export interface WorkflowRunItem {
  id: string;
  entity_id: string;
  entity_type: string;
  workflow_definition_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' | 'suspended';
  current_step: number;
  current_step_name: string | null;
  started_at: string | null;
  completed_at: string | null;
  error_message: string | null;
  context: Record<string, any>;
  output_data: Record<string, any> | null;
}

/**
 * Response from the workflow runs list API
 */
export interface WorkflowRunsListResponse {
  success: boolean;
  message?: string | null;
  runs: WorkflowRunItem[];
  total: number;
  page: number;
  page_size: number;
  timestamp?: string;
  request_id?: string | null;
  trace_id?: string | null;
}

/**
 * Filters for workflow runs query
 */
export interface WorkflowRunsFilters {
  /** Filter by status */
  status?: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' | 'suspended' | null;
  /** Filter by entity type */
  target_entity_type?: string | null;
  /** Filter by entity ID */
  target_entity_id?: string | null;
  /** Filter by workflow definition ID */
  definition_id?: string | null;
  /** Page number (1-indexed) */
  page?: number;
  /** Page size */
  page_size?: number;
}

/**
 * Hook to fetch list of workflow runs with optional filtering and pagination
 *
 * @param filters - Optional filters for workflow runs
 * @returns Query result with workflow runs list
 *
 * @example
 * ```tsx
 * const { data, isLoading, error, refetch } = useFetchWorkflowRuns({
 *   status: 'running',
 *   page: 1,
 *   page_size: 20
 * });
 *
 * if (isLoading) return <Spinner />;
 * if (error) return <Error message={error.message} />;
 *
 * return (
 *   <div>
 *     <p>Total: {data.total}</p>
 *     {data.runs.map(run => (
 *       <RunCard key={run.id} run={run} />
 *     ))}
 *   </div>
 * );
 * ```
 */
export const useFetchWorkflowRuns = (filters: WorkflowRunsFilters = {}) => {
  const {
    status,
    target_entity_type,
    target_entity_id,
    definition_id,
    page = 1,
    page_size = 20,
  } = filters;

  return useQuery<WorkflowRunsListResponse>({
    queryKey: ['workflow-runs', { status, target_entity_type, target_entity_id, definition_id, page, page_size }],
    queryFn: async () => {
      // Build query parameters
      const params = new URLSearchParams();

      if (status) params.append('status', status);
      if (target_entity_type) params.append('target_entity_type', target_entity_type);
      if (target_entity_id) params.append('target_entity_id', target_entity_id);
      if (definition_id) params.append('definition_id', definition_id);
      params.append('page', page.toString());
      params.append('page_size', page_size.toString());

      const queryString = params.toString();
      const url = `/workflows/runs/search${queryString ? `?${queryString}` : ''}`;

      const response = await fetchClient(url, {
        timeout: 20000,
      });

      // Handle error responses
      if (response.status === 401 || response.status === 403) {
        throw new Error('Access denied');
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch workflow runs: ${response.status}`);
      }

      const data = await response.json();

      // API returns data wrapped in success/message structure
      if (data.success) {
        return {
          success: data.success,
          message: data.message,
          runs: data.runs || [],
          total: data.total || 0,
          page: data.page || page,
          page_size: data.page_size || page_size,
          timestamp: data.timestamp,
          request_id: data.request_id,
          trace_id: data.trace_id,
        };
      }

      // Fallback if success field is missing
      return data;
    },
    // Refetch every 10 seconds if there are running workflows
    refetchInterval: (query) => {
      const data = query.state.data;
      const hasRunningWorkflows = data?.runs?.some(
        run => run.status === 'running' || run.status === 'pending'
      );

      // Poll every 10 seconds if there are active workflows
      return hasRunningWorkflows ? 10000 : false;
    },
    // Keep previous data while fetching new page
    placeholderData: (previousData) => previousData,
    // Retry on network errors but not auth errors
    retry: (failureCount, error) => {
      const errorMessage = (error as Error).message;
      if (errorMessage.includes('Access denied')) {
        return false;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
