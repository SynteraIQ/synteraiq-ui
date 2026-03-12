import { WorkflowStep } from '@/src/features/platform/workflow/model/types';
import { WorkflowRunContext } from '@/src/features/playbooks/capex/proposals/model/types';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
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
  id?: string;
  run_number?: string;
  workflow_definition_id?: string;
  workflow_definition_name?: string;
  status_semantic?: string;
  status_label?: string;
  entity_type?: string;
  entity_id?: string;
  entity_no?: string;
  entity_name?: string;
  category?: string;
  priority?: string;
  priority_display?: string;
  started_by_id?: string;
  started_by_name?: string;
  started_by_email?: string;
  submitter_id?: string;
  submitter_name?: string;
  workspace_id?: string;
  workspace_name?: string;
  department_ids?: string[];
  department_names?: string[];
  account_id?: string;
  current_step_info?: {
    id: string;
    name: string;
    number: number;
    assignee_id?: string;
    assignee_name?: string;
  };
  total_steps?: number;
  completed_steps?: number;
  progress_percentage?: number;
  started_at?: string;
  completed_at?: string;
  started_at_display?: string;
  started_at_relative?: string;
  completed_at_display?: string;
  completed_at_relative?: string;
  updated_at_display?: string;
  updated_at_relative?: string;
  progress_display?: string;
  amount?: number;
  amount_display?: string;
  users_map?: Record<string, { id: string; name: string; email: string }>;
  current_user_id?: string;
}

// No longer needed - the new /detail endpoint provides clean data!

/**
 * Generate mock workflow data for demo examples
 * Used for demo/workflow page to showcase different execution states
 */
