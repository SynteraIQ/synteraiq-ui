import { WorkflowStatus } from '@/src/features/workflow/model/types';
import { ProposalStatus } from '@/src/features/proposals/model/types';
import { shouldShowAction } from '@/src/features/approvals/utils/actions';
import { NodeAction } from '@/src/features/workflow-builder/providers/workflow-schema-provider';
import { WorkflowStepStatus } from '@/src/features/workflow-builder/api/use-fetch-workflow-running-status';
import { WorkflowStatusResponse } from '@/src/features/workflow/api/useFetchWorkflowStatus';
import { CheckCircle, XCircle, PlayCircle, ExternalLink, Pause } from 'lucide-react';
import { beautifyText } from '@synteraiq/design-system';
import type { Node, Edge } from '@xyflow/react';

// ============================================================================
// STATUS MAPPING FOR CAPEX WORKFLOW
// ============================================================================

/**
 * Maps workflow detail response to WorkflowStepStatus format for the workflow builder
 * Converts API response from /workflows/runs/{id}/detail to the format expected by WorkflowBuilder
 * 
 * @param workflowResponse - Response from useFetchWorkflowSteps hook
 * @param template - Workflow template with nodes and edges
 * @returns Mapped execution status with proper node IDs and enriched data
 */
export function mapWorkflowDetailToStepStatus(
    workflowResponse: WorkflowStatusResponse | undefined,
    template: { nodes: Node[]; edges: Edge[] }
): WorkflowStepStatus[] | undefined {
    if (!workflowResponse || !workflowResponse.steps || !template) return undefined;
    console.log('[CapexWorkflowView] hello after 2');

    // Extract workflow-level metadata to enrich each step
    const workflowMetadata = {
        entity_type: workflowResponse.entity_type,
        entity_id: workflowResponse.entity_id,
        entity_no: workflowResponse.entity_no,
        entity_name: workflowResponse.entity_name,
        category: workflowResponse.category,
        priority: workflowResponse.priority,
        priority_display: workflowResponse.priority_display,
        amount: workflowResponse.amount,
        amount_display: workflowResponse.amount_display,
        started_by_name: workflowResponse.started_by_name,
        started_by_email: workflowResponse.started_by_email,
        submitter_name: workflowResponse.submitter_name,
        workspace_name: workflowResponse.workspace_name,
        department_names: workflowResponse.department_names,
        workflow_run_id: workflowResponse.workflow_run_id,
        workflow_definition_name: workflowResponse.workflow_definition_name,
    };

    return workflowResponse.steps
        .filter((step) => step.id || step.step_id) // Filter out steps without valid IDs
        .map((step) => {

            // Find the corresponding node by step_id (which matches node.id in template)
            const node = template.nodes.find((n) => n.id === step.step_id);

            if (!node) {
                console.warn(`[mapWorkflowDetailToStepStatus] No node found for step_id: ${step.step_id}`);
                console.warn('[mapWorkflowDetailToStepStatus] Available node IDs:', template.nodes.map(n => n.id));
            }

            // Get node type from node data
            const nodeType = node?.data?.nodeType as string | undefined;

            // Build the WorkflowStepStatus object
            return {
                status: step.status as WorkflowStatus,
                stepId: step.step_id, // Use step_id (the node ID) for matching with workflow template
                data: {
                    // Step-specific data
                    execution_id: step.id, // Store execution ID for API calls
                    step_id: step.step_id,
                    step_name: step.step_name,
                    step_type: step.step_type,
                    sequence: step.sequence,
                    status_label: step.status_label,
                    status_semantic: step.status_semantic,

                    // Assignment info
                    assigned_to_id: step.assigned_to_id,
                    assigned_to_name: step.assigned_to_name,
                    assigned_to_email: step.assigned_to_email,
                    assigned_on: step.assigned_on,
                    assigned_on_display: step.assigned_on_display,
                    assigned_on_relative: step.assigned_on_relative,

                    // Completion info
                    completed_by_id: step.completed_by_id,
                    completed_by_name: step.completed_by_name,
                    completed_by_email: step.completed_by_email,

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

                    // SLA and workflow info
                    sla_status: step.sla_status,
                    sla_status_semantic: step.sla_status_semantic,
                    timeout_hours: step.timeout_hours,
                    days_pending: step.days_pending,
                    required: step.required,

                    // Role info
                    role: step.role,
                    level: step.level,

                    // Permissions
                    can_approve: step.can_approve,
                    can_reject: step.can_reject,
                    can_delegate: step.can_delegate,
                    can_comment: step.can_comment,

                    // Error handling
                    error_message: step.error_message,
                    retry_count: step.retry_count,


                },
            };
        }).map((stepStatus) => {
            // Apply the same display mapping as mapRunningStatusForCapex
            const node = template.nodes.find((n) => n.id === stepStatus.data?.step_id);
            const nodeType = node?.data?.nodeType as string | undefined;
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
                label,
                variant,
                tooltip,
            };
        });
}

