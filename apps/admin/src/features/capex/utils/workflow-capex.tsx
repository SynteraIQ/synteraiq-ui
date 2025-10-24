import { WorkflowStatus } from '@/src/features/workflow/model/types';
import { ProposalStatus } from '@/src/features/proposals/model/types';
import { shouldShowAction } from '@/src/features/approvals/utils/actions';
import { NodeAction } from '@/src/features/workflow-builder/providers/workflow-schema-provider';
import { WorkflowStepStatus } from '@/src/features/workflow-builder/api/use-fetch-workflow-running-status';
import { CheckCircle, XCircle, PlayCircle, ExternalLink, Pause } from 'lucide-react';
import { beautifyText } from '@synteraiq/design-system';
import type { Node, Edge } from '@xyflow/react';

// ============================================================================
// STATUS MAPPING FOR CAPEX WORKFLOW
// ============================================================================

/**
 * Maps workflow execution status data to display-ready format for CAPEX workflow
 * - Translates agent_id to node.id using the workflow template
 * - Sets appropriate labels and variants based on node type
 * - For role nodes: Uses proposal status labels (Approved, Rejected, etc.)
 * - For other nodes: Uses workflow status labels (Completed, Pending, etc.)
 * - Enriches tooltips with contextual information from execution data
 *
 * @param executionStatusData - Raw execution status from API (uses agent_id)
 * @param template - Workflow template with nodes and edges
 * @returns Mapped execution status with proper node IDs, labels, and variants
 */
export function mapRunningStatusForCapex({
    executionStatusData,
    template,
}: {
    executionStatusData: WorkflowStepStatus[] | undefined;
    template: { nodes: Node[]; edges: Edge[] };
}): WorkflowStepStatus[] | undefined {
    if (!executionStatusData || !template) return undefined;

    return executionStatusData.map((stepStatus) => {
        // Find the corresponding node - first try direct ID match, then try agent_id match
        let node = template.nodes.find((n) => n.id === stepStatus.stepId);

        if (!node) {
            console.warn(`[mapRunningStatusForCapex] No node found for ID or agent_id: ${stepStatus.stepId}`);
            return stepStatus;
        }

        // Get node type from node data
        const nodeType = node.data?.nodeType as string | undefined;
        const status = stepStatus.status;

        // Determine label and variant based on node type
        let label: string;
        let variant: string;

        if (nodeType === 'role') {
            // For role nodes, use proposal status labels
            const proposalStatus = mapWorkflowStatusToProposalStatus(status);
            label = getProposalStatusLabel(proposalStatus);
            variant = proposalStatus;
        } else {
            // For other nodes (start, end, sequential, etc.), use workflow status labels
            label = beautifyText(status);
            variant = getWorkflowStatusVariant(status);
        }

        // Create tooltip from raw data
        const tooltip = createTooltipFromData(stepStatus.data, status, nodeType);

        return {
            ...stepStatus,
            stepId: node.id, // Replace agent_id with actual node.id
            label,
            variant,
            tooltip,  // Created from scratch, not enriched
        };
    });
}

/**
 * Maps WorkflowStatus to ProposalStatus for role nodes
 */
function mapWorkflowStatusToProposalStatus(workflowStatus: WorkflowStatus): ProposalStatus {
    switch (workflowStatus) {
        case WorkflowStatus.PENDING:
            return ProposalStatus.PENDING_APPROVAL;
        case WorkflowStatus.COMPLETED:
            return ProposalStatus.APPROVED;
        case WorkflowStatus.FAILED:
            return ProposalStatus.REJECTED;
        case WorkflowStatus.WAITING:
        case WorkflowStatus.PAUSED:
            return ProposalStatus.ON_HOLD;
        case WorkflowStatus.RUNNING:
            return ProposalStatus.IN_PROGRESS;
        case WorkflowStatus.SKIPPED:
            return ProposalStatus.SKIPPED;
        default:
            return ProposalStatus.PENDING_APPROVAL;
    }
}

/**
 * Gets human-readable label for ProposalStatus
 */