function getMockWorkflowData(workflowRunId: string): WorkflowStatusResponse {
  const baseWorkflow = {
    workflow_run_id: workflowRunId,
    id: workflowRunId,
    workflow_definition_id: 'capex-approval-workflow',
    workflow_definition_name: 'CapEx Approval Workflow',
    entity_type: 'proposal',
    entity_name: 'Data Center Expansion - Phase 2',
    created_at: '2025-01-15T10:30:00Z',
    updated_at: new Date().toISOString(),
  };

  switch (workflowRunId) {
    case 'demo-all-approved':
      return {
        ...baseWorkflow,
        status: 'completed',
        steps: [
          {
            id: 'exec-trigger-1',
            step_id: 'eventsTrigger-1762194779707-k6l2u',
            step_name: 'Events Trigger',
            step_type: 'trigger',
            status: 'completed',
            status_label: 'Completed',
            completed_at: '2025-01-15T10:30:00Z',
            completed_at_display: '15 Jan 2025, 10:30 AM',
          },
          {
            id: 'exec-approval-1',
            step_id: 'approval-1762194795700-vnxpc',
            step_name: 'Department Head Approval',
            step_type: 'approval',
            status: 'completed',
            status_label: 'Approved',
            assigned_to_name: 'John Doe',
            completed_by_name: 'John Doe',
            completed_at: '2025-01-16T09:15:00Z',
            completed_at_display: '16 Jan 2025, 09:15 AM',
          },
          {
            id: 'exec-approval-2',
            step_id: 'approval-1762194798163-l298t',
            step_name: 'Finance Manager Approval',
            step_type: 'approval',
            status: 'completed',
            status_label: 'Approved',
            assigned_to_name: 'Jane Smith',
            completed_by_name: 'Jane Smith',
            completed_at: '2025-01-16T11:30:00Z',
            completed_at_display: '16 Jan 2025, 11:30 AM',
          },
          {
            id: 'exec-approval-3',
            step_id: 'approval-1762194802091-ivqxz',
            step_name: 'CFO Approval',
            step_type: 'approval',
            status: 'completed',
            status_label: 'Approved',
            assigned_to_name: 'Bob Johnson',
            completed_by_name: 'Bob Johnson',
            completed_at: '2025-01-16T14:20:00Z',
            completed_at_display: '16 Jan 2025, 02:20 PM',
          },
          {
            id: 'exec-email-1',
            step_id: 'emailNotification-1762194813004-f67qo',
            step_name: 'Approval Confirmation Email',
            step_type: 'notification',
            status: 'completed',
            status_label: 'Sent',
            completed_at: '2025-01-16T14:25:00Z',
            completed_at_display: '16 Jan 2025, 02:25 PM',
          },
        ],
      };

    case 'demo-partial':
      return {
        ...baseWorkflow,
        status: 'running',
        steps: [
          {
            id: 'exec-trigger-1',
            step_id: 'eventsTrigger-1762194779707-k6l2u',
            step_name: 'Events Trigger',
            step_type: 'trigger',
            status: 'completed',
            status_label: 'Completed',
            completed_at: '2025-01-15T10:30:00Z',
            completed_at_display: '15 Jan 2025, 10:30 AM',
          },
          {
            id: 'exec-approval-1',
            step_id: 'approval-1762194795700-vnxpc',
            step_name: 'Department Head Approval',
            step_type: 'approval',
            status: 'completed',
            status_label: 'Approved',
            assigned_to_name: 'John Doe',
            completed_by_name: 'John Doe',
            completed_at: '2025-01-16T09:15:00Z',
            completed_at_display: '16 Jan 2025, 09:15 AM',
          },
          {
            id: 'exec-approval-2',
            step_id: 'approval-1762194798163-l298t',
            step_name: 'Finance Manager Approval',
            step_type: 'approval',
            status: 'completed',
            status_label: 'Approved',
            assigned_to_name: 'Jane Smith',
            completed_by_name: 'Jane Smith',
            completed_at: '2025-01-16T11:30:00Z',
            completed_at_display: '16 Jan 2025, 11:30 AM',
          },
          {
            id: 'exec-approval-3',
            step_id: 'approval-1762194802091-ivqxz',
            step_name: 'CFO Approval',
            step_type: 'approval',
            status: 'completed',
            status_label: 'Approved',
            assigned_to_name: 'Bob Johnson',
            completed_by_name: 'Bob Johnson',
            completed_at: '2025-01-16T14:20:00Z',
            completed_at_display: '16 Jan 2025, 02:20 PM',
          },
          {
            id: 'exec-email-1',
            step_id: 'emailNotification-1762194813004-f67qo',
            step_name: 'Approval Confirmation Email',
            step_type: 'notification',
            status: 'pending',
            status_label: 'Not Started',
            assigned_to_name: 'System',
          },
        ],
      };

    case 'demo-mixed':
      return {
        ...baseWorkflow,
        status: 'running',
        steps: [
          {
            id: 'exec-trigger-1',
            step_id: 'eventsTrigger-1762194779707-k6l2u',
            step_name: 'Events Trigger',
            step_type: 'trigger',
            status: 'completed',
            status_label: 'Completed',
            completed_at: '2025-01-15T10:30:00Z',
            completed_at_display: '15 Jan 2025, 10:30 AM',
          },
          {
            id: 'exec-approval-1',
            step_id: 'approval-1762194795700-vnxpc',
            step_name: 'Department Head Approval',
            step_type: 'approval',
            status: 'completed',
            status_label: 'Approved',
            assigned_to_name: 'John Doe',
            completed_by_name: 'John Doe',
            completed_at: '2025-01-16T09:15:00Z',
            completed_at_display: '16 Jan 2025, 09:15 AM',
          },
          {
            id: 'exec-approval-2',
            step_id: 'approval-1762194798163-l298t',
            step_name: 'Finance Manager Approval',
            step_type: 'approval',
            status: 'paused',
            status_label: 'On Hold',
            assigned_to_name: 'Jane Smith',
          },
          {
            id: 'exec-approval-3',
            step_id: 'approval-1762194802091-ivqxz',
            step_name: 'CFO Approval',
            step_type: 'approval',
            status: 'failed',
            status_label: 'Rejected',
            assigned_to_name: 'Bob Johnson',
            completed_by_name: 'Bob Johnson',
            completed_at: '2025-01-16T14:20:00Z',
            completed_at_display: '16 Jan 2025, 02:20 PM',
            error_message: 'Budget concerns - needs revision',
          },
          {
            id: 'exec-email-1',
            step_id: 'emailNotification-1762194813004-f67qo',
            step_name: 'Approval Confirmation Email',
            step_type: 'notification',
            status: 'pending',
            status_label: 'Not Started',
          },
        ],
      };

    default:
      throw new Error('Unknown demo workflow ID');
  }
}

