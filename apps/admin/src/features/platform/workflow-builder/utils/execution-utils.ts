import { WorkflowStatus } from '@/src/features/platform/workflow/model/types';
import type { SemanticStatus } from '@synteraiq/design-system';

/**
 * Execution utilities for workflow visualization
 * Maps workflow execution states to visual representations
 */

/**
 * Maps Temporal WorkflowStatus to design system SemanticStatus
 */
export function mapTemporalStatusToSemanticStatus(status: WorkflowStatus): SemanticStatus {
    switch (status) {
        case WorkflowStatus.COMPLETED:
            return 'success';
        case WorkflowStatus.FAILED:
            return 'error';
        case WorkflowStatus.RUNNING:
            return 'processing';
        case WorkflowStatus.WAITING:
        case WorkflowStatus.PAUSED:
            return 'warning';
        case WorkflowStatus.PENDING:
        case WorkflowStatus.SKIPPED:
        default:
            return 'neutral';
    }
}

/**
 * Gets the border CSS classes for a node based on execution status
 *
 * @param status - The execution status
 * @param isGroupNode - Whether this is a group node (optional, for enhanced styling)
 */
export function getExecutionBorderClass(status?: WorkflowStatus, isGroupNode?: boolean): string {
    if (!status) return '';

    // For group nodes with errors, use thicker border for emphasis
    const borderWidth = (isGroupNode && status === WorkflowStatus.FAILED) ? 'border-[3px]' : 'border-2';

    switch (status) {
        case WorkflowStatus.COMPLETED:
            return `border-green-500 ${borderWidth}`;
        case WorkflowStatus.RUNNING:
            return `border-blue-500 ${borderWidth} animate-pulse`;
        case WorkflowStatus.FAILED:
            return `border-red-500 ${borderWidth}`;
        case WorkflowStatus.WAITING:
        case WorkflowStatus.PAUSED:
            return `border-yellow-500 ${borderWidth}`;
        case WorkflowStatus.PENDING:
        case WorkflowStatus.SKIPPED:
        default:
            return '';
    }
}

/**
 * Gets the edge stroke color based on execution status
 */
export function getExecutionEdgeColor(status?: WorkflowStatus): string {
    if (!status) return '#94a3b8'; // gray-400 for default

    switch (status) {
        case WorkflowStatus.COMPLETED:
            return '#22c55e'; // green-500
        case WorkflowStatus.RUNNING:
            return '#3b82f6'; // blue-500
        case WorkflowStatus.FAILED:
            return '#ef4444'; // red-500
        case WorkflowStatus.WAITING:
        case WorkflowStatus.PAUSED:
            return '#eab308'; // yellow-500
        case WorkflowStatus.PENDING:
        case WorkflowStatus.SKIPPED:
        default:
            return '#94a3b8'; // gray-400
    }
}

/**
 * Gets the edge stroke width based on execution status
 */
export function getExecutionEdgeStrokeWidth(status?: WorkflowStatus): number {
    if (!status || status === WorkflowStatus.PENDING) return 1;
    return 2;
}

/**
 * Determines if edge should be animated based on execution status
 */
export function shouldAnimateEdge(status?: WorkflowStatus): boolean {
    return status === WorkflowStatus.COMPLETED || status === WorkflowStatus.RUNNING;
}

/**
 * Gets the stroke dash array for edges based on execution status
 */
export function getExecutionEdgeDashArray(status?: WorkflowStatus): string | undefined {
    if (!status || status === WorkflowStatus.PENDING) {
        return '5,5'; // dashed for pending
    }
    return undefined; // solid for all other states
}

/**
 * Gets the status badge text for display
 */
export function getExecutionStatusText(status: WorkflowStatus): string {
    switch (status) {
        case WorkflowStatus.COMPLETED:
            return 'Completed';
        case WorkflowStatus.RUNNING:
            return 'Running';
        case WorkflowStatus.FAILED:
            return 'Failed';
        case WorkflowStatus.WAITING:
            return 'Waiting';
        case WorkflowStatus.PAUSED:
            return 'Paused';
        case WorkflowStatus.PENDING:
            return 'Pending';
        case WorkflowStatus.SKIPPED:
            return 'Skipped';
        default:
            return 'Unknown';
    }
}
