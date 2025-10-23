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
    stepId: string;

    // Enhanced display fields
    label?: string;  // Custom label: "Approved", "Pending Approval", etc.
    variant?: string;  // Badge variant: 'approved', 'rejected', 'pending_approval', etc.

    // Content for rich display
    content?: {
        primary?: string;  // Main content line
        secondary?: string;  // Secondary information
        details?: Record<string, any>;  // Additional structured data
    };

    // Tooltip configuration
    tooltip?: {
        variant?: 'success' | 'error' | 'warning' | 'info' | 'neutral';
        message: string;
    };

    // Proposal context data
    data?: {
        proposal_id?: string;
        proposal_no?: string;
        proposal_name?: string;
        status?: ProposalStatus;
        status_display?: string;
        amount?: number;
        amount_display?: string;
        requester_name?: string;
        department_name?: string;
        submitted_at?: string;
        priority?: string;
        priority_display?: string;
        approval_notes?: string | null;
        rejection_reason?: string | null;
        notes_for_approval?: string | null;
        current_step_name?: string;
        approver_name?: string | null;
        approved_at?: string | null;
        tat_metrics?: {
            total_elapsed_days?: number;
            days_at_current_stage?: number;
            sla_status?: 'on_track' | 'at_risk' | 'breached';
        };
    };

    // Legacy error field (keep for backward compatibility)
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

            // Mocked response with realistic CAPEX proposal data
            // Workflow sequence: Start → First approval (APPROVED) → Second approval (PENDING) → End (PENDING)
            return [
                // Start node - workflow initiated
                {
                    status: WorkflowStatus.COMPLETED,
                    stepId: 'start-1',
                    label: 'Started',
                    variant: 'completed',
                    content: {
                        primary: 'Workflow initiated',
                        secondary: 'Proposal submitted for approval'
                    },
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
                    stepId: 'role-1761163890664-4t9mp',
                    label: 'Approved',
                    variant: 'approved',
                    content: {
                        primary: 'Department Head Approval',
                        secondary: 'Approved by Priya Sharma on Jan 16, 2025'
                    },
                    tooltip: {
                        variant: 'success',
                        message: 'Approved with notes: Budget allocation confirmed for Q2'
                    },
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
                    stepId: 'role-1761241697808-rgf2h',
                    label: 'Pending Approval',
                    variant: 'pending_approval',
                    content: {
                        primary: 'Finance Manager Approval',
                        secondary: 'Awaiting review - 1 day pending'
                    },
                    tooltip: {
                        variant: 'info',
                        message: 'Assigned to Finance team. SLA: 2 days remaining'
                    },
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

                // End node - still pending workflow completion
                {
                    status: WorkflowStatus.PENDING,
                    stepId: 'end-1',
                    label: 'In Progress',
                    variant: 'in_progress',
                    content: {
                        primary: 'Workflow in progress',
                        secondary: 'Awaiting Finance Manager approval'
                    },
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