function getProposalStatusLabel(status: ProposalStatus): string {
    switch (status) {
        case ProposalStatus.APPROVED:
            return 'Approved';
        case ProposalStatus.REJECTED:
            return 'Rejected';
        case ProposalStatus.PENDING_APPROVAL:
            return 'Pending Approval';
        case ProposalStatus.IN_PROGRESS:
            return 'In Progress';
        case ProposalStatus.ON_HOLD:
            return 'On Hold';
        case ProposalStatus.SKIPPED:
            return 'Skipped';
        default:
            return beautifyText(status);
    }
}

/**
 * Gets badge variant for WorkflowStatus (for non-role nodes)
 */
function getWorkflowStatusVariant(status: WorkflowStatus): string {
    switch (status) {
        case WorkflowStatus.COMPLETED:
            return 'completed';
        case WorkflowStatus.FAILED:
            return 'failed';
        case WorkflowStatus.RUNNING:
            return 'in_progress';
        case WorkflowStatus.WAITING:
        case WorkflowStatus.PAUSED:
            return 'on_hold';
        case WorkflowStatus.PENDING:
            return 'pending';
        case WorkflowStatus.SKIPPED:
            return 'skipped';
        default:
            return 'default';
    }
}

/**
 * Creates tooltip from execution data
 * Builds multi-line tooltips from proposal/approval context
 */
function createTooltipFromData(
    data: any,
    status: WorkflowStatus,
    nodeType?: string
): { variant: 'success' | 'error' | 'warning' | 'info' | 'neutral'; message: string[] } | undefined {
    if (!data) return undefined;

    const tooltipLines: string[] = [];

    // For role nodes, add approval-specific context
    if (nodeType === 'role') {
        // Add approver information
        if (data.approver_name) {
            tooltipLines.push(`Approver: ${data.approver_name}`);
        }

        // Add approval date
        if (data.approved_at) {
            const date = new Date(data.approved_at).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            });
            tooltipLines.push(`Approved on: ${date}`);
        }

        // Add approval notes
        if (data.approval_notes) {
            tooltipLines.push(`Notes: ${data.approval_notes}`);
        }

        // Add rejection reason
        if (data.rejection_reason) {
            tooltipLines.push(`Reason: ${data.rejection_reason}`);
        }

        // Add current step information for pending approvals
        if (status === WorkflowStatus.PENDING && data.current_step_name) {
            tooltipLines.push(`Current Step: ${data.current_step_name}`);
        }
    }

    // Add TAT metrics if available
    if (data.tat_metrics) {
        if (data.tat_metrics.days_at_current_stage !== undefined) {
            tooltipLines.push(`Days at stage: ${data.tat_metrics.days_at_current_stage}`);
        }
        if (data.tat_metrics.sla_status) {
            const slaLabel = data.tat_metrics.sla_status === 'on_track' ? 'On Track' :
                data.tat_metrics.sla_status === 'at_risk' ? 'At Risk' : 'Breached';
            tooltipLines.push(`SLA: ${slaLabel}`);
        }
    }

    // Return tooltip if we have any lines, otherwise undefined
    if (tooltipLines.length > 0) {
        return {
            variant: getTooltipVariant(status),
            message: tooltipLines,  // Return array directly for proper multi-line rendering
        };
    }

    return undefined;
}

/**
 * Gets appropriate tooltip variant based on workflow status
 */
function getTooltipVariant(status: WorkflowStatus): 'success' | 'error' | 'warning' | 'info' | 'neutral' {
    switch (status) {
        case WorkflowStatus.COMPLETED:
            return 'success';
        case WorkflowStatus.FAILED:
            return 'error';
        case WorkflowStatus.PENDING:
        case WorkflowStatus.WAITING:
            return 'info';
        case WorkflowStatus.PAUSED:
            return 'warning';
        default:
            return 'neutral';
    }
}

// ============================================================================
// NODE ACTIONS FOR CAPEX WORKFLOW
// ============================================================================