export const useFetchWorkflowSteps = (workflowRunId: string | null | undefined) => {
  return useQuery<WorkflowStatusResponse>({
    queryKey: ['workflow-status', workflowRunId],
    queryFn: async () => {
      if (!workflowRunId) {
        throw new Error('No workflow run ID provided');
      }

      // Handle demo/mock data for workflow examples
      if (workflowRunId.startsWith('demo-')) {
        await new Promise(resolve => setTimeout(resolve, 300)); // Simulate network delay
        return getMockWorkflowData(workflowRunId);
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
        // New API structure: everything is at top level of data
        const { steps = [], users_map = {}, workspace_info = {}, ...workflowRun } = data.data;

        // Return the workflow detail with all top-level fields preserved
        // Plus map the steps to the expected format for the vertical panel
        return {
          // Preserve all top-level fields from workflow run
          ...workflowRun,
          // Map to expected field names for backward compatibility
          workflow_run_id: workflowRun.id,
          status: workflowRun.status,
          current_step: workflowRun.current_step?.id || workflowRun.current_step || undefined,
          current_step_info: workflowRun.current_step, // Keep the full object too
          // Map the steps array
          steps: steps.map((step: any) => ({
            id: step.id,
            step_id: step.step_id,
            step_definition_id: step.step_definition_id,  // ✅ Required for parent-child matching
            parent_group_id: step.parent_group_id,  // ✅ Required for grouping child steps
            step_name: step.step_name,
            step_type: step.step_type,
            status: step.status,
            status_label: step.status_label,
            status_display: step.status_display,  // ✅ Map status_display from backend
            status_semantic: step.status_semantic,

            // Assignment info
            assignment_type: step.assignment_type,
            assignment: step.assignment,
            assigned_to: step.assigned_to || step.assigned_to_name || step.assigned_to_id,
            assigned_to_name: step.assigned_to_name,
            assigned_to_email: step.assigned_to_email,
            assigned_on: step.assigned_on,
            assigned_on_display: step.assigned_on_display,
            assigned_on_relative: step.assigned_on_relative,

            // Timing info
            started_at: step.started_at,
            started_at_display: step.started_at_display,
            started_at_relative: step.started_at_relative,
            completed_at: step.completed_at,
            completed_at_display: step.completed_at_display,
            completed_at_relative: step.completed_at_relative,
            due_date: step.due_date,
            due_date_display: step.due_date_display,
            due_date_relative: step.due_date_relative,

            // Completion info
            actor_id: step.actor_id,
            completed_by_id: step.completed_by_id,
            completed_by_name: step.completed_by_name,
            completed_by_email: step.completed_by_email,
            days_pending: step.days_pending,

            // SLA and permissions
            sla_status: step.sla_status,
            sla_status_semantic: step.sla_status_semantic,
            can_approve: step.can_approve,
            can_reject: step.can_reject,
            can_comment: step.can_comment,
            can_delegate: step.can_delegate,

            // Rejection/hold reasons for workflow timeline
            rejection_reason: step.rejection_reason,
            hold_reason: step.hold_reason,

            // Preserve the original context from backend
            context: step.context,
            metadata: {
              role: step.role,
              timeout_hours: step.timeout_hours,
              eligible_approvers: [], // Not provided in new format
            }
          })),
          users_map,
          workspace_info,
          created_at: workflowRun.started_at,
          updated_at: workflowRun.updated_at,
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

      // Poll every 3 seconds (consistent with proposals/approvals)
      return 3000;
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

