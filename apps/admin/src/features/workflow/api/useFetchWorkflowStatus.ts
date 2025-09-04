import { WorkflowStep } from '@/src/features/workflow/model/types';
import { WorkflowRunContext } from '@/src/features/proposals/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';

export interface WorkflowStatusResponse {
  workflow_run_id: string;
  status: string;
  current_step?: string; // Legacy field for step ID
  context?: WorkflowRunContext;
  steps: WorkflowStep[];
  created_at: string;
  updated_at: string;
  // New fields from /detail endpoint
  submitter_name?: string;
  amount?: number;
  amount_display?: string;
  priority?: string;
  priority_display?: string;
  total_steps?: number;
  current_step_info?: { // Renamed to avoid conflict
    id: string;
    name: string;
    number: number;
    assignee_id?: string;
    assignee_name?: string;
  };
  department_name?: string;
  workspace_name?: string;
}

// No longer needed - the new /detail endpoint provides clean data!

export const useFetchWorkflowSteps = (workflowRunId: string | null | undefined) => {
  return useQuery<WorkflowStatusResponse>({
    queryKey: ['workflow-status', workflowRunId],
    queryFn: async () => {
      if (!workflowRunId) {
        throw new Error('No workflow run ID provided');
      }

      // Use the new detail endpoint
      const response = await fetchClient(`/workflows/runs/${workflowRunId}/detail`, {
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
      
      // The new /detail endpoint returns data in the correct format!
      // It has flattened structure, display names, semantic statuses, etc.
      
      // Handle the new clean response format
      if (data.success && data.data) {
        // The new endpoint returns data.data which has the clean structure
        const workflowDetail = data.data;
        
        // Return the workflow detail with all top-level fields preserved
        // Plus map the steps to the expected format for the vertical panel
        return {
          // Preserve all top-level fields from the API
          ...workflowDetail,
          // Map to expected field names for backward compatibility
          workflow_run_id: workflowDetail.id,
          status: workflowDetail.status,
          current_step: workflowDetail.current_step?.id || undefined,
          current_step_info: workflowDetail.current_step, // Keep the full object too
          steps: workflowDetail.steps.map((step: any) => ({
            id: step.id,
            step_id: step.step_id,
            step_name: step.step_name,
            step_type: step.step_type,
            status: step.status,
            assigned_to: step.assigned_to_name || step.assigned_to_id, // Use name for display
            assigned_on: step.assigned_on, // When the step was assigned
            started_at: step.started_at,
            completed_at: step.completed_at,
            due_date: step.due_date,
            sla_status: step.sla_status,
            metadata: {
              role: step.role,
              level: step.level,
              required: step.required,
              timeout_hours: step.timeout_hours,
              eligible_approvers: [], // Not provided in new format
              // Don't include amount in metadata since it's shown at workflow level
            }
          })),
          created_at: workflowDetail.started_at,
          updated_at: workflowDetail.updated_at,
        };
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

