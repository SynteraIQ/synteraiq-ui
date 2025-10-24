import { useQuery } from '@tanstack/react-query';
import { WorkflowStatus } from '@/src/features/workflow/model/types';
import { ProposalStatus } from '@/src/features/proposals/model/types';

/**
 * Workflow step execution status
 * Based on Temporal workflow status types
 * Enhanced with custom labels, variants, rich content, and proposal data
 */
export interface WorkflowStepStatus {
    // Core status
    status: WorkflowStatus;
    stepId: string;  // Node ID from workflow template (for UI matching)
    stepRunId?: string;  // Actual step execution ID from backend (for API calls)

    data?: {
        [key: string]: any;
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

            // Mocked response with realistic CAPEX proposal data
            // Workflow sequence: Start → First approval (APPROVED) → Second approval (PENDING) → Third approval (PENDING) → End (PENDING)
            // Backend returns both stepId (node ID) and stepRunId (execution ID)
            return [
                // Start node - workflow initiated
                {
                    status: WorkflowStatus.COMPLETED,
                    stepId: 'start-1', // Node ID from template (matches node.id in workflow)
                    stepRunId: 'step_run_start_20250124_001', // Actual execution ID for API calls

                    data: {
                        proposal_id: 'prop-12345',
                        proposal_no: 'CAPEX-2025-042',
                        proposal_name: 'Data Center Expansion - Phase 2',
                        status: ProposalStatus.IN_PROGRESS,
                        status_display: 'In Progress',
                        amount: 2500000,
                        amount_display: '₹25,00,000',
                        requester_name: 'Rajesh Kumar',
                        department_name: 'IT Infrastructure',
                        submitted_at: '2025-01-15T10:30:00Z',
                        priority: 'high',
                        priority_display: 'High',
                        notes_for_approval: 'Critical infrastructure upgrade required for Q2 scaling',
                        current_step_name: 'Department Head Approval',
                        tat_metrics: {
                            total_elapsed_days: 3,
                            days_at_current_stage: 1,
                            sla_status: 'on_track'
                        }
                    }
                },

                // First approval - APPROVED (Department Head)
                {
                    status: WorkflowStatus.COMPLETED,
                    stepId: 'role-1761163890664-4t9mp', // Node ID from template
                    stepRunId: 'step_run_role1_20250124_002', // Actual execution ID for API calls
                    data: {
                        proposal_id: 'prop-12345',
                        proposal_no: 'CAPEX-2025-042',
                        proposal_name: 'Data Center Expansion - Phase 2',
                        status: ProposalStatus.APPROVED,
                        status_display: 'Approved',
                        amount: 2500000,
                        amount_display: '₹25,00,000',
                        requester_name: 'Rajesh Kumar',
                        department_name: 'IT Infrastructure',
                        priority: 'high',
                        priority_display: 'High',
                        approver_name: 'Priya Sharma',
                        approved_at: '2025-01-16T14:20:00Z',
                        approval_notes: 'Budget allocation confirmed for Q2. Proceed with technical review.',
                        current_step_name: 'Finance Manager Approval',
                        tat_metrics: {
                            total_elapsed_days: 4,
                            days_at_current_stage: 0,
                            sla_status: 'on_track'
                        }
                    }
                },

                // Second approval - PENDING (Finance Manager)
                {
                    status: WorkflowStatus.PENDING,
                    stepId: 'role-1761332452562-z5mag', // Node ID from template
                    stepRunId: 'step_run_role2_20250124_003', // Actual execution ID for API calls
                    data: {
                        proposal_id: 'prop-12345',
                        proposal_no: 'CAPEX-2025-042',
                        proposal_name: 'Data Center Expansion - Phase 2',
                        status: ProposalStatus.PENDING_APPROVAL,
                        status_display: 'Pending Approval',
                        amount: 2500000,
                        amount_display: '₹25,00,000',
                        requester_name: 'Rajesh Kumar',
                        department_name: 'IT Infrastructure',
                        priority: 'high',
                        priority_display: 'High',
                        current_step_name: 'Finance Manager Approval',
                        notes_for_approval: 'Please review budget allocation and ROI projections',
                        tat_metrics: {
                            total_elapsed_days: 4,
                            days_at_current_stage: 1,
                            sla_status: 'on_track'
                        }
                    }
                },

                // Third approval - PENDING (CFO)
                {
                    status: WorkflowStatus.PENDING,
                    stepId: 'role-1761315109919-ipk7l', // Node ID from template (matches node.id in workflow)
                    stepRunId: 'step_run_role3_20250124_004', // Actual execution ID for API calls
                    data: {
                        proposal_id: 'prop-12345',
                        proposal_no: 'CAPEX-2025-042',
                        proposal_name: 'Data Center Expansion - Phase 2',
                        status: ProposalStatus.PENDING_APPROVAL,
                        status_display: 'Pending Approval',
                        amount: 2500000,
                        amount_display: '₹25,00,000',
                        requester_name: 'Rajesh Kumar',
                        department_name: 'IT Infrastructure',
                        priority: 'high',
                        priority_display: 'High',
                        current_step_name: 'CFO Approval',
                        notes_for_approval: 'Final approval required for large capital investment',
                        tat_metrics: {
                            total_elapsed_days: 4,
                            days_at_current_stage: 0,
                            sla_status: 'on_track'
                        }
                    }
                },

                // End node - still pending workflow completion
                {
                    status: WorkflowStatus.PENDING,
                    stepId: 'end-1', // Node ID from template (matches node.id in workflow)
                    stepRunId: 'step_run_end_20250124_005', // Actual execution ID for API calls

                    data: {
                        proposal_id: 'prop-12345',
                        proposal_no: 'CAPEX-2025-042',
                        proposal_name: 'Data Center Expansion - Phase 2',
                        status: ProposalStatus.PENDING_APPROVAL,
                        status_display: 'Pending Approval',
                        amount: 2500000,
                        amount_display: '₹25,00,000',
                        requester_name: 'Rajesh Kumar',
                        department_name: 'IT Infrastructure',
                        priority: 'high',
                        priority_display: 'High',
                        current_step_name: 'Finance Manager Approval',
                        tat_metrics: {
                            total_elapsed_days: 4,
                            days_at_current_stage: 1,
                            sla_status: 'on_track'
                        }
                    }
                }
            ];
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
        enabled,
        refetchInterval,
    });
}
