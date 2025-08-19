import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';

export interface WorkflowStep {
  step_id: string;
  step_name: string;
  status: 'pending' | 'completed' | 'failed' | 'skipped';
  assigned_to?: string;
  assigned_to_name?: string;
  completed_by?: string;
  completed_by_name?: string;
  completed_at?: string;
  comments?: string;
  decision?: string;
}

export interface WorkflowStatusResponse {
  workflow_run_id: string;
  status: string;
  current_step?: string;
  steps: WorkflowStep[];
  created_at: string;
  updated_at: string;
}

export const useFetchWorkflowStatus = (workflowRunId: string | null | undefined) => {
  return useQuery<WorkflowStatusResponse>({
    queryKey: ['workflow-status', workflowRunId],
    queryFn: async () => {
      if (!workflowRunId) {
        throw new Error('No workflow run ID provided');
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