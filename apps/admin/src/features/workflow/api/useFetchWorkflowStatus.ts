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

      const response = await fetchClient(`/workflow/workflows/${workflowRunId}/status`);

      if (!response.ok) {
        throw new Error('Failed to fetch workflow status');
      }

      const data = await response.json();
      return data;
    },
    enabled: !!workflowRunId,
    refetchInterval: 5000, // Refresh every 5 seconds to get updates
  });
};