/**
 * Generates node actions for CAPEX workflow nodes based on execution data
 * Uses the same status-based logic as the approvals list table
 *
 * @param executionData - Proposal/approval context data from workflow execution
 * @returns Array of available actions for the current node state
 *
 * @example
 * ```tsx
 * <WorkflowBuilder
 *   onNodeActions={(node, executionData) => getCapexNodeActions(executionData)}
 * />
 * ```
 */
export function getCapexNodeActions(executionData: any): NodeAction[] {
    if (!executionData) return [];

    const actions: NodeAction[] = [];

    // Map WorkflowStatus to ProposalStatus for shouldShowAction compatibility
    const proposalStatus = mapWorkflowStatusToProposalStatus(executionData.status);

    // Create mock approval object for shouldShowAction utility
    const mockApproval = {
        id: executionData.proposal_id,
        status: proposalStatus,
        proposal_name: executionData.proposal_name,
        ...executionData
    };

    // Approve action - shown when status allows approval
    if (shouldShowAction(mockApproval, 'approve')) {
        actions.push({
            label: 'Approve',
            icon: <CheckCircle className="h-4 w-4" />,
            onClick: () => handleApproveAction(executionData),
            variant: 'default',
        });
    }

    // Reject action - shown when status allows rejection
    if (shouldShowAction(mockApproval, 'reject')) {
        actions.push({
            label: 'Reject',
            icon: <XCircle className="h-4 w-4" />,
            onClick: () => handleRejectAction(executionData),
            variant: 'destructive',
        });
    }

    // Hold/Pause action - shown when status allows holding
    if (shouldShowAction(mockApproval, 'hold')) {
        actions.push({
            label: 'Hold',
            icon: <Pause className="h-4 w-4" />,
            onClick: () => handleHoldAction(executionData),
            variant: 'default',
        });
    }

    // Release/Resume action - shown when status is on_hold
    if (shouldShowAction(mockApproval, 'release')) {
        actions.push({
            label: 'Resume',
            icon: <PlayCircle className="h-4 w-4" />,
            onClick: () => handleReleaseAction(executionData),
            variant: 'default',
        });
    }

    // View Details action - always available if proposal data exists
    if (executionData.proposal_id) {
        actions.push({
            label: 'View Proposal',
            icon: <ExternalLink className="h-4 w-4" />,
            onClick: () => {
                const url = `/finance/capex/proposals/${executionData.proposal_id}`;
                window.open(url, '_blank');
            },
            variant: 'default',
        });
    }

    return actions;
}

/**
 * Action handlers - these will trigger the appropriate approval workflow actions
 * These are placeholders and should be connected to actual approval API calls
 */

function handleApproveAction(data: any) {
    console.log('[CAPEX Workflow] Approve action for:', {
        proposal_id: data.proposal_id,
        proposal_no: data.proposal_no,
        proposal_name: data.proposal_name,
        amount: data.amount_display,
    });
    // TODO: Integrate with ApprovalIQContext.handleApprovalAction or useApprovalAction hook
    // Example: handleApprovalAction({ id: data.step_run_id }, 'approve');
}

function handleRejectAction(data: any) {
    console.log('[CAPEX Workflow] Reject action for:', {
        proposal_id: data.proposal_id,
        proposal_no: data.proposal_no,
        proposal_name: data.proposal_name,
    });
    // TODO: Show rejection reason modal then execute reject action
    // Should follow the same pattern as ApprovalReasonView component
}

function handleHoldAction(data: any) {
    console.log('[CAPEX Workflow] Hold action for:', {
        proposal_id: data.proposal_id,
        proposal_no: data.proposal_no,
        proposal_name: data.proposal_name,
    });
    // TODO: Show hold reason modal then execute hold action
    // Should follow the same pattern as ApprovalReasonView component
}

function handleReleaseAction(data: any) {
    console.log('[CAPEX Workflow] Release action for:', {
        proposal_id: data.proposal_id,
        proposal_no: data.proposal_no,
        proposal_name: data.proposal_name,
    });
    // TODO: Show release reason modal then execute release action
    // Should follow the same pattern as ApprovalReasonView component
}