/**
 * Maps workflow execution status data to display-ready format for CAPEX workflow
 * - Translates agent_id to node.id using the workflow template
 * - Sets appropriate labels and variants based on node type
 * - For role nodes: Uses proposal status labels (Approved, Rejected, etc.)
 * - For other nodes: Uses workflow status labels (Completed, Pending, etc.)
 * - Enriches tooltips with contextual information from execution data
 *
 * @deprecated Use mapWorkflowDetailToStepStatus instead with useFetchWorkflowSteps hook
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

    console.log('[mapRunningStatusForCapex] Input data:', {
        executionStatusData,
        templateNodeIds: template.nodes.map(n => n.id),
    });

    return executionStatusData.map((stepStatus) => {


        // Find the corresponding node by direct ID match
        // Backend returns node.id (like "start-1", "role-xxx") in stepId field
        let node = template.nodes.find((n) => n.id === stepStatus.stepId);

        if (!node) {
            console.warn(`[mapRunningStatusForCapex] No node found for stepId: ${stepStatus.stepId}`);
            console.warn('[mapRunningStatusForCapex] Available node IDs:', template.nodes.map(n => n.id));
            console.warn('[mapRunningStatusForCapex] Returning stepStatus unchanged:', stepStatus);
            return stepStatus;
        }

        console.log(`[mapRunningStatusForCapex] Matched node: ${stepStatus.stepId}`);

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
            label,
            variant,
            tooltip,  // Created from scratch, not enriched
        };
    });
}

/**
 * Maps WorkflowStatus to ProposalStatus for role nodes
 */
