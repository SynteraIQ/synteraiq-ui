import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { WorkflowStatusResponse } from '@/src/features/platform/workflow/api/useFetchWorkflowStatus';

export const useFetchProposalWorkflow = (workflowRunId: string | null | undefined, enabled?: boolean) => {
  return useQuery<WorkflowStatusResponse>({
    queryKey: ['workflow-status', workflowRunId],
    enabled: enabled && !!workflowRunId,
    queryFn: async () => {
      if (!workflowRunId) {
        throw new Error('No workflow run ID provided');
      }

      const response = await fetchClient(`/workflows/runs/${workflowRunId}/detail`, {
        timeout: 20000,
      });

      if (response.status === 404) {
        throw new Error('Workflow not found. The proposal may not have been submitted yet.');
      }
      
      if (response.status === 401 || response.status === 403) {
        throw new Error('You do not have permission to view this workflow.');
      }
      
      if (!response.ok) {
        throw new Error(`Unable to load workflow status. Please try again later.`);
      }

      const data = await response.json();

      if (data.success && data.data) {
        // New API structure: data contains workflow_run and steps separately
        const { workflow_run, steps = [], users_map = {}, workspace_info = {} } = data.data;

        return {
          ...workflow_run,
          workflow_run_id: workflow_run.id,
          status: workflow_run.status,
          current_step: workflow_run.current_step?.id || workflow_run.current_step || undefined,
          current_step_info: workflow_run.current_step,
          steps: steps.map((step: any) => ({
            id: step.id,
            step_id: step.step_id,
            step_name: step.step_name,
            step_type: step.step_type,
            status: step.status,
            status_label: step.status_label,
            status_semantic: step.status_semantic,
            assigned_to: step.assigned_to_name || step.assigned_to_id,
            assigned_to_name: step.assigned_to_name,
            started_at: step.started_at,
            completed_at: step.completed_at,
            completed_by_name: step.completed_by_name,
            days_pending: step.days_pending,
            sla_status: step.sla_status,
          })),
          users_map,
          workspace_info,
          created_at: workflow_run.started_at,
          updated_at: workflow_run.updated_at,
        };
      }

      return data;
    },
    refetchInterval: (query) => {
      if (query?.state?.error) {
        const errorMessage = (query.state.error as Error).message;
        if (errorMessage.includes('not found') || errorMessage.includes('Access denied')) {
          return false;
        }
        return Math.min(60000, (query.state.dataUpdateCount + 1) * 5000);
      }
      
      const data = query.state.data;
      if (data?.status === 'completed' || data?.status === 'failed' || data?.status === 'cancelled') {
        return false;
      }
      
      return 5000;
    },
    retry: (failureCount, error) => {
      const errorMessage = (error as Error).message;
      if (errorMessage.includes('not found') || errorMessage.includes('Access denied')) {
        return false;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};