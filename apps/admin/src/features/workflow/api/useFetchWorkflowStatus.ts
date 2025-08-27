import { WorkflowStep } from '@/src/features/workflow/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { mockWorkflowStatus } from '../model/mock';
import { env } from '@/config/env';



export interface WorkflowStatusResponse {
  workflow_run_id: string;
  status: string;
  current_step?: string;
  steps: WorkflowStep[];
  created_at: string;
  updated_at: string;
}

export const useFetchWorkflowSteps = (workflowRunId: string | null | undefined) => {
  return useQuery<WorkflowStatusResponse>({
    queryKey: ['workflow-status', workflowRunId],
    queryFn: async () => {
      if (!workflowRunId) {
        throw new Error('No workflow run ID provided');
      }

      if (env.MOCK_API_RESPONSE) {
        return mockWorkflowStatus;
      }

      const response = await fetchClient(`/workflows/runs/${workflowRunId}?include_snapshot=false`);

      // Handle different error cases
      if (response.status === 404) {
        // Workflow not found - stop retrying
        throw new Error('Workflow not found');
      }
      
      if (response.status === 401 || response.status === 403) {
        // Authentication/Authorization error - stop retrying
        throw new Error('Access denied');
      }
      
      if (!response.ok) {
        // Other errors - might be temporary
        throw new Error(`Failed to fetch workflow status: ${response.status}`);
      }

      const data = await response.json();
      
      // Transform backend response to match frontend expectations
      return data;
    },
    enabled: !!workflowRunId,
    refetchInterval: (query) => {
      // Stop polling if there's an error
      if (query?.state?.error) {
        const errorMessage = (query.state.error as Error).message;
        // Don't retry for permanent errors
        if (errorMessage.includes('not found') || errorMessage.includes('Access denied')) {
          return false; // Stop polling
        }
        // For other errors, use exponential backoff
        return Math.min(60000, (query.state.dataUpdateCount + 1) * 5000); // Max 1 minute
      }
      
      // If workflow is completed, stop polling
      const data = query.state.data;
      if (data?.status === 'completed' || data?.status === 'failed' || data?.status === 'cancelled') {
        return false;
      }
      
      // Otherwise, poll every 5 seconds
      return 5000;
    },
    retry: (failureCount, error) => {
      const errorMessage = (error as Error).message;
      // Don't retry for permanent errors
      if (errorMessage.includes('not found') || errorMessage.includes('Access denied')) {
        return false;
      }
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  });
};