export function mapWorkflowStatusToProposalStatus(workflowStatus: WorkflowStatus): ProposalStatus {
    switch (workflowStatus) {
        case WorkflowStatus.PENDING:
            return ProposalStatus.PENDING_APPROVAL;
        case WorkflowStatus.COMPLETED:
            return ProposalStatus.APPROVED;
        case WorkflowStatus.FAILED:
            return ProposalStatus.REJECTED;
        case WorkflowStatus.WAITING:
            return ProposalStatus.PENDING_APPROVAL;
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
    data: Record<string, unknown> | undefined,
    status: WorkflowStatus,
    nodeType?: string
): { variant: 'success' | 'error' | 'warning' | 'info' | 'neutral'; message: string[] } | undefined {
    if (!data) return undefined;

    const tooltipLines: string[] = [];

    // For role nodes, add approval-specific context
    if (nodeType === 'role') {
        // Add approver information
        if (typeof data.approver_name === 'string') {
            tooltipLines.push(`Approver: ${data.approver_name}`);
        }

        // Add approval date
        if (typeof data.approved_at === 'string') {
            const date = new Date(data.approved_at).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            });
            tooltipLines.push(`Approved on: ${date}`);
        }

        // Add approval notes
        if (typeof data.approval_notes === 'string') {
            tooltipLines.push(`Notes: ${data.approval_notes}`);
        }

        // Add rejection reason
        if (typeof data.rejection_reason === 'string') {
            tooltipLines.push(`Reason: ${data.rejection_reason}`);
        }

        // Add current step information for pending approvals
        if (status === WorkflowStatus.PENDING && typeof data.current_step_name === 'string') {
            tooltipLines.push(`Current Step: ${data.current_step_name}`);
        }
    }

    // Add TAT metrics if available
    if (data.tat_metrics && typeof data.tat_metrics === 'object' && data.tat_metrics !== null) {
        const tatMetrics = data.tat_metrics as Record<string, unknown>;
        if (typeof tatMetrics.days_at_current_stage === 'number') {
            tooltipLines.push(`Days at stage: ${tatMetrics.days_at_current_stage}`);
        }
        if (typeof tatMetrics.sla_status === 'string') {
            const slaLabel = tatMetrics.sla_status === 'on_track' ? 'On Track' :
                tatMetrics.sla_status === 'at_risk' ? 'At Risk' : 'Breached';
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
 * Action handler callbacks for workflow step actions
 */
export interface WorkflowStepActionHandlers {
    onApprove: (stepId: string, workflowRunId: string) => void;
    onReject: (stepId: string, workflowRunId: string, proposalName?: string) => void;
    onHold: (stepId: string, workflowRunId: string, proposalName?: string) => void;
    onRelease: (stepId: string, workflowRunId: string, proposalName?: string) => void;
}

/**
 * Generates node actions for CAPEX workflow nodes based on execution data
 * Uses the same status-based logic as the approvals list table
 *
 * @param node - The workflow node
 * @param executionData - Proposal/approval context data from workflow execution
 * @param workflowRunId - The workflow run ID for this execution
 * @param actionHandlers - Callbacks for executing actions (approve direct, others show dialog)
 * @returns Array of available actions for the current node state
 *
 * @example
 * ```tsx
 * <WorkflowBuilder
 *   onNodeActions={(node, executionData) => 
 *     getCapexNodeActions(node, executionData, workflowRunId, handlers)
 *   }
 * />
 * ```
 */
export function getCapexNodeActions(
    node: Node,
    executionData: WorkflowStepStatus | undefined,
    workflowRunId: string,
    actionHandlers: WorkflowStepActionHandlers
): NodeAction[] {
    if (!executionData || !node) return [];

    const actions: NodeAction[] = [];
    const nodeType = node.data?.nodeType as string | undefined;

    // Extract data from executionData
    const proposalId = executionData.data?.proposal_id;
    const proposalName = executionData.data?.proposal_name;
    const stepId = executionData.data?.step_id; // This should be the step_run_id from backend

    // For START node: Only show "View Proposal" action
    if (nodeType === 'start') {
        if (proposalId) {
            actions.push({
                label: 'View Proposal',
                icon: <ExternalLink className="h-4 w-4" />,
                onClick: () => {
                    // Get the current path to construct proper URL with workspace context
                    const currentPath = window.location.pathname;
                    const slugMatch = currentPath.match(/^\/([^\/]+)\//);
                    const slug = slugMatch ? slugMatch[1] : '';

                    // Check if we're in a workspace context
                    const workspaceMatch = currentPath.match(/\/workspaces\/([^\/]+)\//);
                    const workspaceSlug = workspaceMatch ? workspaceMatch[1] : null;

                    const baseUrl = workspaceSlug
                        ? `/${slug}/workspaces/${workspaceSlug}`
                        : `/${slug}`;

                    const url = `${baseUrl}/finance/capex/proposals/${proposalId}`;
                    window.open(url, '_blank');
                },
                variant: 'default',
            });
        }
        return actions;
    }

    // For ROLE nodes: Show approval actions based on status
    if (nodeType === 'role') {
        // Map WorkflowStatus to ProposalStatus for shouldShowAction compatibility
        const proposalStatus = mapWorkflowStatusToProposalStatus(executionData.status);

        // Create mock approval object for shouldShowAction utility with required fields
        const mockApproval = {
            id: stepId,
            status: proposalStatus,
            proposal_name: proposalName,
            department: executionData.data?.department_name || '',
            amount: executionData.data?.amount || 0,
        };

        // Approve action - shown when status allows approval
        if (shouldShowAction(mockApproval as any, 'approve')) {
            actions.push({
                label: 'Approve',
                icon: <CheckCircle className="h-4 w-4" />,
                onClick: () => actionHandlers.onApprove(stepId, workflowRunId),
                variant: 'default',
            });
        }

        // Reject action - shown when status allows rejection
        if (shouldShowAction(mockApproval as any, 'reject')) {
            actions.push({
                label: 'Reject',
                icon: <XCircle className="h-4 w-4" />,
                onClick: () => actionHandlers.onReject(stepId, workflowRunId, proposalName),
                variant: 'destructive',
            });
        }

        // Hold/Pause action - shown when status allows holding
        if (shouldShowAction(mockApproval as any, 'hold')) {
            actions.push({
                label: 'Hold',
                icon: <Pause className="h-4 w-4" />,
                onClick: () => actionHandlers.onHold(stepId, workflowRunId, proposalName),
                variant: 'default',
            });
        }

        // Release/Resume action - shown when status is on_hold
        if (shouldShowAction(mockApproval as any, 'release')) {
            actions.push({
                label: 'Resume',
                icon: <PlayCircle className="h-4 w-4" />,
                onClick: () => actionHandlers.onRelease(stepId, workflowRunId, proposalName),
                variant: 'default',
            });
        }

        // View Proposal action - always available if proposal data exists
        if (proposalId) {
            actions.push({
                label: 'View Proposal',
                icon: <ExternalLink className="h-4 w-4" />,
                onClick: () => {
                    // Get the current path to construct proper URL with workspace context
                    const currentPath = window.location.pathname;
                    const slugMatch = currentPath.match(/^\/([^\/]+)\//);
                    const slug = slugMatch ? slugMatch[1] : '';

                    // Check if we're in a workspace context
                    const workspaceMatch = currentPath.match(/\/workspaces\/([^\/]+)\//);
                    const workspaceSlug = workspaceMatch ? workspaceMatch[1] : null;

                    const baseUrl = workspaceSlug
                        ? `/${slug}/workspaces/${workspaceSlug}`
                        : `/${slug}`;

                    const url = `${baseUrl}/finance/capex/proposals/${proposalId}`;
                    window.open(url, '_blank');
                },
                variant: 'default',
            });
        }
    }

    return actions;
}

