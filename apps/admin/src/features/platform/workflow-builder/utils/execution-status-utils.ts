import type { Node } from '@xyflow/react';
import { WorkflowStatus } from '@/src/features/platform/workflow/model/types';
import { NodeExecutionData } from '../model/workflow-schema.types';

/**
 * Centralized execution status utilities
 * Handles status aggregation for group nodes and edge status calculation
 */

/**
 * Get all direct children of a parent node
 */
export function getChildNodes(parentId: string, nodes: Node[]): Node[] {
    return nodes.filter(node => node.parentId === parentId);
}

/**
 * Aggregate execution status from child nodes for group nodes
 *
 * Priority logic:
 * 1. If ANY child has FAILED → return FAILED
 * 2. If ANY child has RUNNING → return RUNNING
 * 3. If ALL children have COMPLETED → return COMPLETED
 * 4. If ANY child has WAITING or PAUSED → return WAITING
 * 5. If all children are PENDING → return PENDING
 * 6. Otherwise → return undefined
 *
 * @param parentId - The ID of the group/parent node
 * @param nodes - All nodes in the workflow
 * @returns Aggregated status or undefined if no children or no execution data
 */
export function aggregateChildExecutionStatus(
    parentId: string,
    nodes: Node[]
): WorkflowStatus | undefined {
    const children = getChildNodes(parentId, nodes);

    if (children.length === 0) {
        return undefined;
    }

    // Extract execution statuses from children
    const childStatuses = children
        .map(child => (child.data as NodeExecutionData)?.executionStatus)
        .filter((status): status is WorkflowStatus => status !== undefined);

    if (childStatuses.length === 0) {
        return undefined;
    }

    // Priority 1: If ANY child failed, group failed
    if (childStatuses.some(status => status === WorkflowStatus.FAILED)) {
        return WorkflowStatus.FAILED;
    }

    // Priority 2: If ANY child is running, group is running
    if (childStatuses.some(status => status === WorkflowStatus.RUNNING)) {
        return WorkflowStatus.RUNNING;
    }

    // Priority 3: If ALL children completed, group completed
    if (childStatuses.every(status => status === WorkflowStatus.COMPLETED)) {
        return WorkflowStatus.COMPLETED;
    }

    // Priority 4: If ANY child is waiting/paused, group is waiting
    if (childStatuses.some(status =>
        status === WorkflowStatus.WAITING || status === WorkflowStatus.PAUSED
    )) {
        return WorkflowStatus.WAITING;
    }

    // Priority 5: If all children are pending, group is pending
    if (childStatuses.every(status => status === WorkflowStatus.PENDING)) {
        return WorkflowStatus.PENDING;
    }

    // Priority 6: If all children are skipped, group is skipped
    if (childStatuses.every(status => status === WorkflowStatus.SKIPPED)) {
        return WorkflowStatus.SKIPPED;
    }

    // Default: Mixed states, return pending
    return WorkflowStatus.PENDING;
}

/**
 * Aggregate error messages from failed child nodes
 *
 * @param parentId - The ID of the group/parent node
 * @param nodes - All nodes in the workflow
 * @returns Combined error message or undefined if no errors
 */
export function aggregateChildExecutionErrors(
    parentId: string,
    nodes: Node[]
): { message: string; childErrors: string[] } | undefined {
    const children = getChildNodes(parentId, nodes);

    if (children.length === 0) {
        return undefined;
    }

    // Find all children with errors
    const childrenWithErrors = children.filter(child => {
        const executionData = child.data as NodeExecutionData;
        return executionData?.executionStatus === WorkflowStatus.FAILED &&
            executionData?.executionError?.message;
    });

    if (childrenWithErrors.length === 0) {
        return undefined;
    }

    // Build error message
    const failedStepNames = childrenWithErrors.map(child => child.data.label || child.id);
    const count = childrenWithErrors.length;
    const message = count === 1
        ? `1 child step failed: ${failedStepNames[0]}`
        : `${count} child steps failed: ${failedStepNames.join(', ')}`;

    return {
        message,
        childErrors: childrenWithErrors.map(child => child.id),
    };
}

/**
 * Calculate edge execution status based on source and target node statuses
 *
 * This handles both regular nodes and group nodes (which have aggregated statuses)
 *
 * Rules:
 * - If source is FAILED → edge is FAILED (error propagation)
 * - If target is RUNNING → edge is RUNNING (active flow)
 * - If target is FAILED → edge is FAILED
 * - If source is COMPLETED and target is COMPLETED → edge is COMPLETED
 * - If source is COMPLETED and target is PENDING → edge is COMPLETED (path available)
 * - Otherwise → edge is PENDING
 *
 * @param sourceNode - The source node of the edge
 * @param targetNode - The target node of the edge
 * @returns Edge execution status
 */
export function calculateEdgeExecutionStatus(
    sourceNode: Node,
    targetNode: Node
): WorkflowStatus | undefined {
    const sourceStatus = (sourceNode.data as NodeExecutionData)?.executionStatus;
    const targetStatus = (targetNode.data as NodeExecutionData)?.executionStatus;

    // If either node has no status, edge is pending
    if (!sourceStatus && !targetStatus) {
        return undefined;
    }

    // Rule 1: If source failed, edge shows failure (error propagation)
    if (sourceStatus === WorkflowStatus.FAILED) {
        return WorkflowStatus.FAILED;
    }

    // Rule 2: If target is running, edge shows active flow
    if (targetStatus === WorkflowStatus.RUNNING) {
        return WorkflowStatus.RUNNING;
    }

    // Rule 3: If target failed, edge shows failure
    if (targetStatus === WorkflowStatus.FAILED) {
        return WorkflowStatus.FAILED;
    }

    // Rule 4: Both completed → edge completed
    if (sourceStatus === WorkflowStatus.COMPLETED && targetStatus === WorkflowStatus.COMPLETED) {
        return WorkflowStatus.COMPLETED;
    }

    // Rule 5: Source completed but target pending → edge shows path available (completed)
    if (sourceStatus === WorkflowStatus.COMPLETED && targetStatus === WorkflowStatus.PENDING) {
        return WorkflowStatus.COMPLETED;
    }

    // Rule 6: Source completed, target waiting/paused → edge completed (reached)
    if (
        sourceStatus === WorkflowStatus.COMPLETED &&
        (targetStatus === WorkflowStatus.WAITING || targetStatus === WorkflowStatus.PAUSED)
    ) {
        return WorkflowStatus.COMPLETED;
    }

    // Default: Edge is pending
    return WorkflowStatus.PENDING;
}

/**
 * Check if a node is a group node (has children)
 *
 * @param nodeId - The ID of the node to check
 * @param nodes - All nodes in the workflow
 * @returns True if node has children, false otherwise
 */
export function isGroupNode(nodeId: string, nodes: Node[]): boolean {
    return getChildNodes(nodeId, nodes).length > 0;
}

/**
 * Get execution status for a node, handling both regular and group nodes
 * For group nodes, returns aggregated status from children
 *
 * @param nodeId - The ID of the node
 * @param nodes - All nodes in the workflow
 * @returns Execution status (aggregated for groups, direct for regular nodes)
 */
export function getNodeExecutionStatus(
    nodeId: string,
    nodes: Node[]
): WorkflowStatus | undefined {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return undefined;

    const executionData = node.data as NodeExecutionData;

    // If node has aggregated status (group node), return it
    if (executionData?.isAggregated) {
        return executionData.executionStatus;
    }

    // Otherwise return direct status
    return executionData?.executionStatus;
}
