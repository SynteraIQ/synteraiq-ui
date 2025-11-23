import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

// ============================================================================
// TYPES
// ============================================================================

export interface WorkflowStep {
  step_number: number;
  step_type: string;
  step_name: string;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  business_role_code?: string;
  approver_name?: string;
  approver_email?: string;
  completed_at?: string;
  completed_by?: string;
  description?: string;
  note?: string;
  sla_hours?: number;
  substeps?: WorkflowSubstep[];
  progress?: string;
  parallel_execution?: boolean;
  will_activate_after?: string;
  skip_reason?: string;
  conditional?: boolean;
  condition?: string;
  shortfall_to_cover?: string;
  total_allocated?: string;
}

export interface WorkflowSubstep {
  step_id?: string;
  substep_name?: string;
  approver_name?: string;
  approver_email?: string;
  approver_role?: string;
  amount?: number | string;
  status?: string;
  projects?: string[];
  department_id?: string;
  parallel_group?: string;
  sla_hours?: number;
  description?: string;
  source?: string;
}

export interface WorkflowPreview {
  total_estimated_steps?: number;
  total_steps?: number;
  current_step?: number;
  estimated_duration?: string;
  steps: WorkflowStep[];
  important_notes?: string[];
  completed_at?: string;
}

export interface WorkflowPreviewResponse {
  request_id: string;
  status: string;
  proposal_amount?: string;
  current_step?: number;
  workflow_preview: WorkflowPreview;
}

// ============================================================================
// QUERY HOOK
// ============================================================================

/**
 * Fetches workflow preview for a cross-utilization request
 */
export const useFetchWorkflowPreview = (params: {
  playbookSlug: string;
  requestId?: string;
  enabled?: boolean;
  refetchInterval?: number;
}) => {
  const { playbookSlug, requestId, enabled = true, refetchInterval } = params;

  return useQuery<WorkflowPreviewResponse>({
    queryKey: ['cross-util-workflow-preview', playbookSlug, requestId],
    enabled: enabled && !!requestId && !!playbookSlug,
    refetchInterval,
    queryFn: async (): Promise<WorkflowPreviewResponse> => {
      if (!requestId || !playbookSlug) {
        throw new Error('Request ID and playbook slug are required');
      }

      try {
        const response = await fetchClient(
          `/playbooks/${playbookSlug}/cross-utilization/${requestId}/workflow-preview`,
          {
            timeout: 15000,
          }
        );

        if (response.status === 404) {
          throw new Error('Cross-utilization request not found');
        }

        if (response.status === 401 || response.status === 403) {
          throw new Error('You do not have permission to view this workflow preview');
        }

        if (!response.ok) {
          throw new Error('Unable to load workflow preview. Please try again later.');
        }

        const data = await response.json();

        // Handle wrapped response: { success: true, data: { ... } }
        if (data.success && data.data) {
          return data.data;
        }

        // Handle direct response
        return data;
      } catch (error) {
        const errorMessage = (error as Error).message;

        // Re-throw with context
        throw new Error(`Failed to fetch workflow preview: ${errorMessage}`);
      }
    },
  });
};
