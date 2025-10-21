import { useQuery } from '@tanstack/react-query';
import { WorkflowStatus } from '@/src/features/workflow/model/types';

/**
 * Workflow step execution status
 * Based on Temporal workflow status types
 */
export interface WorkflowStepStatus {
    status: WorkflowStatus;
    stepId: string;
    error?: {
        message: string;
    };
}

/**
 * Options for useFetchWorkflowRunningStatus hook
 */
export interface UseFetchWorkflowRunningStatusOptions {
    /** Whether to enable the query (default: true if workflowId is provided) */
    enabled?: boolean;
    /** Refetch interval in milliseconds (default: none) */
    refetchInterval?: number;
}

/**
 * Hook to fetch workflow running status
 * Returns mocked execution status for workflow steps based on Temporal status types
 *
 * @param workflowId - The workflow identifier
 * @param options - Query options
 * @returns Query result with array of step statuses
 */
export function useFetchWorkflowRunningStatus(
    workflowId: string,
    options?: UseFetchWorkflowRunningStatusOptions
) {
    const { enabled = !!workflowId, refetchInterval } = options || {};

    return useQuery({
        queryKey: ['workflow-running-status', workflowId],
        queryFn: async (): Promise<WorkflowStepStatus[]> => {
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 500));

            // Mocked response based on initial nodes from the workflow page
            // All steps succeed except emailNotification which fails
            return [
                {
                    status: WorkflowStatus.COMPLETED,
                    stepId: 'start-1',
                },
                {
                    status: WorkflowStatus.COMPLETED,
                    stepId: 'sequential-1761064942181-kbp9b',
                },
                {
                    status: WorkflowStatus.COMPLETED,
                    stepId: 'autoApproval-1761064951761-ndu0p',
                },
                {
                    status: WorkflowStatus.COMPLETED,
                    stepId: 'approval-1761064953636-098r5',
                },
                {
                    status: WorkflowStatus.COMPLETED,
                    stepId: 'sequential-1761064984379-riuth',
                },
                {
                    status: WorkflowStatus.FAILED,
                    stepId: 'emailNotification-1761065004970-y5qoo',
                    error: {
                        message: 'User ID not found',
                    },
                },
                {
                    status: WorkflowStatus.PENDING,
                    stepId: 'end-1',
                },
            ];
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
        enabled,
        refetchInterval,
    });
}
