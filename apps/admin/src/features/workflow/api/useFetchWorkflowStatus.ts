import { WorkflowStep } from '@/src/features/workflow/model/types';
import { WorkflowRun, WorkflowRunResponse, WorkflowRunContext } from '@/src/features/proposals/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';

export interface WorkflowStatusResponse {
  workflow_run_id: string;
  status: string;
  current_step?: string;
  context?: WorkflowRunContext;
  steps: WorkflowStep[];
  created_at: string;
  updated_at: string;
}

// Helper function to convert new workflow format to old format
const convertWorkflowRun = (workflowRun: WorkflowRun): WorkflowStatusResponse => {
  return {
    workflow_run_id: workflowRun.id,
    status: workflowRun.status,
    current_step: workflowRun.current_step || undefined,
    context: workflowRun.context, // Include the workflow context
    steps: workflowRun.steps.map(step => ({
      id: step.id,
      step_id: step.step_id,
      step_name: step.step_name,
      step_type: step.step_type,
      status: step.status as any,
      assigned_to: step.assigned_to,
      started_at: step.started_at,
      completed_at: step.completed_at,
      due_date: step.context.due_date,
      sla_status: step.context.sla_status,
      metadata: {
        role: step.context.step_config.role,
        level: step.context.step_config.level,
        required: step.context.step_config.required,
        timeout_hours: step.context.step_config.timeout_hours,
        eligible_approvers: step.context.eligible_approvers,
        amount: step.context.amount,
      }
    })) as WorkflowStep[],
    created_at: workflowRun.started_at,
    updated_at: workflowRun.completed_at || workflowRun.started_at,
  };
};

export const useFetchWorkflowSteps = (workflowRunId: string | null | undefined) => {
  return useQuery<WorkflowStatusResponse>({
    queryKey: ['workflow-status', workflowRunId],
    queryFn: async () => {
      if (!workflowRunId) {
        throw new Error('No workflow run ID provided');
      }

      const response = await fetchClient(`/workflows/runs/${workflowRunId}?include_snapshot=false`, {
        timeout: 20000,
      });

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
      
      // Handle the new response format
      if (data.success && data.data) {
        const converted = convertWorkflowRun(data.data);
        return converted;
      }
      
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

